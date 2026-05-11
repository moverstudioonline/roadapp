import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:local_auth/local_auth.dart';
import 'secure_storage.dart';
import 'supabase_service.dart';

class AuthService extends ChangeNotifier {
  static final AuthService _instance = AuthService._internal();
  factory AuthService() => _instance;
  AuthService._internal();

  final SupabaseService _supabase = SupabaseService();
  final LocalAuthentication _localAuth = LocalAuthentication();
  final FlutterSecureStorage _storage = appSecureStorage;

  bool _isLoggedIn = false;
  bool _isLoading = false;
  String? _userId;
  String? _error;
  DateTime? _lastActivity;

  bool get isLoggedIn => _isLoggedIn;
  bool get isLoading => _isLoading;
  String? get userId => _userId;
  String? get error => _error;

  // Auto-login on app start
  Future<bool> checkAutoLogin() async {
    _isLoading = true;
    notifyListeners();

    try {
      final hasTokens = await _supabase.loadTokens();
      if (!hasTokens) {
        _isLoading = false;
        notifyListeners();
        return false;
      }

      // Check if 24 hours passed since last activity
      final lastActivityStr = await _storage.read(key: 'last_activity');
      if (lastActivityStr != null) {
        _lastActivity = DateTime.parse(lastActivityStr);
        final diff = DateTime.now().difference(_lastActivity!);
        if (diff.inHours >= 24) {
          // Auto-logout after 24h inactivity
          await logout();
          _isLoading = false;
          notifyListeners();
          return false;
        }
      }

      // Try to get user from token
      final userData = await _supabase.refreshAuthToken();
      if (userData != null) {
        _userId = userData['user']['id'];
        _isLoggedIn = true;
        await _updateActivity();
      } else {
        await logout();
      }
    } catch (e) {
      _error = e.toString();
      await logout();
    }

    _isLoading = false;
    notifyListeners();
    return _isLoggedIn;
  }

  // Email + password login
  Future<bool> login(String email, String password) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await _supabase.login(email, password);
      if (response != null) {
        _userId = response['user']['id'];
        _isLoggedIn = true;
        await _updateActivity();
        _isLoading = false;
        notifyListeners();
        return true;
      }
    } catch (e) {
      _error = e.toString();
      print('LOGIN ERROR: $e');
    }

    _isLoading = false;
    notifyListeners();
    return false;
  }

  // Biometric authentication
  Future<bool> authenticateWithBiometrics() async {
    try {
      // local_auth is not implemented on web — skip biometric flow there
      if (kIsWeb) return false;
      final bioEnabled = await _storage.read(key: 'biometric_enabled');
      if (bioEnabled != 'true') return false;

      final isAvailable = await _localAuth.canCheckBiometrics;
      if (!isAvailable) return false;

      final didAuth = await _localAuth.authenticate(
        localizedReason: 'Отключете с пръстов отпечатък',
        options: const AuthenticationOptions(
          biometricOnly: true,
          stickyAuth: true,
        ),
      );

      if (didAuth) {
        // Load tokens and login
        final hasTokens = await _supabase.loadTokens();
        if (hasTokens) {
          final userData = await _supabase.refreshAuthToken();
          if (userData != null) {
            _userId = userData['user']['id'];
            _isLoggedIn = true;
            await _updateActivity();
            notifyListeners();
            return true;
          }
        }
      }
    } catch (e) {
      _error = e.toString();
    }
    return false;
  }

  // Enable/disable biometric login
  Future<void> setBiometricEnabled(bool enabled) async {
    await _storage.write(
      key: 'biometric_enabled',
      value: enabled ? 'true' : 'false',
    );
  }

  Future<bool> isBiometricEnabled() async {
    final value = await _storage.read(key: 'biometric_enabled');
    return value == 'true';
  }

  Future<bool> canUseBiometrics() async {
    if (kIsWeb) return false;
    return await _localAuth.canCheckBiometrics;
  }

  // Logout
  Future<void> logout() async {
    await _supabase.logout();
    _isLoggedIn = false;
    _userId = null;
    _lastActivity = null;
    notifyListeners();
  }

  // Update last activity timestamp
  Future<void> _updateActivity() async {
    _lastActivity = DateTime.now();
    await _storage.write(
      key: 'last_activity',
      value: _lastActivity!.toIso8601String(),
    );
  }

  // Call this on any user interaction to reset 24h timer
  Future<void> recordActivity() async {
    await _updateActivity();
  }
}
