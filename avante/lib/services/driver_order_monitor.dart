import 'dart:async';

import 'package:background_fetch/background_fetch.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';

import '../models/enums.dart';
import '../models/order.dart';
import 'auth_service.dart';
import 'driver_foreground_service.dart';
import 'order_alert_worker.dart';
import 'order_realtime_service.dart';
import 'supabase_service.dart';

class DriverOrderMonitor {
  static final DriverOrderMonitor instance = DriverOrderMonitor._internal();
  factory DriverOrderMonitor() => instance;
  DriverOrderMonitor._internal();

  final SupabaseService _supabase = SupabaseService();
  final AuthService _auth = AuthService();
  final OrderRealtimeService _realtime = OrderRealtimeService();
  final _ordersController = StreamController<List<Order>>.broadcast();
  final _dialogController = StreamController<Order>.broadcast();

  Stream<List<Order>> get ordersStream => _ordersController.stream;
  Stream<Order> get dialogStream => _dialogController.stream;

  Timer? _timer;
  bool _running = false;
  bool _backgroundFetchConfigured = false;
  String? _realtimeDriverId;

  Future<void> start() async {
    if (_running) {
      await pollNow();
      return;
    }

    _running = true;
    await DriverForegroundService.prepare();
    await _configureBackgroundFetch();
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(seconds: 8), (_) {
      unawaited(pollNow());
    });
    await pollNow();
  }

  void stop() {
    _running = false;
    _timer?.cancel();
    _timer = null;
    _realtimeDriverId = null;
    unawaited(_realtime.unsubscribe());
    unawaited(DriverForegroundService.stop());
  }

  Future<void> pollNow() async {
    try {
      if (!_auth.isLoggedIn) {
        final relogged = await _auth.checkAutoLogin();
        if (!relogged) {
          return;
        }
      }

      final userId = _auth.userId;
      if (userId == null) {
        return;
      }

      final driver = await _supabase.getDriverProfile(userId);
      final driverId = driver?.id;
      if (driverId == null) {
        return;
      }

      if (driver!.status == DriverStatus.offline) {
        await DriverForegroundService.stop();
        return;
      }

      await DriverForegroundService.ensureStarted();
      await _ensureRealtime(driverId);

      final orders = await _supabase.getActiveOrders(driverId);
      if (!_ordersController.isClosed) {
        _ordersController.add(orders);
      }

      await OrderAlertWorker.pollAndAlert(
        allowInAppAudio: true,
        onNewAssignedOrder: (order) {
          if (!_dialogController.isClosed) {
            _dialogController.add(order);
          }
        },
      );
    } catch (error) {
      debugPrint('[DriverOrderMonitor] poll failed: $error');
    }
  }

  Future<void> _configureBackgroundFetch() async {
    if (_backgroundFetchConfigured || kIsWeb) {
      return;
    }

    try {
      await BackgroundFetch.configure(
        BackgroundFetchConfig(
          minimumFetchInterval: 15,
          startOnBoot: true,
          enableHeadless: true,
          stopOnTerminate: false,
          requiresBatteryNotLow: false,
          requiresCharging: false,
          requiresDeviceIdle: false,
          requiresStorageNotLow: false,
        ),
        (String taskId) async {
          await pollNow();
          BackgroundFetch.finish(taskId);
        },
        (String taskId) async {
          BackgroundFetch.finish(taskId);
        },
      );
      _backgroundFetchConfigured = true;
    } catch (error) {
      debugPrint('[DriverOrderMonitor] BackgroundFetch failed: $error');
    }
  }

  Future<void> _ensureRealtime(String driverId) async {
    if (_realtimeDriverId == driverId && _realtime.isConnected) {
      return;
    }

    final token = await _supabase.getAccessToken();
    if (token == null || token.isEmpty) {
      return;
    }

    await _realtime.subscribe(
      supabaseUrl: _supabase.supabaseUrl,
      anonKey: _supabase.anonKey,
      accessToken: token,
      driverId: driverId,
      onChanged: () => unawaited(pollNow()),
    );
    _realtimeDriverId = driverId;
  }

  @pragma('vm:entry-point')
  static void backgroundFetchHeadless(HeadlessTask task) async {
    WidgetsFlutterBinding.ensureInitialized();
    if (task.timeout) {
      BackgroundFetch.finish(task.taskId);
      return;
    }

    await DriverOrderMonitor.instance.pollNow();
    BackgroundFetch.finish(task.taskId);
  }
}
