import 'dart:async';
import 'dart:math';
import 'package:flutter/material.dart';
import '../models/driver.dart';
import '../models/order.dart';
import '../models/enums.dart';
import '../services/auth_service.dart';
import '../services/supabase_service.dart';
import '../services/location_service.dart';
import '../widgets/status_toggle.dart';
import 'active_order_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen>
    with TickerProviderStateMixin, WidgetsBindingObserver {
  final AuthService _authService = AuthService();
  final SupabaseService _supabase = SupabaseService();
  final LocationService _locationService = LocationService();

  DriverStatus _currentStatus = DriverStatus.offline;
  Driver? _driver;
  List<Order> _orders = [];
  bool _isLoading = true;
  bool _isOffline = false;

  Timer? _pollingTimer;
  late AnimationController _starfieldController;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _starfieldController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 1),
    )..repeat();
    _loadData();
    _startPolling();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      _loadData();
      _startPolling();
    } else if (state == AppLifecycleState.paused) {
      _pollingTimer?.cancel();
    }
  }

  Future<void> _loadData() async {
    setState(() => _isLoading = true);
    try {
      final userId = _authService.userId;
      if (userId == null) {
        throw Exception('Missing authenticated driver session');
      }

      _driver = await _supabase.getDriverProfile(userId);
      if (_driver != null) {
        setState(() {
          _currentStatus = _driver!.status;
        });
      }

      final driverId = _driver?.id;
      final orders = driverId == null
          ? <Order>[]
          : await _supabase.getActiveOrders(driverId);
      setState(() {
        _orders = orders;
        _isLoading = false;
      });

      _updateLocationTracking();
    } catch (e) {
      setState(() {
        _isOffline = true;
        _isLoading = false;
      });
    }
  }

  void _startPolling() {
    _pollingTimer?.cancel();
    _pollingTimer = Timer.periodic(const Duration(seconds: 10), (_) {
      if (_currentStatus == DriverStatus.online ||
          _currentStatus == DriverStatus.busy) {
        _pollForNewOrders();
      }
    });
  }

  Future<void> _pollForNewOrders() async {
    try {
      final driverId = _driver?.id;
      if (driverId == null) return;

      final orders = await _supabase.getActiveOrders(driverId);
      final hasNewOrder = orders.any((o) =>
          o.status == OrderStatus.assigned &&
          !_orders.any((existing) => existing.id == o.id));

      setState(() => _orders = orders);

      if (hasNewOrder && mounted) {
        final newOrder = orders.firstWhere(
          (o) => o.status == OrderStatus.assigned &&
              !_orders.any((existing) => existing.id == o.id),
        );
        _showNewOrderNotification(newOrder);
      }
    } catch (e) {
      // Offline, use cached data
      setState(() => _isOffline = true);
    }
  }

  void _showNewOrderNotification(Order order) {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => AlertDialog(
        backgroundColor: const Color(0xFF1a1a1a),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: const Row(
          children: [
            Icon(Icons.notifications_active, color: Color(0xFF06d001)),
            SizedBox(width: 8),
            Text(
              'Нова поръчка',
              style: TextStyle(
                color: Color(0xFFf5f5f5),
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
            Text(
              order.pickupAddress,
              style: const TextStyle(
                color: Color(0xFFf5f5f5),
                fontSize: 16,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Тел: ${order.clientPhone}',
              style: const TextStyle(
                color: Color(0xFFc5c5c5),
                fontSize: 14,
              ),
            ),
            if (order.vehicleWeightKg != null)
              Text(
                'Тегло: ${order.vehicleWeightKg} kg',
                style: const TextStyle(
                  color: Color(0xFFc5c5c5),
                  fontSize: 14,
                ),
              ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              _declineOrder(order);
            },
            child: const Text(
              'Откажи',
              style: TextStyle(color: Color(0xFFff3333)),
            ),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              _acceptOrder(order);
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFF06d001),
              foregroundColor: const Color(0xFF0a0a0a),
            ),
            child: const Text('Приеми'),
          ),
        ],
      ),
    );
  }

  Future<void> _acceptOrder(Order order) async {
    await _supabase.updateOrderStatus(order.id, OrderStatus.inProgress);
    await _loadData();
    if (mounted) {
      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => ActiveOrderScreen(order: order),
        ),
      );
    }
  }

  Future<void> _declineOrder(Order order) async {
    await _supabase.cancelOrder(order.id, 'Отказано от шофьора');
    await _loadData();
  }

  Future<void> _onStatusChanged(DriverStatus status) async {
    setState(() => _currentStatus = status);
    final driverId = _driver?.id;
    if (driverId == null) return;

    await _supabase.updateDriverStatus(driverId, status);
    _updateLocationTracking();
  }

  void _updateLocationTracking() {
    final hasActiveOrder = _orders.any((o) =>
        o.status == OrderStatus.inProgress ||
        o.status == OrderStatus.onRoute ||
        o.status == OrderStatus.arrived);

    if (_locationService.shouldTrack(_currentStatus, hasActiveOrder)) {
      _locationService.startTracking(_driver!.id, _currentStatus);
    } else {
      _locationService.stopTracking();
    }
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _pollingTimer?.cancel();
    _starfieldController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        children: [
          // Starfield background
          AnimatedBuilder(
            animation: _starfieldController,
            builder: (context, child) {
              return CustomPaint(
                painter: StarfieldPainter(_starfieldController.value),
                size: Size.infinite,
              );
            },
          ),

          // Content
          SafeArea(
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 1200),
                child: Column(
                  children: [
                    if (_isOffline)
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 16),
                        color: const Color(0xFFf7a000),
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

                    Padding(
                      padding: const EdgeInsets.fromLTRB(20, 16, 20, 8),
                      child: StatusToggle(
                        currentStatus: _currentStatus,
                        onStatusChanged: _onStatusChanged,
                      ),
                    ),

                    Expanded(
                      child: _isLoading
                          ? const Center(
                              child: CircularProgressIndicator(
                                color: Color(0xFF06d001),
                              ),
                            )
                          : _orders.isEmpty
                              ? _buildEmptyState()
                              : _buildOrdersList(),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            _currentStatus == DriverStatus.offline
                ? Icons.power_settings_new
                : Icons.inbox_outlined,
            size: 64,
            color: const Color(0xFF555555),
          ),
          const SizedBox(height: 16),
          Text(
            _currentStatus == DriverStatus.offline
                ? 'В момента сте офлайн'
                : 'Нямате активни поръчки',
            style: const TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w600,
              color: Color(0xFF888888),
            ),
          ),
          const SizedBox(height: 8),
          Text(
            _currentStatus == DriverStatus.offline
                ? 'Сменете статуса си на "Онлайн", за да получавате поръчки'
                : 'Поръчките ще се появят тук, когато сте онлайн',
            textAlign: TextAlign.center,
            style: const TextStyle(
              fontSize: 14,
              color: Color(0xFF666666),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildOrdersList() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 16, 20, 8),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'Активни поръчки (${_orders.length})',
                style: const TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.w600,
                  color: Color(0xFFf5f5f5),
                ),
              ),
              TextButton(
                onPressed: _loadData,
                child: const Text(
                  'Обнови',
                  style: TextStyle(color: Color(0xFF06d001)),
                ),
              ),
            ],
          ),
        ),
        Expanded(
          child: PageView.builder(
            itemCount: _orders.length,
            controller: PageController(viewportFraction: 0.85),
            onPageChanged: (index) {},
            itemBuilder: (context, index) {
              final order = _orders[index];
              return _buildOrderCard(order, index);
            },
          ),
        ),
      ],
    );
  }

  Widget _buildOrderCard(Order order, int index) {
    final statusColor = _getOrderStatusColor(order.status);
    final statusLabel = _getOrderStatusLabel(order.status);

    return GestureDetector(
      onTap: () {
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (_) => ActiveOrderScreen(order: order),
          ),
        ).then((_) => _loadData());
      },
      child: Container(
        margin: const EdgeInsets.symmetric(horizontal: 8, vertical: 16),
        decoration: BoxDecoration(
          color: const Color(0xFF111111).withOpacity(0.9),
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
            color: order.status == OrderStatus.assigned
                ? const Color(0xFF06d001).withOpacity(0.4)
                : const Color(0xFF2a2a2a),
            width: 1,
          ),
          boxShadow: [
            if (order.status == OrderStatus.assigned)
              BoxShadow(
                color: const Color(0xFF06d001).withOpacity(0.15),
                blurRadius: 20,
                spreadRadius: 0,
              ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Status badge
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                    decoration: BoxDecoration(
                      color: statusColor.withOpacity(0.15),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Container(
                          width: 8,
                          height: 8,
                          decoration: BoxDecoration(
                            color: statusColor,
                            borderRadius: BorderRadius.circular(4),
                          ),
                        ),
                        const SizedBox(width: 6),
                        Text(
                          statusLabel,
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                            color: statusColor,
                            letterSpacing: 0.5,
                          ),
                        ),
                      ],
                    ),
                  ),
                  Text(
                    '#${order.id.substring(order.id.length - 4)}',
                    style: const TextStyle(
                      fontSize: 12,
                      color: Color(0xFF666666),
                    ),
                  ),
                ],
              ),
            ),

            // Address
            Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Адрес',
                    style: TextStyle(
                      fontSize: 12,
                      color: Color(0xFF888888),
                      letterSpacing: 0.5,
                    ),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    order.pickupAddress,
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.w600,
                      color: Color(0xFFf5f5f5),
                    ),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                ],
              ),
            ),

            const Divider(color: Color(0xFF2a2a2a), height: 1, indent: 16, endIndent: 16),

            // Details
            Padding(
              padding: const EdgeInsets.all(16),
              child: Row(
                children: [
                  Expanded(
                    child: _buildDetailItem(
                      Icons.phone_outlined,
                      'Телефон',
                      order.clientPhone,
                    ),
                  ),
                  if (order.vehicleWeightKg != null)
                    Expanded(
                      child: _buildDetailItem(
                        Icons.scale_outlined,
                        'Тегло',
                        '${order.vehicleWeightKg} kg',
                      ),
                    ),
                ],
              ),
            ),

            // Notes
            if (order.notes != null && order.notes!.isNotEmpty)
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                child: Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: const Color(0xFF1a1a1a),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.notes_outlined, color: Color(0xFF888888), size: 16),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          order.notes!,
                          style: const TextStyle(
                            fontSize: 13,
                            color: Color(0xFFc5c5c5),
                          ),
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                    ],
                  ),
                ),
              ),

            // Time
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
              child: Text(
                'Създадена: ${_formatTime(order.createdAt)}',
                style: const TextStyle(
                  fontSize: 12,
                  color: Color(0xFF666666),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDetailItem(IconData icon, String label, String value) {
    return Row(
      children: [
        Icon(icon, color: const Color(0xFF06d001), size: 18),
        const SizedBox(width: 8),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                label,
                style: const TextStyle(
                  fontSize: 11,
                  color: Color(0xFF888888),
                ),
              ),
              Text(
                value,
                style: const TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w500,
                  color: Color(0xFFf5f5f5),
                ),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
            ],
          ),
        ),
      ],
    );
  }

  Color _getOrderStatusColor(OrderStatus status) {
    switch (status) {
      case OrderStatus.assigned:
        return const Color(0xFF06d001);
      case OrderStatus.inProgress:
      case OrderStatus.onRoute:
        return const Color(0xFF0066ff);
      case OrderStatus.arrived:
        return const Color(0xFFf7a000);
      case OrderStatus.completed:
        return const Color(0xFF06d001);
      case OrderStatus.cancelled:
        return const Color(0xFFff3333);
    }
  }

  String _getOrderStatusLabel(OrderStatus status) {
    switch (status) {
      case OrderStatus.assigned:
        return 'Нова';
      case OrderStatus.inProgress:
      case OrderStatus.onRoute:
        return 'В път';
      case OrderStatus.arrived:
        return 'Пристигната';
      case OrderStatus.completed:
        return 'Завършена';
      case OrderStatus.cancelled:
        return 'Отказана';
    }
  }

  String _formatTime(DateTime dt) {
    return '${dt.hour.toString().padLeft(2, '0')}:${dt.minute.toString().padLeft(2, '0')}';
  }
}

