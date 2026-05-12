import 'dart:io';

import 'package:flutter/foundation.dart';

import '../models/enums.dart';
import '../models/order.dart';
import 'auth_service.dart';
import 'notification_service.dart';
import 'order_alert_player.dart';
import 'order_alert_state_store.dart';
import 'supabase_service.dart';

class OrderAlertWorker {
  static Future<void> pollAndAlert({
    bool allowInAppAudio = true,
    void Function(Order order)? onNewAssignedOrder,
  }) async {
    try {
      await NotificationService().init();

      final auth = AuthService();
      if (!auth.isLoggedIn) {
        final relogged = await auth.checkAutoLogin();
        if (!relogged) {
          return;
        }
      }

      final userId = auth.userId;
      if (userId == null) {
        return;
      }

      final supabase = SupabaseService();
      final driver = await supabase.getDriverProfile(userId);
      final driverId = driver?.id;
      if (driverId == null) {
        return;
      }

      if (driver!.status == DriverStatus.offline) {
        return;
      }

      final orders = await supabase.getActiveOrders(driverId);
      final handled = await OrderAlertStateStore.handledOrderIds();
      final activeOrderId = await OrderAlertStateStore.activeOrderId();

      for (final order in orders) {
        if (order.status != OrderStatus.assigned) {
          continue;
        }
        if (handled.contains(order.id)) {
          continue;
        }

        await OrderAlertStateStore.setActiveOrderId(order.id);
        await alertForOrder(order, allowInAppAudio: allowInAppAudio);
        onNewAssignedOrder?.call(order);
        return;
      }

      if (activeOrderId == null) {
        return;
      }

      Order? activeOrder;
      for (final order in orders) {
        if (order.id == activeOrderId) {
          activeOrder = order;
          break;
        }
      }

      if (activeOrder == null ||
          activeOrder.status != OrderStatus.assigned ||
          handled.contains(activeOrder.id)) {
        await OrderAlertStateStore.clearActiveOrderId();
        await NotificationService().cancelNotification(activeOrderId.hashCode);
        if (allowInAppAudio) {
          await OrderAlertPlayer().stop();
        }
        return;
      }

      await _emitAlert(activeOrder, allowInAppAudio: allowInAppAudio);
    } catch (error) {
      debugPrint('[OrderAlertWorker] poll failed: $error');
    }
  }

  static Future<void> acknowledge(String orderId) async {
    await OrderAlertStateStore.markHandled(orderId);
    await OrderAlertPlayer().stop();
    await NotificationService().cancelNotification(orderId.hashCode);
  }

  static Future<void> alertForOrder(
    Order order, {
    required bool allowInAppAudio,
  }) async {
    final handled = await OrderAlertStateStore.handledOrderIds();
    if (handled.contains(order.id)) {
      return;
    }

    await OrderAlertStateStore.setActiveOrderId(order.id);
    await _emitAlert(order, allowInAppAudio: allowInAppAudio);
  }

  static Future<void> _emitAlert(
    Order order, {
    required bool allowInAppAudio,
  }) async {
    await NotificationService().showNewOrderNotification(
      orderId: order.id,
      pickupAddress: order.pickupAddress,
      clientPhone: order.clientPhone,
      vehicleWeightKg: order.vehicleWeightKg,
    );

    if (allowInAppAudio && !Platform.isIOS) {
      await OrderAlertPlayer().start(order.id);
    }
  }
}
