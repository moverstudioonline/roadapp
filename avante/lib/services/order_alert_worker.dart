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
      await reconcileAlerts(orders, handled);

      final refreshedHandled = await OrderAlertStateStore.handledOrderIds();
      for (final order in orders) {
        if (order.status != OrderStatus.assigned) {
          continue;
        }
        if (refreshedHandled.contains(order.id)) {
          continue;
        }

        await OrderAlertStateStore.setActiveOrderId(order.id);
        await alertForOrder(order, allowInAppAudio: allowInAppAudio);
        onNewAssignedOrder?.call(order);
        return;
      }

      final activeOrderId = await OrderAlertStateStore.activeOrderId();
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
          refreshedHandled.contains(activeOrder.id)) {
        await stopAlerting(activeOrderId);
        return;
      }

      await _emitAlert(activeOrder, allowInAppAudio: allowInAppAudio);
    } catch (error) {
      debugPrint('[OrderAlertWorker] poll failed: $error');
    }
  }

  static Future<void> reconcileAlerts(
    List<Order> orders,
    Set<String> handled,
  ) async {
    final activeOrderId = await OrderAlertStateStore.activeOrderId();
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

    final shouldStop = handled.contains(activeOrderId) ||
        activeOrder == null ||
        activeOrder.status != OrderStatus.assigned;

    if (shouldStop) {
      await stopAlerting(activeOrderId);
    }
  }

  static Future<void> acknowledge(String orderId) async {
    await stopAlerting(orderId, markHandled: true);
  }

  static Future<void> stopAlerting(
    String orderId, {
    bool markHandled = false,
  }) async {
    if (markHandled) {
      await OrderAlertStateStore.markHandled(orderId);
    } else {
      final activeOrderId = await OrderAlertStateStore.activeOrderId();
      if (activeOrderId == orderId) {
        await OrderAlertStateStore.clearActiveOrderId();
      }
    }

    await OrderAlertPlayer().stop();
    await NotificationService().cancelNotification(orderId.hashCode);
  }

  static Future<void> alertForOrder(
    Order order, {
    required bool allowInAppAudio,
  }) async {
    final handled = await OrderAlertStateStore.handledOrderIds();
    if (handled.contains(order.id) || order.status != OrderStatus.assigned) {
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

    if (Platform.isAndroid || allowInAppAudio) {
      await OrderAlertPlayer().start(order.id);
    }
  }
}
