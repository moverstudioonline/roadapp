import 'dart:async';
import 'dart:io';
import 'dart:math' as math;

import 'package:flutter/foundation.dart';
import 'package:flutter_background_geolocation/flutter_background_geolocation.dart' as bg;
import 'package:geolocator/geolocator.dart';
import 'package:permission_handler/permission_handler.dart';

import '../models/enums.dart';
import 'location_smoother.dart';
import 'driver_order_monitor.dart';
import 'supabase_service.dart';

class LocationService extends ChangeNotifier {
  static final LocationService _instance = LocationService._internal();
  factory LocationService() => _instance;
  LocationService._internal();

  final SupabaseService _supabase = SupabaseService();
  final LocationSmoother _smoother = LocationSmoother();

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
  bool _batteryExemptionRequested = false;
  bool _geolocatorFallback = false;
  DateTime? _lastUploadAt;
  double? _lastUploadedLat;
  double? _lastUploadedLng;
  bool _isMoving = false;
  Timer? _uploadTimer;
  Timer? _geolocatorTimer;
  double? _pendingLat;
  double? _pendingLng;

  bool _shouldUseGeolocatorFallback() {
    if (kIsWeb) {
      return false;
    }

    const license = String.fromEnvironment('TRANSISTOR_LICENSE');
    return kReleaseMode && license.isEmpty;
  }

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

    if (_shouldUseGeolocatorFallback()) {
      _geolocatorFallback = true;
    }

    if (_geolocatorFallback) {
      if (!alreadyTracking) {
        await _startGeolocatorPolling();
      }
      return;
    }

