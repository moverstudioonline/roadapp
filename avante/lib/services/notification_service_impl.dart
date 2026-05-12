import 'dart:async';
import 'dart:io';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:flutter/services.dart' show rootBundle;
import 'package:path_provider/path_provider.dart';
import 'package:path/path.dart' as path;

import 'alarm_sound_cache.dart';
import 'order_notification_ids.dart';

class NotificationService {
  static final NotificationService _instance = NotificationService._internal();
  factory NotificationService() => _instance;
  NotificationService._internal();

  final FlutterLocalNotificationsPlugin _notifications =
      FlutterLocalNotificationsPlugin();

  final StreamController<String?> _actionStreamController =
      StreamController<String?>.broadcast();
  Stream<String?> get actionStream => _actionStreamController.stream;

  bool _initialized = false;

  Future<void> init() async {
    if (_initialized) return;

    // Copy alarm sound from assets to app directory
    await _copyAlarmSound();

    // Android initialization
    const androidSettings = AndroidInitializationSettings('@mipmap/ic_launcher');

    // iOS initialization
    final iosSettings = DarwinInitializationSettings(
      requestAlertPermission: true,
      requestBadgePermission: true,
      requestSoundPermission: true,
      notificationCategories: [
        DarwinNotificationCategory(
          'ORDER_ACTIONS',
          actions: [
            DarwinNotificationAction.plain(
              'ACCEPT',
              'Приеми',
              options: {DarwinNotificationActionOption.foreground},
            ),
            DarwinNotificationAction.plain(
              'DECLINE',
              'Откажи',
              options: {DarwinNotificationActionOption.destructive},
            ),
          ],
        ),
      ],
    );

    final initSettings = InitializationSettings(
      android: androidSettings,
      iOS: iosSettings,
    );

    await _notifications.initialize(
      initSettings,
      onDidReceiveNotificationResponse: _onNotificationResponse,
      onDidReceiveBackgroundNotificationResponse: _onBackgroundNotificationResponse,
    );

    final androidPlugin = _notifications.resolvePlatformSpecificImplementation<
        AndroidFlutterLocalNotificationsPlugin>();

    await androidPlugin?.requestNotificationsPermission();
    await androidPlugin?.requestExactAlarmsPermission();

    final alarmSoundUri = await AlarmSoundCache.notificationSoundUri();
    final AndroidNotificationSound? alarmSound = alarmSoundUri == null
        ? const RawResourceAndroidNotificationSound('alarm')
        : UriAndroidNotificationSound(alarmSoundUri);

    await androidPlugin?.createNotificationChannel(
      AndroidNotificationChannel(
        'driver_order_alarm_r3',
        'Нови поръчки',
        description: 'Алармени известия за нови възложени поръчки',
        importance: Importance.max,
        playSound: true,
        sound: alarmSound,
        enableVibration: true,
        vibrationPattern: Int64List.fromList([0, 700, 250, 700, 250, 700]),
        ledColor: const Color(0xFF06d001),
        audioAttributesUsage: AudioAttributesUsage.alarm,
      ),
    );

    await androidPlugin?.createNotificationChannel(
      const AndroidNotificationChannel(
        'order_updates',
        'Обновления на поръчки',
        description: 'Обновления на статуса на поръчките',
        importance: Importance.high,
      ),
    );

    _initialized = true;
  }

  Future<void> _copyAlarmSound() async {
    try {
      final dir = await getApplicationDocumentsDirectory();
      final file = File(path.join(dir.path, 'alarm.mp3'));

      if (await file.exists()) return;

      try {
        final byteData = await rootBundle.load('assets/sounds/alarm.mp3');
        final bytes = byteData.buffer.asUint8List();
        await file.writeAsBytes(bytes);
      } catch (_) {
        // Asset not available, skip
      }
    } catch (_) {
      // Silently fail
    }
  }

