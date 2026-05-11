import 'dart:async';
import 'package:flutter/foundation.dart';
import '../models/enums.dart';
import 'supabase_service.dart';

class LocationService extends ChangeNotifier {
  static final LocationService _instance = LocationService._internal();
  factory LocationService() => _instance;
  LocationService._internal();

  final SupabaseService _supabase = SupabaseService();

  bool _isTracking = false;
  bool get isTracking => _isTracking;

  double? _currentLat;
  double? _currentLng;
  double? get currentLat => _currentLat;
  double? get currentLng => _currentLng;

  Timer? _mockLocationTimer;

  // Start location tracking
  Future<void> startTracking(String driverId, DriverStatus status) async {
    if (status == DriverStatus.offline) {
      await stopTracking();
      return;
    }

    // For this implementation, we use a mock location timer
    // In production, use flutter_background_geolocation
    _isTracking = true;
    notifyListeners();

    // Send initial location
    await _sendLocation(driverId);

    // Set up periodic location updates (every 30 seconds)
    _mockLocationTimer?.cancel();
    _mockLocationTimer = Timer.periodic(const Duration(seconds: 30), (_) async {
      await _sendLocation(driverId);
    });
  }

  // Stop location tracking
  Future<void> stopTracking() async {
    _mockLocationTimer?.cancel();
    _mockLocationTimer = null;
    _isTracking = false;
    notifyListeners();
  }

  // Send location to Supabase
  Future<void> _sendLocation(String driverId) async {
    try {
      // Mock location - Sofia center with small random offset
      _currentLat = 42.6977 + (_getRandomOffset());
      _currentLng = 23.3219 + (_getRandomOffset());

      await _supabase.updateDriverLocation(
        driverId,
        _currentLat!,
        _currentLng!,
      );
    } catch (e) {
      // Silently fail for location updates
    }
  }

  double _getRandomOffset() {
    // Small random offset to simulate movement
    return (DateTime.now().millisecond / 10000) - 0.05;
  }

  // Check if tracking should be active based on status and orders
  bool shouldTrack(DriverStatus status, bool hasActiveOrder) {
    if (status == DriverStatus.offline) return false;
    if (status == DriverStatus.available && !hasActiveOrder) return false;
    return true;
  }

  @override
  void dispose() {
    _mockLocationTimer?.cancel();
    super.dispose();
  }
}
