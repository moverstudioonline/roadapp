import 'dart:async';
import 'dart:io';

import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_ringtone_player/flutter_ringtone_player.dart';
import 'package:vibration/vibration.dart';
import 'package:wakelock_plus/wakelock_plus.dart';

import 'alarm_sound_cache.dart';

class OrderAlertPlayer {
  static final OrderAlertPlayer _instance = OrderAlertPlayer._internal();
  factory OrderAlertPlayer() => _instance;
  OrderAlertPlayer._internal();

  final FlutterRingtonePlayer _ringtonePlayer = FlutterRingtonePlayer();
  AudioPlayer? _assetPlayer;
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
    final alarmPath = await AlarmSoundCache.ensureReady();

    if (Platform.isAndroid && alarmPath != null) {
      try {
        await _ringtonePlayer.play(
          fromFile: alarmPath,
          looping: true,
          asAlarm: true,
          volume: 1.0,
        );
        return;
      } catch (error) {
        debugPrint('[OrderAlertPlayer] ringtone file failed: $error');
      }
    }

    if (Platform.isAndroid) {
      try {
        await _ringtonePlayer.playAlarm(looping: true, asAlarm: true, volume: 1.0);
        return;
      } catch (error) {
        debugPrint('[OrderAlertPlayer] ringtone alarm failed: $error');
      }
    }

    if (alarmPath == null) {
      return;
    }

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
      await player.play(DeviceFileSource(alarmPath));
      _assetPlayer = player;
    } catch (error) {
      debugPrint('[OrderAlertPlayer] file audio failed: $error');
    }
  }

  Future<void> _ensureAudioPlayback() async {
    if (_assetPlayer != null) {
      try {
        if (_assetPlayer!.state != PlayerState.playing) {
          await _assetPlayer!.resume();
        }
        return;
      } catch (_) {
        await _startAudio();
        return;
      }
    }

    await _startAudio();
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

    try {
      await _ringtonePlayer.stop();
    } catch (_) {}

    final player = _assetPlayer;
    _assetPlayer = null;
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