    await _ensureEngine();
    await _applyTrackingProfile();
    if (!alreadyTracking) {
      await bg.BackgroundGeolocation.start();
    }
  }

  Future<void> stopTracking() async {
    _uploadTimer?.cancel();
    _uploadTimer = null;
    _geolocatorTimer?.cancel();
    _geolocatorTimer = null;
    if (_pendingLat != null && _pendingLng != null) {
      await _flushPendingUpload();
    }

    _isTracking = false;
    _driverId = null;
    _status = DriverStatus.offline;
    _hasActiveOrder = false;
    _lastUploadAt = null;
    _lastUploadedLat = null;
    _lastUploadedLng = null;
    _isMoving = false;
    _batteryExemptionRequested = false;
    _smoother.reset();
    _pendingLat = null;
    _pendingLng = null;
    notifyListeners();

    if (kIsWeb || !_engineReady) {
      return;
    }

    await bg.BackgroundGeolocation.stop();
  }

  bool shouldTrack(DriverStatus status, bool hasActiveOrder) {
    return status != DriverStatus.offline;
  }

  Future<bool> ensureTrackingAccess() async {
    if (kIsWeb) {
      return false;
    }

    if (_shouldUseGeolocatorFallback()) {
      _geolocatorFallback = true;
      return _hasGeolocatorPermission(await _requestGeolocatorPermission());
    }

    await _ensureEngine();
    return _hasLocationPermission(
      await bg.BackgroundGeolocation.requestPermission(),
    );
  }

  Future<LocationPermission> _requestGeolocatorPermission() async {
    var permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
    }
    return permission;
  }

  bool _hasGeolocatorPermission(LocationPermission permission) {
    return permission == LocationPermission.always ||
        permission == LocationPermission.whileInUse;
  }

  bool _hasLocationPermission(int permission) {
    return permission == bg.Config.AUTHORIZATION_STATUS_ALWAYS ||
        permission == bg.Config.AUTHORIZATION_STATUS_WHEN_IN_USE;
  }

  Future<void> _ensureEngine() async {
    if (_engineReady || _geolocatorFallback) {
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
        distanceFilter: 75,
        stopOnTerminate: false,
        startOnBoot: false,
        pausesLocationUpdatesAutomatically: true,
        heartbeatInterval: 60,
        preventSuspend: false,
        activityType: bg.Config.ACTIVITY_TYPE_AUTOMOTIVE_NAVIGATION,
        foregroundService: false,
        stopTimeout: 5,
        locationAuthorizationRequest: 'Always',
        backgroundPermissionRationale: bg.PermissionRationale(
          title:
              'Разреши достъп до локацията, докато приложението не е на преден план',
          message:
              'За да те виждат диспечерът и клиентът, Via Rector трябва да споделя GPS в реално време, дори когато екранът е изключен.',
          positiveAction: 'Разреши винаги',
          negativeAction: 'Не сега',
        ),
        notification: bg.Notification(
          title: 'Avante',
          text: 'Споделяме местоположението за назначаване и проследяване.',
        ),
        debug: kDebugMode,
        logLevel: kDebugMode ? bg.Config.LOG_LEVEL_VERBOSE : bg.Config.LOG_LEVEL_ERROR,
      ),
    );

    _engineReady = true;
  }

  Future<void> _startGeolocatorPolling() async {
    _geolocatorTimer?.cancel();
    await _pollGeolocatorPosition();
  }

  void _scheduleGeolocatorPoll() {
    _geolocatorTimer?.cancel();
    final interval = _hasActiveOrder
        ? const Duration(seconds: 15)
        : const Duration(seconds: 25);
    _geolocatorTimer = Timer(interval, () async {
      await _pollGeolocatorPosition();
    });
  }

  Future<void> _pollGeolocatorPosition() async {
    if (!_isTracking || _driverId == null) {
      return;
    }

    try {
      final position = await Geolocator.getCurrentPosition(
        locationSettings: LocationSettings(
          accuracy: _hasActiveOrder
              ? LocationAccuracy.high
              : LocationAccuracy.medium,
          timeLimit: const Duration(seconds: 20),
        ),
      );
      await _handleCoordinates(
        position.latitude,
        position.longitude,
        accuracy: position.accuracy,
        speed: position.speed,
        isMoving: position.speed > 1,
      );
    } catch (error) {
      debugPrint('[LocationService] geolocator poll failed: $error');
    } finally {
      if (_isTracking) {
        _scheduleGeolocatorPoll();
      }
      unawaited(DriverOrderMonitor.instance.pollNow());
    }
  }

  Future<void> _applyTrackingProfile() async {
    if (!_engineReady) {
      return;
    }

    final rescueMode = _hasActiveOrder;
    final desiredAccuracy = rescueMode
        ? bg.Config.DESIRED_ACCURACY_HIGH
        : _isMoving
            ? bg.Config.DESIRED_ACCURACY_MEDIUM
            : bg.Config.DESIRED_ACCURACY_LOW;
    await bg.BackgroundGeolocation.setConfig(
      bg.Config(
        desiredAccuracy: desiredAccuracy,
        distanceFilter: rescueMode ? 20 : (_isMoving ? 50 : 100),
        heartbeatInterval: rescueMode ? 15 : 60,
        preventSuspend: rescueMode,
        pausesLocationUpdatesAutomatically: !rescueMode,
        foregroundService: rescueMode,
        notification: bg.Notification(
          title: 'Avante',
          text: rescueMode
              ? 'Активна пътна помощ – споделяме местоположението в реално време.'
              : 'Онлайн сте – споделяме местоположението за нови поръчки.',
        ),
      ),
    );

    if (rescueMode) {
      unawaited(_requestBatteryExemptionIfNeeded());
    }
  }

  Future<void> _requestBatteryExemptionIfNeeded() async {
    if (kIsWeb || !Platform.isAndroid || _batteryExemptionRequested) {
      return;
    }

    _batteryExemptionRequested = true;
    final status = await Permission.ignoreBatteryOptimizations.status;
    if (!status.isGranted) {
      await Permission.ignoreBatteryOptimizations.request();
    }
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
    await _handleCoordinates(
      location.coords.latitude,
      location.coords.longitude,
      accuracy: location.coords.accuracy,
      speed: location.coords.speed,
      isMoving: location.isMoving,
    );
  }

  Future<void> _handleCoordinates(
    double rawLat,
    double rawLng, {
    required double accuracy,
    required double speed,
    required bool isMoving,
  }) async {
    final driverId = _driverId;
    if (!_isTracking || driverId == null) {
      return;
    }

    final smoothed = _smoother.smooth(
      rawLat,
      rawLng,
      accuracyMeters: accuracy,
    );
    final lat = smoothed.lat;
    final lng = smoothed.lng;
    final wasMoving = _isMoving;
    _isMoving = isMoving;

    if (!_isLocationUsable(lat, lng, accuracy, speed)) {
      return;
    }

    if (_isImplausibleJump(lat, lng)) {
      return;
    }

    _currentLat = lat;
    _currentLng = lng;
    notifyListeners();

    if (!_geolocatorFallback && wasMoving != _isMoving) {
      unawaited(_applyTrackingProfile());
    }

    _queueUpload(lat, lng);
  }

  Duration _uploadDelay() {
    if (_hasActiveOrder) {
      return const Duration(seconds: 5);
    }
    if (_isMoving) {
      return const Duration(seconds: 12);
    }
    return const Duration(seconds: 45);
  }

  void _queueUpload(double lat, double lng) {
    _pendingLat = lat;
    _pendingLng = lng;

    if (_uploadTimer != null) {
      return;
    }

    _uploadTimer = Timer(_uploadDelay(), () {
      _uploadTimer = null;
      unawaited(_flushPendingUpload());
    });
  }

  Future<void> _flushPendingUpload() async {
    final driverId = _driverId;
    final lat = _pendingLat;
    final lng = _pendingLng;
    if (!_isTracking || driverId == null || lat == null || lng == null) {
      return;
    }

    try {
      await _supabase.updateDriverLocation(
        driverId,
        lat,
        lng,
        status: _status,
      );
      _lastUploadAt = DateTime.now();
      _lastUploadedLat = lat;
      _lastUploadedLng = lng;
      _pendingLat = null;
      _pendingLng = null;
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
    _uploadTimer?.cancel();
    _geolocatorTimer?.cancel();
    if (_listenersRegistered && !kIsWeb) {
      bg.BackgroundGeolocation.removeListeners();
    }
    super.dispose();
  }
}
