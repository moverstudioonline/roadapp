import '../models/enums.dart';
import '../models/order.dart';
import 'notification_service.dart';
import 'order_alert_player.dart';
import 'order_alert_state_store.dart';
import 'order_alert_worker.dart';

class AssignedOrderAlertService {
  static final AssignedOrderAlertService _instance =
      AssignedOrderAlertService._internal();
  factory AssignedOrderAlertService() => _instance;
  AssignedOrderAlertService._internal();

  Iterable<Order> pendingOrders(List<Order> orders) sync* {
    for (final order in orders) {
      if (order.status != OrderStatus.assigned) {
        continue;
      }
      yield order;
    }
  }

  Future<void> ring(Order order) async {
    await OrderAlertWorker.alertForOrder(order, allowInAppAudio: true);
  }

  Future<void> refreshActive(List<Order> orders) async {
    await OrderAlertWorker.pollAndAlert(allowInAppAudio: true);
  }

  Future<void> acknowledge(String orderId) async {
    await OrderAlertWorker.acknowledge(orderId);
  }

  Future<void> stopActive() async {
    final activeOrderId = await OrderAlertStateStore.activeOrderId();
    if (activeOrderId == null) {
      return;
    }

    await OrderAlertPlayer().stop();
    await NotificationService().cancelNotification(activeOrderId.hashCode);
    await OrderAlertStateStore.clearActiveOrderId();
  }
}
