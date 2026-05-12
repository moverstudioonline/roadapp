import 'dart:async';

import 'package:flutter_foreground_task/flutter_foreground_task.dart';

import 'order_alert_worker.dart';

@pragma('vm:entry-point')
void driverOrderForegroundCallback() {
  FlutterForegroundTask.setTaskHandler(DriverOrderTaskHandler());
}

class DriverOrderTaskHandler extends TaskHandler {
  @override
  Future<void> onStart(DateTime timestamp, TaskStarter starter) async {
    await OrderAlertWorker.pollAndAlert(allowInAppAudio: false);
  }

  @override
  void onRepeatEvent(DateTime timestamp) {
    unawaited(
      OrderAlertWorker.pollAndAlert(
        allowInAppAudio: false,
        onNewAssignedOrder: (order) {
          FlutterForegroundTask.sendDataToMain(<String, dynamic>{
            'type': 'assigned_order',
            'orderId': order.id,
          });
        },
      ),
    );
  }

  @override
  Future<void> onDestroy(DateTime timestamp, bool isTimeout) async {}

  @override
  void onReceiveData(Object data) {}

  @override
  void onNotificationButtonPressed(String id) {}

  @override
  void onNotificationPressed() {
    FlutterForegroundTask.launchApp();
  }

  @override
  void onNotificationDismissed() {}
}
