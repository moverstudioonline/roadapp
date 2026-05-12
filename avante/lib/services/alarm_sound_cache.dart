import 'dart:io';

import 'package:flutter/services.dart';
import 'package:path_provider/path_provider.dart';

class AlarmSoundCache {
  static String? _cachedPath;

  static Future<String?> ensureReady() async {
    if (_cachedPath != null && await File(_cachedPath!).exists()) {
      return _cachedPath;
    }

    try {
      final directory = await getTemporaryDirectory();
      final file = File('${directory.path}/driver_order_alarm.mp3');
      final byteData = await rootBundle.load('assets/sounds/alarm.mp3');
      await file.writeAsBytes(byteData.buffer.asUint8List(), flush: true);
      _cachedPath = file.path;
      return file.path;
    } catch (_) {
      return null;
    }
  }

  static Future<String?> notificationSoundUri() async {
    final filePath = await ensureReady();
    if (filePath == null) {
      return null;
    }

    return Uri.file(filePath).toString();
  }
}
