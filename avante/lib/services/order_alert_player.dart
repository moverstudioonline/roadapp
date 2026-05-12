import 'dart:async';

import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/foundation.dart';
import 'package:vibration/vibration.dart';
import 'package:wakelock_plus/wakelock_plus.dart';

class OrderAlertPlayer {
  static final OrderAlertPlayer _instance = OrderAlertPlayer._internal();
  factory OrderAlertPlayer() => _instance;
  OrderAlertPlayer._internal();

  AudioPlayer? _player;
  String? _activeOrderId;

  bool get isPlaying => _activeOrderId != null;

  Future<void> start(String orderId) async {
    if (_activeOrderId == orderId) {
      await _ensureAudioPlayback();
      return;
    }

    await stop();
    _activeOrderId = orderId;
    await WakelockPlus.enable();
    await _startAudio();
    await _startRepeatingVibration();
  }

  Future<void> _startAudio() async {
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
  }

  Future<void> _ensureAudioPlayback() async {
    final player = _player;
    if (player == null) {
      await _startAudio();
      return;
    }

    try {
      if (player.state != PlayerState.playing) {
        await player.setReleaseMode(ReleaseMode.loop);
        await player.setVolume(1.0);
        await player.resume();
      }
    } catch (error) {
      debugPrint('[OrderAlertPlayer] audio resume failed: $error');
      await _startAudio();
    }
  }

  Future<void> _startRepeatingVibration() async {
    try {
      await Vibration.cancel();
      final hasVibrator = await Vibration.hasVibrator();
      if (hasVibrator != true) {
        return;
      }

      await Vibration.vibrate(
        pattern: [0, 700, 250, 700, 250, 700],
        repeat: 0,
      );
    } catch (error) {
      debugPrint('[OrderAlertPlayer] vibration failed: $error');
    }
  }

  Future<void> stop() async {
    _activeOrderId = null;

    try {
      await Vibration.cancel();
    } catch (_) {}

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

    if (await WakelockPlus.enabled) {
      await WakelockPlus.disable();
    }
  }
}
