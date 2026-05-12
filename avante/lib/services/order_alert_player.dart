import 'dart:async';

import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/foundation.dart';
import 'package:vibration/vibration.dart';

class OrderAlertPlayer {
  static final OrderAlertPlayer _instance = OrderAlertPlayer._internal();
  factory OrderAlertPlayer() => _instance;
  OrderAlertPlayer._internal();

  AudioPlayer? _player;
  Timer? _vibrationTimer;
  String? _activeOrderId;

  bool get isPlaying => _activeOrderId != null;

  Future<void> start(String orderId) async {
    if (_activeOrderId == orderId) {
      return;
    }

    await stop();
    _activeOrderId = orderId;

    try {
      final player = AudioPlayer();
      await player.setAudioContext(
        AudioContext(
          android: AudioContextAndroid(
            isSpeakerphoneOn: true,
            usageType: AndroidUsageType.alarm,
            contentType: AndroidContentType.sonification,
            audioFocus: AndroidAudioFocus.gain,
          ),
        ),
      );
      await player.setReleaseMode(ReleaseMode.loop);
      await player.setVolume(1.0);
      await player.play(AssetSource('sounds/alarm.mp3'));
      _player = player;
    } catch (error) {
      debugPrint('[OrderAlertPlayer] audio start failed: $error');
    }

    await _pulseVibration();
    _vibrationTimer?.cancel();
    _vibrationTimer = Timer.periodic(const Duration(seconds: 2), (_) async {
      if (_activeOrderId == null) {
        return;
      }
      await _pulseVibration();
    });
  }

  Future<void> _pulseVibration() async {
    try {
      final hasVibrator = await Vibration.hasVibrator();
      if (hasVibrator != true) {
        return;
      }

      await Vibration.vibrate(
        pattern: [0, 500, 200, 500, 200, 500],
        intensities: [0, 255, 0, 255, 0, 255],
      );
    } catch (error) {
      debugPrint('[OrderAlertPlayer] vibration failed: $error');
    }
  }

  Future<void> stop() async {
    _activeOrderId = null;
    _vibrationTimer?.cancel();
    _vibrationTimer = null;

    final player = _player;
    _player = null;
    if (player != null) {
      try {
        await player.stop();
        await player.dispose();
      } catch (error) {
        debugPrint('[OrderAlertPlayer] stop failed: $error');
      }
    }
  }
}
