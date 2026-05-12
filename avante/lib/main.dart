import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:background_fetch/background_fetch.dart';
import 'package:flutter_foreground_task/flutter_foreground_task.dart';
import 'screens/login_screen.dart';
import 'screens/main_shell.dart';
import 'services/auth_service.dart';
import 'services/driver_foreground_service.dart';
import 'services/driver_order_monitor.dart';
import 'services/notification_service.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  FlutterForegroundTask.initCommunicationPort();
  if (!kIsWeb) {
    BackgroundFetch.registerHeadlessTask(DriverOrderMonitor.backgroundFetchHeadless);
    await DriverForegroundService.prepare();
  }

  // Lock to portrait
  await SystemChrome.setPreferredOrientations([
    DeviceOrientation.portraitUp,
    DeviceOrientation.portraitDown,
  ]);

  // Set system UI overlay style
  SystemChrome.setSystemUIOverlayStyle(const SystemUiOverlayStyle(
    statusBarColor: Colors.transparent,
    statusBarIconBrightness: Brightness.light,
    systemNavigationBarColor: Color(0xFF0a0a0a),
    systemNavigationBarIconBrightness: Brightness.light,
  ));

  runApp(const ViaRectorApp());
}

class ViaRectorApp extends StatelessWidget {
  const ViaRectorApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Via Rector',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        brightness: Brightness.dark,
        scaffoldBackgroundColor: const Color(0xFF0a0a0a),
        colorScheme: const ColorScheme.dark(
          primary: Color(0xFF06d001),
          onPrimary: Color(0xFF0a0a0a),
          secondary: Color(0xFF06d001),
          surface: Color(0xFF111111),
          surfaceContainerHighest: Color(0xFF1a1a1a),
          onSurface: Color(0xFFf5f5f5),
          onSurfaceVariant: Color(0xFFc5c5c5),
          error: Color(0xFFff3333),
        ),
        fontFamily: '.SF Pro Text',
        textTheme: const TextTheme(
          headlineLarge: TextStyle(
            fontFamily: '.SF Pro Display',
            fontSize: 32,
            fontWeight: FontWeight.w700,
            color: Color(0xFFf5f5f5),
            letterSpacing: -0.5,
          ),
          headlineMedium: TextStyle(
            fontFamily: '.SF Pro Display',
            fontSize: 24,
            fontWeight: FontWeight.w600,
            color: Color(0xFFf5f5f5),
          ),
          titleLarge: TextStyle(
            fontFamily: '.SF Pro Display',
            fontSize: 20,
            fontWeight: FontWeight.w600,
            color: Color(0xFFf5f5f5),
          ),
          titleMedium: TextStyle(
            fontFamily: '.SF Pro Display',
            fontSize: 16,
            fontWeight: FontWeight.w600,
            color: Color(0xFFf5f5f5),
          ),
          bodyLarge: TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.w400,
            color: Color(0xFFf5f5f5),
          ),
          bodyMedium: TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w400,
            color: Color(0xFFc5c5c5),
          ),
          labelLarge: TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w500,
            color: Color(0xFFf5f5f5),
          ),
          labelSmall: TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w500,
            color: Color(0xFF888888),
            letterSpacing: 0.08,
          ),
        ),
        cardTheme: CardThemeData(
          color: const Color(0xFF111111),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(20),
          ),
          elevation: 0,
        ),
        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            backgroundColor: const Color(0xFF06d001),
            foregroundColor: const Color(0xFF0a0a0a),
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
            minimumSize: const Size(200, 56),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12),
            ),
            textStyle: const TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
        outlinedButtonTheme: OutlinedButtonThemeData(
          style: OutlinedButton.styleFrom(
            foregroundColor: const Color(0xFFf5f5f5),
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
            minimumSize: const Size(200, 56),
            side: const BorderSide(color: Color(0xFF333333)),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12),
            ),
          ),
        ),
        dividerTheme: const DividerThemeData(
          color: Color(0xFF1a1a1a),
          thickness: 1,
        ),
        bottomNavigationBarTheme: const BottomNavigationBarThemeData(
          backgroundColor: Color(0xFF0a0a0a),
          selectedItemColor: Color(0xFF06d001),
          unselectedItemColor: Color(0xFF888888),
          selectedLabelStyle: TextStyle(fontSize: 11, fontWeight: FontWeight.w500),
          unselectedLabelStyle: TextStyle(fontSize: 11),
          type: BottomNavigationBarType.fixed,
          elevation: 0,
        ),
      ),
      home: const AuthGate(),
    );
  }
}

