import 'dart:async';

class NotificationService {
  static final NotificationService _instance = NotificationService._internal();
  factory NotificationService() => _instance;
  NotificationService._internal();

  final StreamController<String?> _actionStreamController =
      StreamController<String?>.broadcast();
  Stream<String?> get actionStream => _actionStreamController.stream;

  bool _initialized = false;

  Future<void> init() async {
    _initialized = true;
  }

  Future<void> showNewOrderNotification({
    required String orderId,
    required String pickupAddress,
    required String clientPhone,
    required int? vehicleWeightKg,
  }) async {}

  Future<void> showOrderUpdateNotification({
    required String orderId,
    required String title,
    required String body,
  }) async {}

  Future<void> cancelAll() async {}

  Future<void> cancelNotification(int id) async {}

  Future<void> dismissNewOrderNotification(String orderId) async {}
}

void backgroundNotificationHandler(dynamic response) {}
