import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:flutter_foreground_task/flutter_foreground_task.dart';

import 'driver_order_task_handler.dart';

class DriverForegroundService {
  static bool _initialized = false;

  static Future<void> prepare() async {
    if (_initialized || kIsWeb || !Platform.isAndroid) {
      return;
    }

    FlutterForegroundTask.init(
      androidNotificationOptions: AndroidNotificationOptions(
        channelId: 'driver_online_service',
        channelName: 'Онлайн за поръчки',
        channelDescription:
            'Поддържа приложението активно за нови поръчки при заключен екран.',
        channelImportance: NotificationChannelImportance.LOW,
        priority: NotificationPriority.LOW,
        onlyAlertOnce: true,
      ),
      iosNotificationOptions: const IOSNotificationOptions(
        showNotification: false,
        playSound: false,
      ),
      foregroundTaskOptions: ForegroundTaskOptions(
        eventAction: ForegroundTaskEventAction.repeat(5000),
        autoRunOnBoot: false,
        autoRunOnMyPackageReplaced: true,
        allowWakeLock: true,
        allowWifiLock: true,
      ),
    );

    _initialized = true;
  }

  static Future<void> ensurePermissions() async {
    if (kIsWeb || !Platform.isAndroid) {
      return;
    }

    final notificationPermission =
        await FlutterForegroundTask.checkNotificationPermission();
    if (notificationPermission != NotificationPermission.granted) {
      await FlutterForegroundTask.requestNotificationPermission();
    }

    if (!await FlutterForegroundTask.isIgnoringBatteryOptimizations) {
      await FlutterForegroundTask.requestIgnoreBatteryOptimization();
    }

    if (!await FlutterForegroundTask.canScheduleExactAlarms) {
      await FlutterForegroundTask.openAlarmsAndRemindersSettings();
    }
  }

  static Future<void> ensureStarted() async {
    if (kIsWeb || !Platform.isAndroid) {
      return;
    }

    await prepare();
    await ensurePermissions();

    if (await FlutterForegroundTask.isRunningService) {
      return;
    }

    await FlutterForegroundTask.startService(
      serviceId: 256,
      serviceTypes: const [
        ForegroundServiceTypes.dataSync,
        ForegroundServiceTypes.remoteMessaging,
      ],
      notificationTitle: 'Avante',
      notificationText: 'Онлайн сте – чакаме нова поръчка.',
      callback: driverOrderForegroundCallback,
    );
  }

  static Future<void> stop() async {
    if (kIsWeb || !Platform.isAndroid) {
      return;
    }

    if (await FlutterForegroundTask.isRunningService) {
      await FlutterForegroundTask.stopService();
    }
  }
}
