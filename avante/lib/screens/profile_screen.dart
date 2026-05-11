import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../models/driver.dart';
import '../models/order.dart';
import '../models/enums.dart';
import '../services/auth_service.dart';
import '../services/supabase_service.dart';
import 'login_screen.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  final AuthService _authService = AuthService();
  final SupabaseService _supabase = SupabaseService();

  Driver? _driver;
  int _todayCount = 0;
  int _monthCount = 0;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    setState(() => _isLoading = true);

    final cachedDriver = await _supabase.readCachedDriver();
    if (cachedDriver != null && mounted) {
      setState(() {
        _driver = cachedDriver;
        _isLoading = false;
      });
    }

    try {
      final userId = _authService.userId;
      if (userId == null) {
        throw Exception('Missing authenticated driver session');
      }

      _driver = await _supabase.getDriverProfile(userId);
      _driver ??= await _supabase.readCachedDriver();
      final driverId = _driver?.id;
      if (driverId == null) {
        if (!mounted) return;
        setState(() => _isLoading = false);
        return;
      }

      var todayCount = 0;
      var monthCount = 0;

      try {
        final todayStart = DateTime(
          DateTime.now().year,
          DateTime.now().month,
          DateTime.now().day,
        );
        final todayOrders = await _supabase.getCompletedOrders(
          driverId,
          todayStart,
        );

        final monthStart = DateTime(
          DateTime.now().year,
          DateTime.now().month,
          1,
        );
        final monthOrders = await _supabase.getCompletedOrders(
          driverId,
          monthStart,
        );

        todayCount = todayOrders.length;
        monthCount = monthOrders.length;
      } catch (_) {
        todayCount = 0;
        monthCount = 0;
      }

      if (!mounted) return;

      setState(() {
        _todayCount = todayCount;
        _monthCount = monthCount;
        _isLoading = false;
      });
    } catch (_) {
      _driver ??= await _supabase.readCachedDriver();
      if (!mounted) return;

      setState(() {
        _isLoading = false;
      });
    }
  }

  Future<void> _logout() async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: const Color(0xFF1a1a1a),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: const Text(
          'Изход',
          style: TextStyle(color: Color(0xFFf5f5f5)),
        ),
        content: const Text(
          'Сигурни ли сте, че искате да излезте?',
          style: TextStyle(color: Color(0xFFc5c5c5)),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Отмени'),
          ),
          ElevatedButton(
            onPressed: () => Navigator.pop(context, true),
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFFff3333),
              foregroundColor: Colors.white,
            ),
            child: const Text('Изход'),
          ),
        ],
      ),
    );

    if (confirm == true) {
      await _authService.logout();
      if (mounted) {
        Navigator.of(context).pushAndRemoveUntil(
          MaterialPageRoute(builder: (_) => LoginScreen(
            onLoginSuccess: () {},
          )),
          (route) => false,
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0a0a0a),
      appBar: AppBar(
        backgroundColor: const Color(0xFF0a0a0a),
        elevation: 0,
        title: const Text(
          'Профил',
          style: TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.w600,
            color: Color(0xFFf5f5f5),
          ),
        ),
      ),
      body: _isLoading
          ? const Center(
              child: CircularProgressIndicator(color: Color(0xFF06d001)),
            )
          : _driver == null
              ? _buildErrorState()
              : RefreshIndicator(
                  onRefresh: _loadData,
                  color: const Color(0xFF06d001),
                  backgroundColor: const Color(0xFF1a1a1a),
                  child: SingleChildScrollView(
                    physics: const AlwaysScrollableScrollPhysics(),
                    child: Center(
                      child: ConstrainedBox(
                        constraints: const BoxConstraints(maxWidth: 900),
                        child: Padding(
                          padding: const EdgeInsets.all(20),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              // Profile Header
                              _buildProfileHeader(),
                              const SizedBox(height: 24),

                              // Stats
                              _buildStatsRow(),
                              const SizedBox(height: 32),

                              // Settings
                              _buildSettingsSection(),
                              const SizedBox(height: 32),

                              // Logout Button
                              SizedBox(
                                width: double.infinity,
                                height: 56,
                                child: ElevatedButton.icon(
                                  onPressed: _logout,
                                  icon: const Icon(Icons.logout),
                                  label: const Text(
                                    'Изход',
                                    style: TextStyle(
                                      fontSize: 16,
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: const Color(0xFFff3333),
                                    foregroundColor: Colors.white,
                                    shape: RoundedRectangleBorder(
                                      borderRadius: BorderRadius.circular(14),
                                    ),
                                    elevation: 0,
                                  ),
                                ),
                              ),
                              const SizedBox(height: 32),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
    );
  }

  Widget _buildProfileHeader() {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: const Color(0xFF111111),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: const Color(0xFF1a1a1a)),
      ),
      child: Row(
        children: [
          // Avatar
          Container(
            width: 72,
            height: 72,
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [Color(0xFF06d001), Color(0xFF04a800)],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Center(
              child: Text(
                _driver!.fullName.isNotEmpty
                    ? _driver!.fullName[0].toUpperCase()
                    : '?',
                style: const TextStyle(
                  fontSize: 28,
                  fontWeight: FontWeight.w700,
                  color: Color(0xFF0a0a0a),
                ),
              ),
            ),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  _driver!.fullName,
                  style: const TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.w600,
                    color: Color(0xFFf5f5f5),
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  _driver!.phoneNumber,
                  style: const TextStyle(
                    fontSize: 14,
                    color: Color(0xFF888888),
                  ),
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: const Color(0xFF06d001).withOpacity(0.15),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(
                            Icons.star,
                            color: Color(0xFFf7a000),
                            size: 14,
                          ),
                          const SizedBox(width: 4),
                          Text(
                            _driver!.rating.toStringAsFixed(1),
                            style: const TextStyle(
                              fontSize: 13,
                              fontWeight: FontWeight.w600,
                              color: Color(0xFF06d001),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: const Color(0xFF0066ff).withOpacity(0.15),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(
                            Icons.local_shipping_outlined,
                            color: Color(0xFF0066ff),
                            size: 14,
                          ),
                          const SizedBox(width: 4),
                          Text(
                            'Влекач',
                            style: TextStyle(
                              fontSize: 13,
                              fontWeight: FontWeight.w500,
                              color: const Color(0xFF0066ff).withOpacity(0.9),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatsRow() {
    return Row(
      children: [
        Expanded(
          child: _buildStatCard(
            icon: Icons.today,
            label: 'Днес',
            value: '$_todayCount',
            color: const Color(0xFF06d001),
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: _buildStatCard(
            icon: Icons.calendar_month,
            label: 'Този месец',
            value: '$_monthCount',
            color: const Color(0xFF0066ff),
          ),
        ),
      ],
    );
  }

  Widget _buildStatCard({
    required IconData icon,
    required String label,
    required String value,
    required Color color,
  }) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFF111111),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: const Color(0xFF1a1a1a)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              color: color.withOpacity(0.1),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(icon, color: color, size: 20),
          ),
          const SizedBox(height: 12),
          Text(
            value,
            style: const TextStyle(
              fontSize: 28,
              fontWeight: FontWeight.w700,
              color: Color(0xFFf5f5f5),
            ),
          ),
          const SizedBox(height: 4),
          Text(
            label,
            style: const TextStyle(
              fontSize: 13,
              color: Color(0xFF888888),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSettingsSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'НАСТРОЙКИ',
          style: TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w500,
            color: Color(0xFF888888),
            letterSpacing: 1,
          ),
        ),
        const SizedBox(height: 12),
        Container(
          decoration: BoxDecoration(
            color: const Color(0xFF111111),
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: const Color(0xFF1a1a1a)),
          ),
          child: Column(
            children: [
              _buildSettingsTile(
                icon: Icons.person_outline,
                title: 'Лична информация',
                onTap: () {},
              ),
              const Divider(color: Color(0xFF1a1a1a), height: 1, indent: 56),
              _buildSettingsTile(
                icon: Icons.local_shipping_outlined,
                title: 'Превозно средство',
                onTap: () {},
              ),
              const Divider(color: Color(0xFF1a1a1a), height: 1, indent: 56),
              _buildSettingsTile(
                icon: Icons.notifications_outlined,
                title: 'Известия',
                onTap: () {},
              ),
              const Divider(color: Color(0xFF1a1a1a), height: 1, indent: 56),
              _buildSettingsTile(
                icon: Icons.language,
                title: 'Език',
                trailing: const Text(
                  'Български',
                  style: TextStyle(color: Color(0xFF888888)),
                ),
                onTap: () {},
              ),
              const Divider(color: Color(0xFF1a1a1a), height: 1, indent: 56),
              _buildSettingsTile(
                icon: Icons.help_outline,
                title: 'Помощ',
                onTap: () {},
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildSettingsTile({
    required IconData icon,
    required String title,
    Widget? trailing,
    required VoidCallback onTap,
  }) {
    return ListTile(
      onTap: onTap,
      leading: Container(
        width: 36,
        height: 36,
        decoration: BoxDecoration(
          color: const Color(0xFF1a1a1a),
          borderRadius: BorderRadius.circular(10),
        ),
        child: Icon(icon, color: const Color(0xFFc5c5c5), size: 20),
      ),
      title: Text(
        title,
        style: const TextStyle(
          fontSize: 15,
          fontWeight: FontWeight.w500,
          color: Color(0xFFf5f5f5),
        ),
      ),
      trailing: trailing ??
          const Icon(Icons.chevron_right, color: Color(0xFF666666)),
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
    );
  }

  Widget _buildErrorState() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(Icons.error_outline, size: 64, color: Color(0xFF555555)),
          const SizedBox(height: 16),
          const Text(
            'Грешка при зареждане',
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w600,
              color: Color(0xFF888888),
            ),
          ),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: _loadData,
            child: const Text('Опитай отново'),
          ),
        ],
      ),
    );
  }
}
