import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../models/enums.dart';
import '../../models/order.dart';
import '../../theme/driver_ui.dart';
import 'driver_section.dart';

class DriverActiveOrderPanel extends StatelessWidget {
  final Order? order;
  final bool actionLoading;
  final VoidCallback? onAccept;
  final VoidCallback? onReject;
  final VoidCallback? onStartRoute;
  final VoidCallback? onArrive;
  final VoidCallback? onComplete;
  final VoidCallback? onOpenDetails;

  const DriverActiveOrderPanel({
    super.key,
    required this.order,
    this.actionLoading = false,
    this.onAccept,
    this.onReject,
    this.onStartRoute,
    this.onArrive,
    this.onComplete,
    this.onOpenDetails,
  });

  @override
  Widget build(BuildContext context) {
    if (order == null) {
      return Container(
        width: double.infinity,
        padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 40),
        decoration: BoxDecoration(
          color: DriverUi.surface,
          borderRadius: DriverUi.sectionRadius,
          border: Border.all(color: DriverUi.border, style: BorderStyle.solid),
        ),
        child: Column(
          children: [
            const Text(
              'Чакаме нова поръчка',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600, color: Colors.white),
            ),
            const SizedBox(height: 8),
            Text('Останете онлайн, за да получите следващата заявка.', style: DriverUi.bodyMuted()),
            const SizedBox(height: 24),
            Container(
              width: 96,
              height: 8,
              decoration: BoxDecoration(
                color: DriverUi.accent.withOpacity(0.3),
                borderRadius: BorderRadius.circular(999),
              ),
            ),
          ],
        ),
      );
    }

    final current = order!;
    return DriverSection(
      label: 'ПОРЪЧКА',
      title: 'Активна поръчка',
      trailing: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(999),
          border: Border.all(color: _statusColor(current.status).withOpacity(0.35)),
          color: _statusColor(current.status).withOpacity(0.12),
        ),
        child: Text(
          _statusLabel(current.status),
          style: TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w600,
            color: _statusColor(current.status),
          ),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          _infoRow('Адрес', current.pickupAddress),
          const SizedBox(height: 12),
          _infoRow('Клиент', current.clientPhone),
          const SizedBox(height: 12),
          _infoRow(
            'Тегло',
            current.vehicleWeightKg == null ? '—' : '${current.vehicleWeightKg} кг',
          ),
          if (current.notes != null && current.notes!.isNotEmpty) ...[
            const SizedBox(height: 12),
            _infoRow('Бележка', current.notes!),
          ],
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(child: _quickAction('Обади се', () => _callClient(current.clientPhone))),
              const SizedBox(width: 12),
              Expanded(child: _quickAction('Google Maps', () => _openMaps(current))),
            ],
          ),
          const SizedBox(height: 12),
          _quickAction('Waze', () => _openWaze(current)),
          const SizedBox(height: 16),
          Wrap(
            spacing: 12,
            runSpacing: 12,
            children: [
              if (current.status == OrderStatus.assigned) ...[
                _actionButton('Приеми', DriverUi.accent, DriverUi.background, onAccept),
                _actionButton('Откажи', Colors.redAccent, Colors.white, onReject),
              ],
              if (current.status == OrderStatus.inProgress)
                _actionButton('В движение', DriverUi.accent, DriverUi.background, onStartRoute),
              if (current.status == OrderStatus.inProgress || current.status == OrderStatus.onRoute)
                _actionButton('Пристигнах', DriverUi.busy, DriverUi.background, onArrive),
              if (current.status != OrderStatus.completed && current.status != OrderStatus.cancelled)
                _actionButton('Завърши', const Color(0xFF10b981), Colors.white, onComplete),
            ],
          ),
          if (onOpenDetails != null) ...[
            const SizedBox(height: 12),
            OutlinedButton(
              onPressed: onOpenDetails,
              style: OutlinedButton.styleFrom(
                minimumSize: const Size.fromHeight(48),
                side: const BorderSide(color: DriverUi.border),
                shape: const RoundedRectangleBorder(borderRadius: DriverUi.controlRadius),
              ),
              child: const Text('Детайли и карта'),
            ),
          ],
        ],
      ),
    );
  }

  Widget _infoRow(String label, String value) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.black26,
        borderRadius: DriverUi.controlRadius,
        border: Border.all(color: DriverUi.border.withOpacity(0.35)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label.toUpperCase(), style: DriverUi.sectionLabel().copyWith(letterSpacing: 1.6)),
          const SizedBox(height: 4),
          Text(value, style: const TextStyle(fontSize: 16, color: Colors.white)),
        ],
      ),
    );
  }

  Widget _quickAction(String label, VoidCallback onPressed) {
    return OutlinedButton(
      onPressed: onPressed,
      style: OutlinedButton.styleFrom(
        minimumSize: const Size.fromHeight(48),
        backgroundColor: Colors.black26,
        side: const BorderSide(color: DriverUi.border),
        shape: const RoundedRectangleBorder(borderRadius: DriverUi.controlRadius),
      ),
      child: Text(label, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w600)),
    );
  }

  Widget _actionButton(String label, Color background, Color foreground, VoidCallback? onPressed) {
    return FilledButton(
      onPressed: actionLoading ? null : onPressed,
      style: FilledButton.styleFrom(
        backgroundColor: background,
        foregroundColor: foreground,
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
        shape: const RoundedRectangleBorder(borderRadius: DriverUi.controlRadius),
      ),
      child: Text(label, style: const TextStyle(fontWeight: FontWeight.w600)),
    );
  }

  Color _statusColor(OrderStatus status) {
    switch (status) {
      case OrderStatus.assigned:
        return DriverUi.accent;
      case OrderStatus.inProgress:
      case OrderStatus.onRoute:
        return const Color(0xFF0066ff);
      case OrderStatus.arrived:
        return DriverUi.busy;
      case OrderStatus.completed:
        return DriverUi.accent;
      case OrderStatus.cancelled:
        return Colors.redAccent;
    }
  }

  String _statusLabel(OrderStatus status) {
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

  bool _hasCoordinates(Order order) {
    return order.pickupLat != 0 || order.pickupLng != 0;
  }

  Future<void> _callClient(String phone) async {
    final uri = Uri(scheme: 'tel', path: phone.replaceAll(' ', ''));
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri);
    }
  }

  Future<void> _openMaps(Order order) async {
    if (!_hasCoordinates(order)) return;
    final uri = Uri.parse(
      'https://www.google.com/maps/dir/?api=1&destination=${order.pickupLat},${order.pickupLng}',
    );
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri, mode: LaunchMode.externalApplication);
    }
  }

  Future<void> _openWaze(Order order) async {
    if (!_hasCoordinates(order)) return;
    final uri = Uri.parse('https://waze.com/ul?ll=${order.pickupLat},${order.pickupLng}&navigate=yes');
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri, mode: LaunchMode.externalApplication);
    }
  }
}
