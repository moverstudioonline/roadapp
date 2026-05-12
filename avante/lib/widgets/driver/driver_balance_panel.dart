import 'package:flutter/material.dart';
import '../../models/driver_vehicle.dart';
import '../../theme/driver_ui.dart';
import 'driver_section.dart';

class DriverBalancePanel extends StatelessWidget {
  final int monthlyCompletedOrders;
  final int totalCompletedOrders;
  final String monthLabel;
  final bool showHistory;
  final List<DriverEarningEntry> history;
  final VoidCallback onToggleHistory;

  const DriverBalancePanel({
    super.key,
    required this.monthlyCompletedOrders,
    required this.totalCompletedOrders,
    required this.monthLabel,
    required this.showHistory,
    required this.history,
    required this.onToggleHistory,
  });

  @override
  Widget build(BuildContext context) {
    return DriverSection(
      label: 'СМЕТКА',
      title: 'Изпълнени поръчки',
      subtitle: monthLabel.isEmpty ? null : 'Изпълнени за $monthLabel',
      trailing: TextButton(
        onPressed: onToggleHistory,
        child: Text(showHistory ? 'Скрий' : 'История'),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            '$monthlyCompletedOrders',
            style: const TextStyle(
              fontSize: 32,
              fontWeight: FontWeight.w600,
              color: DriverUi.accentSoft,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'Общо изпълнени: $totalCompletedOrders',
            style: DriverUi.bodyMuted(),
          ),
          if (showHistory) ...[
            const SizedBox(height: 20),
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
            if (history.isEmpty)
              Text(
                'Няма завършени поръчки',
                style: DriverUi.bodyMuted(),
              )
            else
              ...history.map(_buildHistoryTile),
          ],
        ],
      ),
    );
  }

  Widget _buildHistoryTile(DriverEarningEntry entry) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: DriverUi.surface,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: DriverUi.border),
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  entry.pickupAddress,
                  style: const TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w500,
                    color: Colors.white,
                  ),
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                ),
                if (entry.completedAt != null) ...[
                  const SizedBox(height: 4),
                  Text(
                    _formatDate(entry.completedAt!),
                    style: DriverUi.bodyMuted(),
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(width: 12),
          Text(
            '${entry.amount.toStringAsFixed(0)} лв.',
            style: const TextStyle(
              fontSize: 15,
              fontWeight: FontWeight.w600,
              color: DriverUi.accent,
            ),
          ),
        ],
      ),
    );
  }

  String _formatDate(DateTime date) {
    return '${date.day.toString().padLeft(2, '0')}.${date.month.toString().padLeft(2, '0')} '
        '${date.hour.toString().padLeft(2, '0')}:${date.minute.toString().padLeft(2, '0')}';
  }
}
