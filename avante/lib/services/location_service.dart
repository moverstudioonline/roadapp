import 'dart:async' show unawaited;
import 'dart:math' as math;

import 'package:flutter/foundation.dart';
import 'package:flutter_background_geolocation/flutter_background_geolocation.dart' as bg;

import '../models/enums.dart';
import 'supabase_service.dart';

class LocationService extends ChangeNotifier {
  static final LocationService _instance = LocationService._internal();
  factory LocationService() => _instance;
  LocationService._internal();

  final SupabaseService _supabase = SupabaseService();

  static const _maxAccuracyMeters = 50.0;
  static const _maxSpeedMps = 55.0;

  bool _isTracking = false;
  bool get isTracking => _isTracking;

  double? _currentLat;
  double? _currentLng;
  double? get currentLat => _currentLat;
  double? get currentLng => _currentLng;

  String? _driverId;
  DriverStatus _status = DriverStatus.offline;
  bool _hasActiveOrder = false;
  bool _engineReady = false;
  bool _listenersRegistered = false;
  DateTime? _lastUploadAt;
  double? _lastUploadedLat;
  double? _lastUploadedLng;

  Future<void> startTracking(
    String driverId,
    DriverStatus status, {
    required bool hasActiveOrder,
  }) async {
    if (kIsWeb) {
      return;
    }

    if (status == DriverStatus.offline) {
      await stopTracking();
      return;
    }

    final alreadyTracking = _isTracking && _driverId == driverId;
    _driverId = driverId;
    _status = status;
    _hasActiveOrder = hasActiveOrder;
    _isTracking = true;
    notifyListeners();

    await _ensureEngine();
    await _applyTrackingProfile();
    if (!alreadyTracking) {
      await bg.BackgroundGeolocation.start();
    }
  }

  Future<void> stopTracking() async {
    _isTracking = false;
    _driverId = null;
    _status = DriverStatus.offline;
    _hasActiveOrder = false;
    _lastUploadAt = null;
    _lastUploadedLat = null;
    _lastUploadedLng = null;
    notifyListeners();

    if (kIsWeb || !_engineReady) {
      return;
    }

    await bg.BackgroundGeolocation.stop();
  }

  bool shouldTrack(DriverStatus status, bool hasActiveOrder) {
    return status != DriverStatus.offline;
  }

  Future<void> _ensureEngine() async {
    if (_engineReady) {
      return;
    }

    if (!_listenersRegistered) {
      bg.BackgroundGeolocation.onLocation(_onLocation);
      bg.BackgroundGeolocation.onMotionChange(_onMotionChange);
      bg.BackgroundGeolocation.onProviderChange(_onProviderChange);
      _listenersRegistered = true;
    }

    await bg.BackgroundGeolocation.ready(
      bg.Config(
        reset: true,
        desiredAccuracy: bg.Config.DESIRED_ACCURACY_MEDIUM,
        distanceFilter: 50,
        stopOnTerminate: false,
        startOnBoot: true,
        pausesLocationUpdatesAutomatically: true,
        heartbeatInterval: 60,
        preventSuspend: false,
        activityType: bg.Config.ACTIVITY_TYPE_AUTOMOTIVE_NAVIGATION,
        foregroundService: true,
        stopTimeout: 5,
        notification: bg.Notification(
          title: 'Avante',
          text: 'Споделяме местоположението за назначаване и проследяване.',
        ),
        debug: kDebugMode,
        logLevel: kDebugMode ? bg.Config.LOG_LEVEL_VERBOSE : bg.Config.LOG_LEVEL_ERROR,
      ),
    );

    final permission = await bg.BackgroundGeolocation.requestPermission();

    if (permission != bg.Config.AUTHORIZATION_STATUS_ALWAYS &&
        permission != bg.Config.AUTHORIZATION_STATUS_WHEN_IN_USE) {
      debugPrint('[LocationService] location permission denied: $permission');
    }

    _engineReady = true;
  }

