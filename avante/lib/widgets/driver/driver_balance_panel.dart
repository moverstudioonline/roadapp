import 'package:flutter/material.dart';
import '../../theme/driver_ui.dart';
import 'driver_section.dart';

class DriverBalancePanel extends StatelessWidget {
  final int monthlyCompletedOrders;
  final int totalCompletedOrders;
  final String monthLabel;
  final bool showHistory;
  final VoidCallback onToggleHistory;

  const DriverBalancePanel({
    super.key,
    required this.monthlyCompletedOrders,
    required this.totalCompletedOrders,
    required this.monthLabel,
    required this.showHistory,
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
        ],
      ),
    );
  }
}
