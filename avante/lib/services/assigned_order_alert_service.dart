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
    if (_ringingOrderId == order.id) {
      return;
    }

    _ringingOrderId = order.id;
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
    if (_ringingOrderId == orderId) {
      _ringingOrderId = null;
    }
    await OrderAlertPlayer().stop();
    await NotificationService().cancelNotification(orderId.hashCode);
  }

  Future<void> stopActive() async {
    final orderId = _ringingOrderId;
    _ringingOrderId = null;
    await OrderAlertPlayer().stop();
    if (orderId != null) {
      await NotificationService().cancelNotification(orderId.hashCode);
    }
  }
}