// Starfield Background Painter
class StarfieldPainter extends CustomPainter {
  final double animation;
  final Random _random = Random(42); // Seeded for consistency
  final List<_Star> _stars = [];

  StarfieldPainter(this.animation) {
    if (_stars.isEmpty) {
      for (int i = 0; i < 120; i++) {
        _stars.add(_Star(
          x: _random.nextDouble(),
          y: _random.nextDouble(),
          size: _random.nextDouble() * 1.5 + 0.5,
          opacity: _random.nextDouble() * 0.5 + 0.2,
          speed: _random.nextDouble() * 0.0002 + 0.0001,
        ));
      }
    }
  }

  @override
  void paint(Canvas canvas, Size size) {
    // Background
    final bgPaint = Paint()..color = const Color(0xFF0a0a0a);
    canvas.drawRect(
      Rect.fromLTWH(0, 0, size.width, size.height),
      bgPaint,
    );

    // Draw stars
    for (final star in _stars) {
      final x = ((star.x + animation * star.speed) % 1.0) * size.width;
      final y = star.y * size.height;

      final paint = Paint()
        ..color = Colors.white.withOpacity(star.opacity)
        ..style = PaintingStyle.fill;

      canvas.drawCircle(Offset(x, y), star.size, paint);
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => true;
}

class _Star {
  final double x;
  final double y;
  final double size;
  final double opacity;
  final double speed;

  _Star({
    required this.x,
    required this.y,
    required this.size,
    required this.opacity,
    required this.speed,
  });
}
