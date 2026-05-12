import 'dart:async';

import '../models/enums.dart';
import '../models/order.dart';
import 'notification_service.dart';
import 'order_alert_player.dart';

class AssignedOrderAlertService {
  static final AssignedOrderAlertService _instance =
      AssignedOrderAlertService._internal();
  factory AssignedOrderAlertService() => _instance;
  AssignedOrderAlertService._internal();

  final Set<String> _handledOrderIds = {};
  String? _ringingOrderId;
  Order? _activeOrder;
  Timer? _repeatTimer;

  Iterable<Order> pendingOrders(List<Order> orders) sync* {
    for (final order in orders) {
      if (order.status != OrderStatus.assigned) {
        continue;
      }
      if (_handledOrderIds.contains(order.id)) {
        continue;
      }
      yield order;
    }
  }

  Future<void> ring(Order order) async {
    _activeOrder = order;
    _ringingOrderId = order.id;
    await _emitAlert(order);

    _repeatTimer?.cancel();
    _repeatTimer = Timer.periodic(const Duration(seconds: 4), (_) async {
      if (_ringingOrderId == null || _activeOrder == null) {
        return;
      }
      await _emitAlert(_activeOrder!);
    });
  }

  Future<void> refreshActive(List<Order> orders) async {
    final ringingOrderId = _ringingOrderId;
    if (ringingOrderId == null) {
      return;
    }

    final stillAssigned = orders.any(
      (order) =>
          order.id == ringingOrderId && order.status == OrderStatus.assigned,
    );
    if (!stillAssigned) {
      await acknowledge(ringingOrderId);
      return;
    }

    final activeOrder = _activeOrder;
    if (activeOrder != null) {
      await _emitAlert(activeOrder);
    }
  }

  Future<void> _emitAlert(Order order) async {
    try {
      await NotificationService().showNewOrderNotification(
        orderId: order.id,
        pickupAddress: order.pickupAddress,
        clientPhone: order.clientPhone,
        vehicleWeightKg: order.vehicleWeightKg,
      );
    } catch (_) {}

    await OrderAlertPlayer().start(order.id);
  }

  Future<void> acknowledge(String orderId) async {
    _handledOrderIds.add(orderId);
    _activeOrder = null;
    if (_ringingOrderId == orderId) {
      _ringingOrderId = null;
    }
    _repeatTimer?.cancel();
    _repeatTimer = null;
    await OrderAlertPlayer().stop();
    await NotificationService().cancelNotification(orderId.hashCode);
  }

  Future<void> stopActive() async {
    final orderId = _ringingOrderId;
    _activeOrder = null;
    _ringingOrderId = null;
    _repeatTimer?.cancel();
    _repeatTimer = null;
    await OrderAlertPlayer().stop();
    if (orderId != null) {
      await NotificationService().cancelNotification(orderId.hashCode);
    }
  }
}
