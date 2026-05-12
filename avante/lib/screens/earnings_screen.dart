import 'package:flutter/material.dart';
import '../models/driver_vehicle.dart';
import '../models/order.dart';
import '../services/auth_service.dart';
import '../services/supabase_service.dart';
import '../theme/driver_ui.dart';
import '../widgets/driver/driver_balance_panel.dart';

class EarningsScreen extends StatefulWidget {
  const EarningsScreen({super.key});

  @override
  State<EarningsScreen> createState() => _EarningsScreenState();
}

class _EarningsScreenState extends State<EarningsScreen> {
  final AuthService _authService = AuthService();
  final SupabaseService _supabase = SupabaseService();
  List<Order> _completedOrders = [];
  DriverEarningsStats? _earningsStats;
  bool _isLoading = true;
  bool _showHistory = true;
  double _todayTotal = 0;
  double _weekTotal = 0;
  double _monthTotal = 0;

  @override
  void initState() {
    super.initState();
    _loadEarnings();
  }

  Future<void> _loadEarnings() async {
    setState(() => _isLoading = true);

    try {
      final userId = _authService.userId;
      if (userId == null) {
        throw Exception('Missing authenticated driver session');
      }

      final driver = await _supabase.getDriverProfile(userId);
      final driverId = driver?.id;
      if (driverId == null) {
        throw Exception('Driver profile not found');
      }

      // Get completed orders for different periods
      final now = DateTime.now();
      
      // Today
      final todayStart = DateTime(now.year, now.month, now.day);
      final todayOrders = await _supabase.getCompletedOrders(
        driverId,
        todayStart,
      );

      // This week
      final weekStart = now.subtract(Duration(days: now.weekday - 1));
      final weekStartMidnight = DateTime(weekStart.year, weekStart.month, weekStart.day);
      final weekOrders = await _supabase.getCompletedOrders(
        driverId,
        weekStartMidnight,
      );

      // This month
      final monthStart = DateTime(now.year, now.month, 1);
      final monthOrders = await _supabase.getCompletedOrders(
        driverId,
        monthStart,
      );
      final stats = await _supabase.getEarningsStats();

      setState(() {
        _completedOrders = monthOrders;
        _earningsStats = stats;
        _todayTotal = todayOrders.length * 85.0; // Mock: 85 lv per order
        _weekTotal = weekOrders.length * 85.0;
        _monthTotal = monthOrders.length * 85.0;
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: DriverUi.background,
      appBar: AppBar(
        backgroundColor: DriverUi.background,
        elevation: 0,
        title: const Text(
          'Приходи',
          style: TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.w600,
            color: Colors.white,
          ),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh, color: Color(0xFF888888)),
            onPressed: _loadEarnings,
          ),
        ],
      ),
      body: _isLoading
          ? const Center(
              child: CircularProgressIndicator(color: DriverUi.accent),
            )
          : RefreshIndicator(
              onRefresh: _loadEarnings,
              color: DriverUi.accent,
              backgroundColor: DriverUi.surface,
              child: SingleChildScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                child: Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      DriverBalancePanel(
                        monthlyCompletedOrders:
                            _earningsStats?.monthlyCompletedOrders ?? _completedOrders.length,
                        totalCompletedOrders:
                            _earningsStats?.totalCompletedOrders ?? _completedOrders.length,
                        monthLabel: _earningsStats?.monthLabel ?? '',
                        showHistory: _showHistory,
                        history: _earningsStats?.history ?? const [],
                        onToggleHistory: () {
                          setState(() => _showHistory = !_showHistory);
                        },
                      ),
                      const SizedBox(height: 24),
                      Row(
                        children: [
                          Expanded(
                            child: _buildEarningsCard(
                              label: 'Днес',
                              amount: _todayTotal,
                              icon: Icons.today,
                              color: const Color(0xFF06d001),
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: _buildEarningsCard(
                              label: 'Тази седмица',
                              amount: _weekTotal,
                              icon: Icons.calendar_view_week,
                              color: const Color(0xFF0066ff),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      _buildEarningsCard(
                        label: 'Този месец',
                        amount: _monthTotal,
                        icon: Icons.calendar_month,
                        color: const Color(0xFFf7a000),
                        isWide: true,
                      ),
                      const SizedBox(height: 32),
                      if (_showHistory) ...[
                        const Text(
                          'ЗАВЪРШЕНИ ПОРЪЧКИ',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w500,
                            color: DriverUi.muted,
                            letterSpacing: 1,
                          ),
                        ),
                        const SizedBox(height: 12),
                        if (_completedOrders.isEmpty)
                          Container(
                            padding: const EdgeInsets.all(32),
                            decoration: BoxDecoration(
                              color: DriverUi.surface,
                              borderRadius: BorderRadius.circular(16),
                              border: Border.all(color: DriverUi.border),
                            ),
                            child: const Center(
                              child: Text(
                                'Няма завършени поръчки',
                                style: TextStyle(
                                  color: DriverUi.muted,
                                  fontSize: 15,
                                ),
                              ),
                            ),
                          )
                        else
                          ..._completedOrders.map((order) => _buildOrderTile(order)),
                      ],
                    ],
                  ),
                ),
              ),
            ),
    );
  }

  Widget _buildEarningsCard({
    required String label,
    required double amount,
    required IconData icon,
    required Color color,
    bool isWide = false,
  }) {
    return Container(
      width: isWide ? double.infinity : null,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFF111111),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: const Color(0xFF1a1a1a)),
        gradient: LinearGradient(
          colors: [
            color.withOpacity(0.1),
            const Color(0xFF111111),
          ],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 36,
                height: 36,
                decoration: BoxDecoration(
                  color: color.withOpacity(0.15),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Icon(icon, color: color, size: 18),
              ),
              const SizedBox(width: 10),
              Text(
                label,
                style: const TextStyle(
                  fontSize: 13,
                  color: Color(0xFF888888),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Text(
            '${amount.toStringAsFixed(0)} лв.',
            style: TextStyle(
              fontSize: 28,
              fontWeight: FontWeight.w700,
              color: color,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildOrderTile(Order order) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFF111111),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: const Color(0xFF1a1a1a)),
      ),
      child: Row(
        children: [
          Container(
            width: 44,
            height: 44,
            decoration: BoxDecoration(
              color: const Color(0xFF06d001).withOpacity(0.1),
              borderRadius: BorderRadius.circular(12),
            ),
            child: const Icon(
              Icons.check_circle,
              color: Color(0xFF06d001),
              size: 22,
            ),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  order.pickupAddress,
                  style: const TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w500,
                    color: Color(0xFFf5f5f5),
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                const SizedBox(height: 4),
                Text(
                  order.completedAt != null
                      ? _formatDate(order.completedAt!)
                      : '',
                  style: const TextStyle(
                    fontSize: 12,
                    color: Color(0xFF888888),
                  ),
                ),
              ],
            ),
          ),
          const Text(
            '85 лв.',
            style: TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.w600,
              color: Color(0xFF06d001),
            ),
          ),
        ],
      ),
    );
  }

  String _formatDate(DateTime dt) {
    return '${dt.day.toString().padLeft(2, '0')}.${dt.month.toString().padLeft(2, '0')}.${dt.year} ${dt.hour.toString().padLeft(2, '0')}:${dt.minute.toString().padLeft(2, '0')}';
  }
}