  Future<void> _applyTrackingProfile() async {
    if (!_engineReady) {
      return;
    }

    final rescueMode = _hasActiveOrder;
    await bg.BackgroundGeolocation.setConfig(
      bg.Config(
        desiredAccuracy: rescueMode
            ? bg.Config.DESIRED_ACCURACY_HIGH
            : bg.Config.DESIRED_ACCURACY_MEDIUM,
        distanceFilter: rescueMode ? 20 : 50,
        heartbeatInterval: rescueMode ? 15 : 60,
        preventSuspend: rescueMode,
        pausesLocationUpdatesAutomatically: !rescueMode,
        notification: bg.Notification(
          title: 'Avante',
          text: rescueMode
              ? 'Активна пътна помощ – споделяме местоположението в реално време.'
              : 'Онлайн сте – споделяме местоположението за нови поръчки.',
        ),
      ),
    );
  }

  void _onLocation(bg.Location location) {
  unawaited(_handleLocation(location));
  }

  void _onMotionChange(bg.Location location) {
    unawaited(_handleLocation(location));
  }

  void _onProviderChange(bg.ProviderChangeEvent event) {
    debugPrint('[LocationService] provider=${event.status}');
  }

  Future<void> _handleLocation(bg.Location location) async {
    final driverId = _driverId;
    if (!_isTracking || driverId == null) {
      return;
    }

    final lat = location.coords.latitude;
    final lng = location.coords.longitude;
    final accuracy = location.coords.accuracy;
    final speed = location.coords.speed;

    if (!_isLocationUsable(lat, lng, accuracy, speed)) {
      return;
    }

    if (_isImplausibleJump(lat, lng)) {
      return;
    }

    _currentLat = lat;
    _currentLng = lng;
    notifyListeners();

    final minInterval = _hasActiveOrder
        ? const Duration(seconds: 5)
        : const Duration(seconds: 30);
    final now = DateTime.now();
    if (_lastUploadAt != null && now.difference(_lastUploadAt!) < minInterval) {
      return;
    }

    try {
      await _supabase.updateDriverLocation(
        driverId,
        lat,
        lng,
        status: _status,
      );
      _lastUploadAt = now;
      _lastUploadedLat = lat;
      _lastUploadedLng = lng;
    } catch (error) {
      debugPrint('[LocationService] upload failed: $error');
    }
  }

  bool _isLocationUsable(double lat, double lng, double accuracy, double speed) {
    if (lat == 0 && lng == 0) {
      return false;
    }
    if (accuracy > 0 && accuracy > _maxAccuracyMeters) {
      return false;
    }
    if (speed > 0 && speed > _maxSpeedMps) {
      return false;
    }
    return true;
  }

  bool _isImplausibleJump(double lat, double lng) {
    final previousLat = _lastUploadedLat;
    final previousLng = _lastUploadedLng;
    final previousAt = _lastUploadAt;
    if (previousLat == null || previousLng == null || previousAt == null) {
      return false;
    }

    final elapsedSeconds = DateTime.now().difference(previousAt).inSeconds;
    if (elapsedSeconds <= 0) {
      return false;
    }

    final distanceMeters = _haversineMeters(previousLat, previousLng, lat, lng);
    return distanceMeters / elapsedSeconds > _maxSpeedMps;
  }

  double _haversineMeters(double lat1, double lng1, double lat2, double lng2) {
    const earthRadius = 6371000.0;
    final dLat = _toRadians(lat2 - lat1);
    final dLng = _toRadians(lng2 - lng1);
    final a = math.sin(dLat / 2) * math.sin(dLat / 2) +
        math.cos(_toRadians(lat1)) *
            math.cos(_toRadians(lat2)) *
            math.sin(dLng / 2) *
            math.sin(dLng / 2);
    final c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a));
    return earthRadius * c;
  }

  double _toRadians(double degrees) => degrees * math.pi / 180;

  @override
  void dispose() {
    if (_listenersRegistered && !kIsWeb) {
      bg.BackgroundGeolocation.removeListeners();
    }
    super.dispose();
  }
}
