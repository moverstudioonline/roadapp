import 'dart:async';

import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter/material.dart';
import '../models/driver.dart';
import '../models/driver_vehicle.dart';
import '../models/order.dart';
import '../models/enums.dart';
import '../services/auth_service.dart';
import '../services/supabase_service.dart';
import '../services/location_service.dart';
import '../services/notification_service.dart';
import '../services/order_alert_player.dart';
import '../services/order_realtime_service.dart';
import '../theme/driver_ui.dart';
import '../widgets/status_toggle.dart';
import '../widgets/driver/driver_screen_header.dart';
import '../widgets/driver/driver_fleet_panel.dart';
import '../widgets/driver/driver_active_order_panel.dart';
import '../widgets/driver/driver_balance_panel.dart';
import 'active_order_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> with WidgetsBindingObserver {
  final AuthService _authService = AuthService();
  final SupabaseService _supabase = SupabaseService();
  final LocationService _locationService = LocationService();
  final OrderRealtimeService _orderRealtime = OrderRealtimeService();

  DriverStatus _currentStatus = DriverStatus.offline;
  Driver? _driver;
  List<Order> _orders = [];
  List<DriverVehicle> _vehicles = [];
  String? _activeVehicleId;
  DriverEarningsStats? _earningsStats;
  bool _isLoading = true;
  bool _isOffline = false;
  bool _fleetBusy = false;
  bool _orderActionLoading = false;
  bool _showEarningsHistory = false;

  Timer? _pollingTimer;
  StreamSubscription<ConnectivityResult>? _connectivitySubscription;
  StreamSubscription<String?>? _notificationActionSubscription;

  bool _presenceInitialized = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _connectivitySubscription =
        Connectivity().onConnectivityChanged.listen((result) {
      if (result != ConnectivityResult.none) {
        unawaited(_supabase.syncPendingActions());
        unawaited(_pollForNewOrders());
      }
    });
    _notificationActionSubscription =
        NotificationService().actionStream.listen(_handleNotificationAction);
    _loadData();
    _startPolling();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      unawaited(_supabase.syncPendingActions());
      _loadData();
      _startPolling();
    } else if (state == AppLifecycleState.paused) {
      _pollingTimer?.cancel();
    }
  }

  Future<void> _loadData({bool syncPresenceFromServer = false}) async {
    setState(() => _isLoading = true);
    await _hydrateCachedState();
    try {
      final userId = _authService.userId;
      if (userId == null) {
        throw Exception('Missing authenticated driver session');
      }

      final driver = await _supabase.getDriverProfile(userId);
      if (driver != null) {
        await _applyDriverProfile(
          driver,
          syncPresenceFromServer:
              syncPresenceFromServer || !_presenceInitialized,
        );
        _presenceInitialized = true;
      }

      final driverId = _driver?.id;
      final results = await Future.wait([
        driverId == null
            ? Future<List<Order>>.value(<Order>[])
            : _supabase.getActiveOrders(driverId),
        _supabase.getFleet(),
        _supabase.getEarningsStats(),
      ]);

      final orders = results[0] as List<Order>;
      final fleet = results[1] as DriverFleetData;
      final earnings = results[2] as DriverEarningsStats?;

      setState(() {
        _orders = orders;
        _vehicles = fleet.vehicles;
        _activeVehicleId = fleet.activeVehicleId;
        _earningsStats = earnings;
        _isOffline = false;
        _isLoading = false;
      });

      try {
        await _syncLocationTracking();
      } catch (_) {}

      try {
        await _ensureOrderRealtime();
      } catch (_) {}
    } catch (_) {
      setState(() {
        _isOffline = true;
        _isLoading = false;
      });
    }
  }

  Future<void> _hydrateCachedState() async {
    final cachedDriver = await _supabase.readCachedDriver();
    final cachedOrders = await _supabase.readCachedOrders();
    if (!mounted || (cachedDriver == null && cachedOrders.isEmpty)) {
      return;
    }

    setState(() {
      if (cachedDriver != null) {
        _driver = cachedDriver;
        if (_currentStatus == DriverStatus.offline) {
          _currentStatus = cachedDriver.status;
        }
      }
      if (cachedOrders.isNotEmpty) {
        _orders = cachedOrders;
      }
      _isLoading = false;
    });
  }

  Future<void> _ensureOrderRealtime() async {
    final driverId = _driver?.id;
    if (driverId == null) {
      return;
    }

    final token = await _supabase.getAccessToken();
    if (token == null || token.isEmpty) {
      return;
    }

    await _orderRealtime.subscribe(
      supabaseUrl: _supabase.supabaseUrl,
      anonKey: _supabase.anonKey,
      accessToken: token,
      driverId: driverId,
      onChanged: () => unawaited(_pollForNewOrders()),
    );
    _startPolling();
  }

  Duration _pollInterval() {
    if (_currentStatus == DriverStatus.offline) {
      return Duration.zero;
    }

    final hasAssignedOrder = _orders.any(
      (order) => order.status == OrderStatus.assigned,
    );
    if (hasAssignedOrder) {
      return const Duration(seconds: 8);
    }

    return const Duration(seconds: 10);
  }

  void _startPolling() {
    _pollingTimer?.cancel();
    _scheduleNextPoll();
  }

  void _scheduleNextPoll() {
    final interval = _pollInterval();
    if (interval == Duration.zero) {
      return;
    }

    _pollingTimer = Timer(interval, () async {
      if (_currentStatus == DriverStatus.online ||
          _currentStatus == DriverStatus.busy) {
        await _pollForNewOrders();
      }
      if (mounted) {
        _scheduleNextPoll();
      }
    });
  }

  Future<void> _pollForNewOrders() async {
    try {
      final driverId = _driver?.id;
      if (driverId == null) return;

      final previousOrders = List<Order>.from(_orders);
      final orders = await _supabase.getActiveOrders(driverId);
      final hasNewOrder = orders.any(
        (order) =>
            order.status == OrderStatus.assigned &&
            !previousOrders.any((existing) => existing.id == order.id),
      );

      setState(() {
        _orders = orders;
        _isOffline = false;
      });
      _startPolling();
      try {
        await _syncLocationTracking();
      } catch (_) {}

      if (hasNewOrder && mounted) {
        final newOrder = orders.firstWhere(
          (order) =>
              order.status == OrderStatus.assigned &&
              !previousOrders.any((existing) => existing.id == order.id),
        );
        await _showNewOrderNotification(newOrder);
      }
    } catch (_) {
      setState(() => _isOffline = true);
    }
  }

  Future<void> _showNewOrderNotification(Order order) async {
    try {
      await NotificationService().showNewOrderNotification(
        orderId: order.id,
        pickupAddress: order.pickupAddress,
        clientPhone: order.clientPhone,
        vehicleWeightKg: order.vehicleWeightKg,
      );
    } catch (_) {}

    await OrderAlertPlayer().start(order.id);

    if (!mounted) return;

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => AlertDialog(
        backgroundColor: DriverUi.surface,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: const Row(
          children: [
            Icon(Icons.notifications_active, color: DriverUi.accent),
            SizedBox(width: 8),
            Text(
              'Нова поръчка',
              style: TextStyle(
                color: Colors.white,
                fontSize: 20,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(order.pickupAddress, style: const TextStyle(color: Colors.white, fontSize: 16)),
            const SizedBox(height: 8),
            Text('Тел: ${order.clientPhone}', style: DriverUi.bodyMuted()),
            if (order.vehicleWeightKg != null)
              Text('Тегло: ${order.vehicleWeightKg} kg', style: DriverUi.bodyMuted()),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              _declineOrder(order);
            },
            child: const Text('Откажи', style: TextStyle(color: Colors.redAccent)),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              _acceptOrder(order);
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: DriverUi.accent,
              foregroundColor: DriverUi.background,
            ),
            child: const Text('Приеми'),
          ),
        ],
      ),
    );
  }

  Future<void> _stopOrderAlert(String orderId) async {
    await OrderAlertPlayer().stop();
    await NotificationService().cancelNotification(orderId.hashCode);
  }

  void _handleNotificationAction(String? event) {
    if (event == null || !mounted) {
      return;
    }

    final separatorIndex = event.indexOf('_');
    if (separatorIndex <= 0 || separatorIndex >= event.length - 1) {
      return;
    }

    final action = event.substring(0, separatorIndex);
    final orderId = event.substring(separatorIndex + 1);
    Order? matchingOrder;
    for (final candidate in _orders) {
      if (candidate.id == orderId) {
        matchingOrder = candidate;
        break;
      }
    }
    if (matchingOrder == null) {
      return;
    }

    if (action == 'ACCEPT') {
      unawaited(_acceptOrder(matchingOrder));
    } else if (action == 'DECLINE') {
      unawaited(_declineOrder(matchingOrder));
    }
  }

  Order? get _primaryOrder => _orders.isEmpty ? null : _orders.first;

  Future<void> _acceptOrder(Order order) async {
    await _stopOrderAlert(order.id);
    setState(() => _orderActionLoading = true);
    try {
      await _supabase.acceptOrder(order.id);
      await _loadData();
      if (mounted) {
        await Navigator.push(
          context,
          MaterialPageRoute(builder: (_) => ActiveOrderScreen(order: order)),
        );
        await _loadData();
      }
    } finally {
      if (mounted) {
        setState(() => _orderActionLoading = false);
      }
    }
  }

  Future<void> _declineOrder(Order order) async {
    await _stopOrderAlert(order.id);
    setState(() => _orderActionLoading = true);
    try {
      await _supabase.rejectOrder(order.id, 'Отказано от шофьора');
      await _loadData();
    } finally {
      if (mounted) {
        setState(() => _orderActionLoading = false);
      }
    }
  }

  Future<void> _applyDriverProfile(
    Driver profile, {
    required bool syncPresenceFromServer,
  }) async {
    var resolvedProfile = profile;

    if (!syncPresenceFromServer &&
        (_currentStatus == DriverStatus.online ||
            _currentStatus == DriverStatus.busy) &&
        profile.status == DriverStatus.offline) {
      final userId = _authService.userId;
      if (userId != null) {
        final synced = await _supabase.updateDriverStatus(
          profile.id,
          _currentStatus,
        );
        if (synced != null) {
          resolvedProfile = synced;
        }
      }
    }

    if (!mounted) {
      return;
    }

    setState(() {
      _driver = resolvedProfile;
      if (syncPresenceFromServer ||
          _currentStatus == DriverStatus.offline ||
          resolvedProfile.status != DriverStatus.offline) {
        _currentStatus = resolvedProfile.status;
      }
    });
  }

  Future<void> _onStatusChanged(DriverStatus status) async {
    final previousStatus = _currentStatus;
    setState(() => _currentStatus = status);
    final driverId = _driver?.id;
    if (driverId == null) return;

    if (_locationService.shouldTrack(status, _orders.isNotEmpty)) {
      final granted = await _locationService.ensureTrackingAccess();
      if (!granted) {
        if (!mounted) return;
        setState(() => _currentStatus = previousStatus);
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text(
              'Нужен е достъп до локацията. Разреши я от настройките на телефона и опитай отново.',
            ),
          ),
        );
        return;
      }
    }

    final syncedDriver = await _supabase.updateDriverStatus(driverId, status);
    if (syncedDriver == null) {
      if (!mounted) return;
      setState(() => _currentStatus = previousStatus);
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text(
            'Статусът не беше записан на сървъра. Проверете връзката и опитайте отново.',
          ),
        ),
      );
      return;
    }

    if (!mounted) return;
    setState(() {
      _driver = syncedDriver;
      _currentStatus = syncedDriver.status;
    });
    _presenceInitialized = true;

    await _syncLocationTracking();
  }

  Future<void> _selectVehicle(String vehicleId) async {
    final previousVehicleId = _activeVehicleId;
    setState(() {
      _fleetBusy = true;
      _activeVehicleId = vehicleId;
    });

    try {
      final fleet = await _supabase.selectVehicle(vehicleId);
      setState(() {
        _vehicles = fleet.vehicles;
        _activeVehicleId = fleet.activeVehicleId ?? vehicleId;
      });
    } catch (error) {
      setState(() => _activeVehicleId = previousVehicleId);
      rethrow;
    } finally {
      setState(() => _fleetBusy = false);
    }
  }

  Future<void> _createVehicle({
    required String brand,
    required String plate,
    required double capacityKg,
  }) async {
    setState(() => _fleetBusy = true);
    try {
      final fleet = await _supabase.createVehicle(
        brand: brand,
        plate: plate,
        capacityKg: capacityKg,
      );
      setState(() {
        _vehicles = fleet.vehicles;
        _activeVehicleId = fleet.activeVehicleId;
      });
    } finally {
      setState(() => _fleetBusy = false);
    }
  }

  Future<void> _handleOrderAction(Future<void> Function() action) async {
    setState(() => _orderActionLoading = true);
    try {
      await action();
      await _loadData();
    } finally {
      if (mounted) {
        setState(() => _orderActionLoading = false);
      }
    }
  }

  Future<void> _syncLocationTracking() async {
    final hasActiveOrder = _orders.any(
      (order) =>
          order.status == OrderStatus.assigned ||
          order.status == OrderStatus.inProgress ||
          order.status == OrderStatus.onRoute ||
          order.status == OrderStatus.arrived,
    );

    final driverId = _driver?.id;
    if (driverId == null) {
      return;
    }

    if (_locationService.shouldTrack(_currentStatus, hasActiveOrder)) {
      final granted = await _locationService.ensureTrackingAccess();
      if (!granted) {
        if (!mounted) return;
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text(
              'Локацията не е разрешена. Включи GPS и разреши достъп за Via Rector.',
            ),
          ),
        );
        return;
      }

      await _locationService.startTracking(
        driverId,
        _currentStatus,
        hasActiveOrder: hasActiveOrder,
      );
    } else {
      await _locationService.stopTracking();
    }
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _pollingTimer?.cancel();
    _connectivitySubscription?.cancel();
    _notificationActionSubscription?.cancel();
    unawaited(OrderAlertPlayer().stop());
    unawaited(_orderRealtime.unsubscribe());
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final primaryOrder = _primaryOrder;

    return Scaffold(
      backgroundColor: DriverUi.background,
      body: SafeArea(
        child: _isLoading
            ? const Center(child: CircularProgressIndicator(color: DriverUi.accent))
            : RefreshIndicator(
                color: DriverUi.accent,
                backgroundColor: DriverUi.surface,
                onRefresh: _loadData,
                child: ListView(
                  physics: const AlwaysScrollableScrollPhysics(),
                  padding: const EdgeInsets.fromLTRB(16, 24, 16, 32),
                  children: [
                    if (_isOffline)
                      Container(
                        margin: const EdgeInsets.only(bottom: 16),
                        padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 16),
                        decoration: BoxDecoration(
                          color: DriverUi.busy,
                          borderRadius: DriverUi.controlRadius,
                        ),
                        child: const Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(Icons.wifi_off, color: Colors.white, size: 16),
                            SizedBox(width: 8),
                            Text(
                              'Офлайн режим',
                              style: TextStyle(
                                color: Colors.white,
                                fontWeight: FontWeight.w600,
                                fontSize: 14,
                              ),
                            ),
                          ],
                        ),
                      ),
                    Center(
                      child: ConstrainedBox(
                        constraints: const BoxConstraints(maxWidth: 480),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            const DriverScreenHeader(),
                            const SizedBox(height: 24),
                            StatusToggle(
                              currentStatus: _currentStatus,
                              onStatusChanged: _onStatusChanged,
                              disabled: _orderActionLoading,
                            ),
                            const SizedBox(height: 24),
                            DriverFleetPanel(
                              vehicles: _vehicles,
                              activeVehicleId: _activeVehicleId,
                              busy: _fleetBusy,
                              onSelect: _selectVehicle,
                              onCreate: _createVehicle,
                            ),
                            const SizedBox(height: 24),
                            DriverActiveOrderPanel(
                              order: primaryOrder,
                              actionLoading: _orderActionLoading,
                              onAccept: primaryOrder == null
                                  ? null
                                  : () => _acceptOrder(primaryOrder),
                              onReject: primaryOrder == null
                                  ? null
                                  : () => _declineOrder(primaryOrder),
                              onStartRoute: primaryOrder == null
                                  ? null
                                  : () => _handleOrderAction(
                                        () => _supabase.updateOrderStatus(
                                          primaryOrder.id,
                                          OrderStatus.onRoute,
                                        ),
                                      ),
                              onArrive: primaryOrder == null
                                  ? null
                                  : () => _handleOrderAction(
                                        () => _supabase.updateOrderStatus(
                                          primaryOrder.id,
                                          OrderStatus.arrived,
                                        ),
                                      ),
                              onComplete: primaryOrder == null
                                  ? null
                                  : () async {
                                      await Navigator.push(
                                        context,
                                        MaterialPageRoute(
                                          builder: (_) => ActiveOrderScreen(order: primaryOrder),
                                        ),
                                      );
                                      await _loadData();
                                    },
                              onOpenDetails: primaryOrder == null
                                  ? null
                                  : () async {
                                      await Navigator.push(
                                        context,
                                        MaterialPageRoute(
                                          builder: (_) => ActiveOrderScreen(order: primaryOrder),
                                        ),
                                      );
                                      await _loadData();
                                    },
                            ),
                            const SizedBox(height: 24),
                            DriverBalancePanel(
                              monthlyCompletedOrders:
                                  _earningsStats?.monthlyCompletedOrders ?? 0,
                              totalCompletedOrders:
                                  _earningsStats?.totalCompletedOrders ?? 0,
                              monthLabel: _earningsStats?.monthLabel ?? '',
                              showHistory: _showEarningsHistory,
                              history: _earningsStats?.history ?? const [],
                              onToggleHistory: () {
                                setState(() => _showEarningsHistory = !_showEarningsHistory);
                              },
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              ),
      ),
    );
  }
}