class AuthGate extends StatefulWidget {
  const AuthGate({super.key});

  @override
  State<AuthGate> createState() => _AuthGateState();
}

class _AuthGateState extends State<AuthGate> {
  final AuthService _authService = AuthService();
  bool _isLoading = true;
  bool _isLoggedIn = false;
  bool _showBiometric = false;

  @override
  void initState() {
    super.initState();
    _checkAuth();
  }

  Future<void> _checkAuth() async {
    if (!kIsWeb) {
      try {
        await NotificationService()
            .init()
            .timeout(const Duration(seconds: 5));
      } catch (_) {}
    }

    bool autoLoggedIn = false;
    try {
      autoLoggedIn = await _authService
          .checkAutoLogin()
          .timeout(const Duration(seconds: 10));
    } catch (_) {
      autoLoggedIn = false;
    }

    if (autoLoggedIn) {
      // Check if biometric is enabled
      final bioEnabled = await _authService.isBiometricEnabled();
      // Do not show biometric screen on web — local_auth isn't available there
      if (bioEnabled && !kIsWeb) {
        setState(() {
          _showBiometric = true;
          _isLoading = false;
        });
        return;
      }

      setState(() {
        _isLoggedIn = true;
        _isLoading = false;
      });
      return;
    }

    setState(() {
      _isLoading = false;
    });
  }

  Future<void> _onBiometricSuccess() async {
    final success = await _authService.authenticateWithBiometrics();
    if (success) {
      setState(() {
        _isLoggedIn = true;
        _showBiometric = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Scaffold(
        body: Center(
          child: CircularProgressIndicator(
            color: Color(0xFF06d001),
          ),
        ),
      );
    }

    if (_showBiometric) {
      return BiometricScreen(
        onAuthenticated: _onBiometricSuccess,
        onFallback: () {
          setState(() {
            _showBiometric = false;
          });
        },
      );
    }

    if (_isLoggedIn) {
      return const MainShell();
    }

    return LoginScreen(
      onLoginSuccess: () {
        setState(() {
          _isLoggedIn = true;
        });
      },
    );
  }
}

class BiometricScreen extends StatelessWidget {
  final VoidCallback onAuthenticated;
  final VoidCallback onFallback;

  const BiometricScreen({
    super.key,
    required this.onAuthenticated,
    required this.onFallback,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0a0a0a),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(
                Icons.fingerprint,
                size: 80,
                color: Color(0xFF06d001),
              ),
              const SizedBox(height: 32),
              const Text(
                'Отключване с пръстов отпечатък',
                style: TextStyle(
                  fontSize: 24,
                  fontWeight: FontWeight.w600,
                  color: Color(0xFFf5f5f5),
                ),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 16),
              const Text(
                'Докоснете сензора за пръстов отпечатък, за да влезете',
                style: TextStyle(
                  fontSize: 16,
                  color: Color(0xFFc5c5c5),
                ),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 48),
              ElevatedButton(
                onPressed: onAuthenticated,
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF06d001),
                  foregroundColor: const Color(0xFF0a0a0a),
                  minimumSize: const Size(double.infinity, 56),
                ),
                child: const Text(
                  'Отключи',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600),
                ),
              ),
              const SizedBox(height: 16),
              TextButton(
                onPressed: onFallback,
                child: const Text(
                  'Влез с парола',
                  style: TextStyle(color: Color(0xFFc5c5c5)),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
