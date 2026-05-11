import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';
import 'package:image_picker/image_picker.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:intl/intl.dart';
import '../models/order.dart';
import '../models/enums.dart';
import '../services/map_tile_cache.dart';
import '../services/supabase_service.dart';

class ActiveOrderScreen extends StatefulWidget {
  final Order order;

  const ActiveOrderScreen({super.key, required this.order});

  @override
  State<ActiveOrderScreen> createState() => _ActiveOrderScreenState();
}

class _ActiveOrderScreenState extends State<ActiveOrderScreen> {
  final SupabaseService _supabase = SupabaseService();
  final ImagePicker _imagePicker = ImagePicker();
  bool _isLoading = false;
  late Order _order;
  File? _selectedPhoto;

  @override
  void initState() {
    super.initState();
    _order = widget.order;
  }

  Future<void> _updateOrderStatus(OrderStatus status) async {
    setState(() => _isLoading = true);
    try {
      await _supabase.updateOrderStatus(_order.id, status);
      setState(() {
        _order = _order.copyWith(status: status);
      });
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Грешка: ${e.toString()}'),
            backgroundColor: const Color(0xFFff3333),
          ),
        );
      }
    } finally {
      setState(() => _isLoading = false);
    }
  }

  Future<void> _completeOrder() async {
    // Take photo first
    final photo = await _imagePicker.pickImage(
      source: ImageSource.camera,
      maxWidth: 1920,
      maxHeight: 1080,
      imageQuality: 85,
    );

    if (photo == null) {
      // User cancelled - still allow completion without photo
      final confirm = await showDialog<bool>(
        context: context,
        builder: (context) => AlertDialog(
          backgroundColor: const Color(0xFF1a1a1a),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          title: const Text(
            'Без снимка',
            style: TextStyle(color: Color(0xFFf5f5f5)),
          ),
          content: const Text(
            'Сигурни ли сте, че искате да завършите без снимка?',
            style: TextStyle(color: Color(0xFFc5c5c5)),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context, false),
              child: const Text('Не'),
            ),
            ElevatedButton(
              onPressed: () => Navigator.pop(context, true),
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF06d001),
                foregroundColor: const Color(0xFF0a0a0a),
              ),
              child: const Text('Да'),
            ),
          ],
        ),
      );

      if (confirm != true) return;
    }

    setState(() => _isLoading = true);

    try {
      String? photoUrl;
      if (photo != null) {
        final fileName = 'order_${_order.id}_${DateTime.now().millisecondsSinceEpoch}.jpg';
        final bytes = await photo.readAsBytes();
        try {
          photoUrl = await _supabase.uploadPhoto(fileName, bytes);
        } catch (_) {
          if (!mounted) return;
          final continueWithoutPhoto = await showDialog<bool>(
            context: context,
            builder: (context) => AlertDialog(
              backgroundColor: const Color(0xFF1a1a1a),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
              title: const Text(
                'Снимката не се качи',
                style: TextStyle(color: Color(0xFFf5f5f5)),
              ),
              content: const Text(
                'Качването не успя. Да завършим поръчката без снимка?',
                style: TextStyle(color: Color(0xFFc5c5c5)),
              ),
              actions: [
                TextButton(
                  onPressed: () => Navigator.pop(context, false),
                  child: const Text('Не'),
                ),
                ElevatedButton(
                  onPressed: () => Navigator.pop(context, true),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF06d001),
                    foregroundColor: const Color(0xFF0a0a0a),
                  ),
                  child: const Text('Да'),
                ),
              ],
            ),
          );
          if (continueWithoutPhoto != true) {
            return;
          }
        }
      }

      await _supabase.completeOrder(_order.id, photoUrl ?? '');
      setState(() {
        _order = _order.copyWith(
          status: OrderStatus.completed,
          photoUrl: photoUrl,
          completedAt: DateTime.now(),
        );
      });

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Поръчката е завършена успешно'),
            backgroundColor: Color(0xFF06d001),
          ),
        );
        Future.delayed(const Duration(seconds: 2), () {
          if (mounted) Navigator.pop(context);
        });
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Грешка: ${e.toString()}'),
            backgroundColor: const Color(0xFFff3333),
          ),
        );
      }
    } finally {
      setState(() => _isLoading = false);
    }
  }

  Future<void> _cancelOrder() async {
    final reasonController = TextEditingController();

    final result = await showDialog<String>(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: const Color(0xFF1a1a1a),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: const Text(
          'Отказ на поръчка',
          style: TextStyle(color: Color(0xFFf5f5f5)),
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text(
              'Моля, посочете причина за отказа:',
              style: TextStyle(color: Color(0xFFc5c5c5)),
            ),
            const SizedBox(height: 16),
            TextField(
              controller: reasonController,
              style: const TextStyle(color: Color(0xFFf5f5f5)),
              decoration: InputDecoration(
                hintText: 'Причина...',
                hintStyle: const TextStyle(color: Color(0xFF666666)),
                filled: true,
                fillColor: const Color(0xFF111111),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(12),
                  borderSide: BorderSide.none,
                ),
              ),
              maxLines: 3,
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Отмени'),
          ),
          ElevatedButton(
            onPressed: () => Navigator.pop(context, reasonController.text),
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFFff3333),
              foregroundColor: Colors.white,
            ),
            child: const Text('Откажи поръчка'),
          ),
        ],
      ),
    );

    if (result != null) {
      setState(() => _isLoading = true);
      try {
        await _supabase.cancelOrder(_order.id, result.isEmpty ? 'Не е посочена причина' : result);
        setState(() {
          _order = _order.copyWith(status: OrderStatus.cancelled);
        });
        if (mounted) Navigator.pop(context);
      } catch (e) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Грешка: ${e.toString()}'),
              backgroundColor: const Color(0xFFff3333),
            ),
          );
        }
      } finally {
        setState(() => _isLoading = false);
      }
    }
  }

  Future<void> _navigateToLocation() async {
    final lat = _order.pickupLat;
    final lng = _order.pickupLng;

    // Try Google Maps first, then Waze
    final googleMapsUrl = Uri.parse('googlemaps://?daddr=$lat,$lng');
    final googleMapsWebUrl = Uri.parse('https://www.google.com/maps/dir/?api=1&destination=$lat,$lng');
    final wazeUrl = Uri.parse('https://waze.com/ul?ll=$lat,$lng&navigate=yes');

    if (await canLaunchUrl(googleMapsUrl)) {
      await launchUrl(googleMapsUrl);
    } else if (await canLaunchUrl(googleMapsWebUrl)) {
      await launchUrl(googleMapsWebUrl, mode: LaunchMode.externalApplication);
    } else if (await canLaunchUrl(wazeUrl)) {
      await launchUrl(wazeUrl, mode: LaunchMode.externalApplication);
    } else {
      // Fallback to generic map URL
      final fallbackUrl = Uri.parse('geo:$lat,$lng?q=$lat,$lng');
      await launchUrl(fallbackUrl);
    }
  }

  Future<void> _callClient() async {
    final phoneUrl = Uri.parse('tel:${_order.clientPhone}');
    if (await canLaunchUrl(phoneUrl)) {
      await launchUrl(phoneUrl);
    }
  }

  @override
  Widget build(BuildContext context) {
    final statusColor = _getOrderStatusColor(_order.status);
    final statusLabel = _getOrderStatusLabel(_order.status);

    return Scaffold(
      backgroundColor: const Color(0xFF0a0a0a),
      appBar: AppBar(
        backgroundColor: const Color(0xFF0a0a0a),
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Color(0xFFf5f5f5)),
          onPressed: () => Navigator.pop(context),
        ),
        title: Text(
          'Поръчка #${_order.id.substring(_order.id.length - 4)}',
          style: const TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w600,
            color: Color(0xFFf5f5f5),
          ),
        ),
        actions: [
          Container(
            margin: const EdgeInsets.only(right: 16),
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
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
      body: _isLoading
          ? const Center(
              child: CircularProgressIndicator(color: Color(0xFF06d001)),
            )
          : SingleChildScrollView(
              child: Center(
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 1200),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Mini Map
                      _buildMiniMap(),

                      // Order Details
                      Padding(
                        padding: const EdgeInsets.all(20),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            // Address
                            _buildSectionTitle('Адрес'),
                            const SizedBox(height: 8),
                            _buildInfoCard(
                              icon: Icons.location_on_outlined,
                              title: _order.pickupAddress,
                              subtitle: '${_order.pickupLat.toStringAsFixed(4)}, ${_order.pickupLng.toStringAsFixed(4)}',
                            ),
                            const SizedBox(height: 20),

                            // Client Phone
                            _buildSectionTitle('Клиент'),
                            const SizedBox(height: 8),
                            GestureDetector(
                              onTap: _callClient,
                              child: _buildInfoCard(
                                icon: Icons.phone_outlined,
                                title: _order.clientPhone,
                                subtitle: 'Натиснете за обаждане',
                                iconColor: const Color(0xFF06d001),
                                trailing: Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                                  decoration: BoxDecoration(
                                    color: const Color(0xFF06d001),
                                    borderRadius: BorderRadius.circular(10),
                                  ),
                                  child: const Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      Icon(Icons.call, color: Color(0xFF0a0a0a), size: 18),
                                      SizedBox(width: 6),
                                      Text(
                                        'Обади се',
                                        style: TextStyle(
                                          color: Color(0xFF0a0a0a),
                                          fontWeight: FontWeight.w600,
                                          fontSize: 14,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                            ),
                            const SizedBox(height: 20),

                            // Vehicle info
                            if (_order.vehicleWeightKg != null) ...[
                              _buildSectionTitle('Превозно средство'),
                              const SizedBox(height: 8),
                              _buildInfoCard(
                                icon: Icons.local_shipping_outlined,
                                title: '${_order.vehicleWeightKg} kg',
                                subtitle: 'Тегло',
                              ),
                              const SizedBox(height: 20),
                            ],

                            // Notes
                            if (_order.notes != null && _order.notes!.isNotEmpty) ...[
                              _buildSectionTitle('Бележки'),
                              const SizedBox(height: 8),
                              _buildInfoCard(
                                icon: Icons.notes_outlined,
                                title: _order.notes!,
                                subtitle: '',
                              ),
                              const SizedBox(height: 20),
                            ],

                            // Photo if exists
                            if (_order.photoUrl != null && _order.photoUrl!.isNotEmpty) ...[
                              _buildSectionTitle('Снимка'),
                              const SizedBox(height: 8),
                              ClipRRect(
                                borderRadius: BorderRadius.circular(16),
                                child: Image.network(
                                  _order.photoUrl!,
                                  height: 200,
                                  width: double.infinity,
                                  fit: BoxFit.cover,
                                  errorBuilder: (_, __, ___) => Container(
                                    height: 200,
                                    color: const Color(0xFF1a1a1a),
                                    child: const Center(
                                      child: Icon(Icons.broken_image, color: Color(0xFF555555)),
                                    ),
                                  ),
                                ),
                              ),
                              const SizedBox(height: 20),
                            ],

                            // Action buttons based on status
                            _buildActionButtons(),

                            const SizedBox(height: 32),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
    );
  }

  Widget _buildMiniMap() {
    return Container(
      height: 240,
      margin: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: const Color(0xFF2a2a2a)),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.3),
            blurRadius: 10,
          ),
        ],
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(20),
        child: FlutterMap(
          options: MapOptions(
            initialCenter: LatLng(_order.pickupLat, _order.pickupLng),
            initialZoom: 15,
          ),
          children: [
            TileLayer(
              urlTemplate: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
              subdomains: const ['a', 'b', 'c', 'd'],
              tileProvider: CachedNetworkTileProvider(
                userAgentPackageName: 'com.avante.via_rector',
              ),
            ),
            MarkerLayer(
              markers: [
                Marker(
                  width: 50,
                  height: 50,
                  point: LatLng(_order.pickupLat, _order.pickupLng),
                  child: Container(
                    decoration: BoxDecoration(
                      color: const Color(0xFF06d001).withOpacity(0.2),
                      shape: BoxShape.circle,
                    ),
                    child: const Center(
                      child: Icon(
                        Icons.location_on,
                        color: Color(0xFF06d001),
                        size: 32,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSectionTitle(String title) {
    return Text(
      title,
      style: const TextStyle(
        fontSize: 12,
        fontWeight: FontWeight.w500,
        color: Color(0xFF888888),
        letterSpacing: 0.5,
      ),
    );
  }

  Widget _buildInfoCard({
    required IconData icon,
    required String title,
    required String subtitle,
    Color iconColor = const Color(0xFF06d001),
    Widget? trailing,
  }) {
    return Container(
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
              color: iconColor.withOpacity(0.1),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(icon, color: iconColor, size: 22),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w500,
                    color: Color(0xFFf5f5f5),
                  ),
                ),
                if (subtitle.isNotEmpty)
                  Text(
                    subtitle,
                    style: const TextStyle(
                      fontSize: 13,
                      color: Color(0xFF888888),
                    ),
                  ),
              ],
            ),
          ),
          if (trailing != null) trailing,
        ],
      ),
    );
  }

  Widget _buildActionButtons() {
    switch (_order.status) {
      case OrderStatus.assigned:
        return Column(
          children: [
            SizedBox(
              width: double.infinity,
              height: 56,
              child: ElevatedButton.icon(
                onPressed: () => _updateOrderStatus(OrderStatus.inProgress),
                icon: const Icon(Icons.local_shipping),
                label: const Text(
                  'В движение',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600),
                ),
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF06d001),
                  foregroundColor: const Color(0xFF0a0a0a),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  elevation: 0,
                ),
              ),
            ),
            const SizedBox(height: 12),
            SizedBox(
              width: double.infinity,
              height: 56,
              child: OutlinedButton.icon(
                onPressed: _cancelOrder,
                icon: const Icon(Icons.cancel_outlined, color: Color(0xFFff3333)),
                label: const Text(
                  'Откажи',
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                    color: Color(0xFFff3333),
                  ),
                ),
                style: OutlinedButton.styleFrom(
                  side: const BorderSide(color: Color(0xFFff3333)),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                ),
              ),
            ),
            const SizedBox(height: 12),
            SizedBox(
              width: double.infinity,
              height: 56,
              child: ElevatedButton.icon(
                onPressed: _navigateToLocation,
                icon: const Icon(Icons.navigation_outlined),
                label: const Text(
                  'Навигирай',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
                ),
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF0066ff),
                  foregroundColor: Colors.white,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  elevation: 0,
                ),
              ),
            ),
          ],
        );

      case OrderStatus.inProgress:
      case OrderStatus.onRoute:
        return Column(
          children: [
            SizedBox(
              width: double.infinity,
              height: 56,
              child: ElevatedButton.icon(
                onPressed: () => _updateOrderStatus(OrderStatus.arrived),
                icon: const Icon(Icons.place),
                label: const Text(
                  'Пристигнах',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600),
                ),
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFFf7a000),
                  foregroundColor: const Color(0xFF0a0a0a),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  elevation: 0,
                ),
              ),
            ),
            const SizedBox(height: 12),
            SizedBox(
              width: double.infinity,
              height: 56,
              child: ElevatedButton.icon(
                onPressed: _navigateToLocation,
                icon: const Icon(Icons.navigation_outlined),
                label: const Text(
                  'Навигирай',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
                ),
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF0066ff),
                  foregroundColor: Colors.white,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  elevation: 0,
                ),
              ),
            ),
          ],
        );

      case OrderStatus.arrived:
        return Column(
          children: [
            SizedBox(
              width: double.infinity,
              height: 56,
              child: ElevatedButton.icon(
                onPressed: _completeOrder,
                icon: const Icon(Icons.check_circle),
                label: const Text(
                  'Завърши',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600),
                ),
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF06d001),
                  foregroundColor: const Color(0xFF0a0a0a),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  elevation: 0,
                ),
              ),
            ),
            const SizedBox(height: 12),
            SizedBox(
              width: double.infinity,
              height: 56,
              child: OutlinedButton.icon(
                onPressed: _cancelOrder,
                icon: const Icon(Icons.cancel_outlined, color: Color(0xFFff3333)),
                label: const Text(
                  'Откажи',
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                    color: Color(0xFFff3333),
                  ),
                ),
                style: OutlinedButton.styleFrom(
                  side: const BorderSide(color: Color(0xFFff3333)),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                ),
              ),
            ),
          ],
        );

      case OrderStatus.completed:
        return Container(
          width: double.infinity,
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: const Color(0xFF06d001).withOpacity(0.1),
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: const Color(0xFF06d001).withOpacity(0.3)),
          ),
          child: const Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.check_circle, color: Color(0xFF06d001)),
              SizedBox(width: 10),
              Text(
                'Поръчката е завършена',
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                  color: Color(0xFF06d001),
                ),
              ),
            ],
          ),
        );

      case OrderStatus.cancelled:
        return Container(
          width: double.infinity,
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: const Color(0xFFff3333).withOpacity(0.1),
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: const Color(0xFFff3333).withOpacity(0.3)),
          ),
          child: const Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.cancel, color: Color(0xFFff3333)),
              SizedBox(width: 10),
              Text(
                'Поръчката е отказана',
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                  color: Color(0xFFff3333),
                ),
              ),
            ],
          ),
        );
    }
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
}