  void _onNotificationResponse(NotificationResponse response) {
    final actionId = response.actionId;
    final payload = response.payload;

    if (actionId != null) {
      _actionStreamController.add('${actionId}_$payload');
    } else if (payload != null) {
      _actionStreamController.add('TAP_$payload');
    }
  }

  static void _onBackgroundNotificationResponse(NotificationResponse response) {
    final actionId = response.actionId;
    final payload = response.payload;

    if (actionId != null && payload != null) {
      // Use app-specific persistence if needed
    }
  }

  Future<void> showNewOrderNotification({
    required String orderId,
    required String pickupAddress,
    required String clientPhone,
    required int? vehicleWeightKg,
  }) async {
    await init();

    final alarmSoundUri = await AlarmSoundCache.notificationSoundUri();
    final AndroidNotificationSound? alarmSound = alarmSoundUri == null
        ? const RawResourceAndroidNotificationSound('alarm')
        : UriAndroidNotificationSound(alarmSoundUri);

    final androidDetails = AndroidNotificationDetails(
      'driver_order_alarm_r3',
      'Нови поръчки',
      channelDescription: 'Алармени известия за нови възложени поръчки',
      importance: Importance.max,
      priority: Priority.max,
      sound: alarmSound,
      playSound: true,
      enableVibration: true,
      vibrationPattern: Int64List.fromList([0, 700, 250, 700, 250, 700]),
      fullScreenIntent: true,
      ongoing: true,
      autoCancel: false,
      onlyAlertOnce: false,
      category: AndroidNotificationCategory.alarm,
      audioAttributesUsage: AudioAttributesUsage.alarm,
      visibility: NotificationVisibility.public,
      tag: OrderNotificationIds.newOrderTag,
      actions: [
        const AndroidNotificationAction(
          'ACCEPT',
          'Приеми',
          showsUserInterface: true,
          cancelNotification: true,
        ),
        const AndroidNotificationAction(
          'DECLINE',
          'Откажи',
          showsUserInterface: true,
          cancelNotification: true,
        ),
      ],
    );

    final iosDetails = const DarwinNotificationDetails(
      categoryIdentifier: 'ORDER_ACTIONS',
      presentAlert: true,
      presentBadge: true,
      presentSound: true,
      sound: 'alarm.mp3',
      interruptionLevel: InterruptionLevel.critical,
    );

    final details = NotificationDetails(
      android: androidDetails,
      iOS: iosDetails,
    );

    final weightText = vehicleWeightKg != null ? '\nТегло: ${vehicleWeightKg}kg' : '';

    await _notifications.show(
      OrderNotificationIds.forOrder(orderId),
      'Нова поръчка',
      '$pickupAddress$weightText\nТел: $clientPhone',
      details,
      payload: orderId,
    );
  }

  Future<void> dismissNewOrderNotification(String orderId) async {
    await init();
    await _notifications.cancel(
      OrderNotificationIds.forOrder(orderId),
      tag: OrderNotificationIds.newOrderTag,
    );
  }

  Future<void> showOrderUpdateNotification({
    required String orderId,
    required String title,
    required String body,
  }) async {
    final androidDetails = const AndroidNotificationDetails(
      'order_updates',
      'Обновления на поръчки',
      channelDescription: 'Обновления на статуса на поръчките',
      importance: Importance.high,
      priority: Priority.high,
    );

    final iosDetails = const DarwinNotificationDetails(
      presentAlert: true,
      presentBadge: true,
      presentSound: true,
    );

    final details = NotificationDetails(
      android: androidDetails,
      iOS: iosDetails,
    );

    await _notifications.show(
      orderId.hashCode,
      title,
      body,
      details,
      payload: orderId,
    );
  }

  Future<void> cancelAll() async {
    await _notifications.cancelAll();
  }

  Future<void> cancelNotification(int id) async {
    await _notifications.cancel(id, tag: OrderNotificationIds.newOrderTag);
  }
}

@pragma('vm:entry-point')
void backgroundNotificationHandler(NotificationResponse response) {
  NotificationService._onBackgroundNotificationResponse(response);
}
