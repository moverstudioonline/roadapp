import 'dart:async';
import 'package:flutter/material.dart';
import '../models/order.dart';
import '../models/enums.dart';
import '../services/auth_service.dart';
import '../services/supabase_service.dart';
import 'active_order_screen.dart';

class OrdersScreen extends StatefulWidget {
  const OrdersScreen({super.key});

  @override
  State<OrdersScreen> createState() => _OrdersScreenState();
}

class _OrdersScreenState extends State<OrdersScreen>
    with AutomaticKeepAliveClientMixin {
  @override
  bool get wantKeepAlive => true;

  final AuthService _authService = AuthService();
  final SupabaseService _supabase = SupabaseService();
  List<Order> _orders = [];
  bool _isLoading = true;
  bool _isOffline = false;
  String _filter = 'all'; // all, active, completed, cancelled
  Timer? _refreshTimer;

  @override
  void initState() {
    super.initState();
    _loadOrders();
  }

  Future<void> _loadOrders() async {
    setState(() => _isLoading = true);

    final cachedOrders = await _supabase.readCachedOrders();
    if (cachedOrders.isNotEmpty && mounted) {
      setState(() {
        _orders = cachedOrders;
      });
    }

    try {
      final userId = _authService.userId;
      if (userId == null) {
        throw Exception('Missing authenticated driver session');
      }

      final driver = await _supabase.getDriverProfile(userId);
      final driverId = driver?.id;
      if (driverId == null) {
        setState(() {
          _orders = cachedOrders;
          _isOffline = cachedOrders.isNotEmpty;
          _isLoading = false;
        });
        return;
      }

      final orders = await _supabase.getDriverOrders(driverId);
      if (!mounted) return;

      setState(() {
        _orders = orders;
        _isOffline = false;
        _isLoading = false;
      });
    } catch (_) {
      final latestOrders = await _supabase.readCachedOrders();
      if (!mounted) return;

      setState(() {
        _orders = latestOrders;
        _isOffline = latestOrders.isNotEmpty;
        _isLoading = false;
      });
    }
  }

  List<Order> get _filteredOrders {
    switch (_filter) {
      case 'active':
        return _orders.where((o) =>
            o.status == OrderStatus.assigned ||
            o.status == OrderStatus.inProgress ||
            o.status == OrderStatus.onRoute ||
            o.status == OrderStatus.arrived).toList();
      case 'completed':
        return _orders.where((o) => o.status == OrderStatus.completed).toList();
      case 'cancelled':
        return _orders.where((o) => o.status == OrderStatus.cancelled).toList();
      default:
        return _orders;
    }
  }

  @override
  Widget build(BuildContext context) {
    super.build(context);

    return Scaffold(
      backgroundColor: const Color(0xFF0a0a0a),
      appBar: AppBar(
        backgroundColor: const Color(0xFF0a0a0a),
        elevation: 0,
        title: const Text(
          'Поръчки',
          style: TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.w600,
            color: Color(0xFFf5f5f5),
          ),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh, color: Color(0xFF888888)),
            onPressed: _loadOrders,
          ),
        ],
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(60),
          child: Container(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
            child: SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: [
                  _buildFilterChip('Всички', 'all'),
                  const SizedBox(width: 8),
                  _buildFilterChip('Активни', 'active'),
                  const SizedBox(width: 8),
                  _buildFilterChip('Завършени', 'completed'),
                  const SizedBox(width: 8),
                  _buildFilterChip('Отказани', 'cancelled'),
                ],
              ),
            ),
          ),
        ),
      ),
      body: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 1200),
          child: _isLoading && _orders.isEmpty
              ? const Center(
                  child: CircularProgressIndicator(color: Color(0xFF06d001)),
                )
              : RefreshIndicator(
                  onRefresh: _loadOrders,
                  color: const Color(0xFF06d001),
                  backgroundColor: const Color(0xFF1a1a1a),
                  child: CustomScrollView(
                    physics: const AlwaysScrollableScrollPhysics(),
                    slivers: [
                      if (_isOffline)
                        const SliverToBoxAdapter(
                          child: ColoredBox(
                            color: Color(0xFFf7a000),
                            child: Padding(
                              padding: EdgeInsets.symmetric(vertical: 8),
                              child: Row(
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  Icon(Icons.wifi_off, color: Colors.white, size: 16),
                                  SizedBox(width: 8),
                                  Text(
                                    'Офлайн режим',
                                    style: TextStyle(
                                      color: Colors.white,
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ),
                      if (_filteredOrders.isEmpty)
                        SliverFillRemaining(
                          hasScrollBody: false,
                          child: _buildEmptyState(),
                        )
                      else
                        SliverPadding(
                          padding: const EdgeInsets.all(16),
                          sliver: SliverList(
                            delegate: SliverChildBuilderDelegate(
                              (context, index) =>
                                  _buildOrderCard(_filteredOrders[index]),
                              childCount: _filteredOrders.length,
                            ),
                          ),
                        ),
                    ],
                  ),
                ),
        ),
      ),
    );
  }

  Widget _buildFilterChip(String label, String value) {
    final isSelected = _filter == value;
    return GestureDetector(
      onTap: () => setState(() => _filter = value),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        decoration: BoxDecoration(
          color: isSelected ? const Color(0xFF06d001) : const Color(0xFF1a1a1a),
          borderRadius: BorderRadius.circular(20),
          border: isSelected
              ? null
              : Border.all(color: const Color(0xFF2a2a2a)),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 13,
            fontWeight: FontWeight.w500,
            color: isSelected ? const Color(0xFF0a0a0a) : const Color(0xFFc5c5c5),
          ),
        ),
      ),
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(
            Icons.inbox_outlined,
            size: 64,
            color: Color(0xFF555555),
          ),
          const SizedBox(height: 16),
          const Text(
            'Няма поръчки',
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w600,
              color: Color(0xFF888888),
            ),
          ),
          const SizedBox(height: 8),
          Text(
            _filter == 'all'
                ? 'Все още нямате поръчки'
                : 'Няма ${_filter == 'active' ? 'активни' : _filter == 'completed' ? 'завършени' : 'отказани'} поръчки',
            style: const TextStyle(
              fontSize: 14,
              color: Color(0xFF666666),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildOrderCard(Order order) {
    final statusColor = _getOrderStatusColor(order.status);
    final statusLabel = _getOrderStatusLabel(order.status);

    return GestureDetector(
      onTap: () {
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (_) => ActiveOrderScreen(order: order),
          ),
        ).then((_) => _loadOrders());
      },
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
        decoration: BoxDecoration(
          color: const Color(0xFF111111),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: const Color(0xFF1a1a1a)),
        ),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: statusColor.withOpacity(0.15),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(
                      statusLabel,
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: statusColor,
                      ),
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
              const SizedBox(height: 12),
              Row(
                children: [
                  const Icon(
                    Icons.location_on_outlined,
                    color: Color(0xFF06d001),
                    size: 18,
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      order.pickupAddress,
                      style: const TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w500,
                        color: Color(0xFFf5f5f5),
                      ),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  const Icon(
                    Icons.phone_outlined,
                    color: Color(0xFF888888),
                    size: 16,
                  ),
                  const SizedBox(width: 8),
                  Text(
                    order.clientPhone,
                    style: const TextStyle(
                      fontSize: 13,
                      color: Color(0xFFc5c5c5),
                    ),
                  ),
                  const Spacer(),
                  Text(
                    _formatDate(order.createdAt),
                    style: const TextStyle(
                      fontSize: 12,
                      color: Color(0xFF666666),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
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

  String _formatDate(DateTime dt) {
    return '${dt.day.toString().padLeft(2, '0')}.${dt.month.toString().padLeft(2, '0')} ${dt.hour.toString().padLeft(2, '0')}:${dt.minute.toString().padLeft(2, '0')}';
  }
}
