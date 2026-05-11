import 'package:flutter/material.dart';
import '../../theme/driver_ui.dart';

class DriverScreenHeader extends StatelessWidget {
  final String driverName;

  const DriverScreenHeader({super.key, required this.driverName});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('ШОФЬОР', style: DriverUi.sectionLabel()),
        const SizedBox(height: 4),
        Text(
          driverName,
          style: const TextStyle(
            fontSize: 28,
            fontWeight: FontWeight.w600,
            color: Colors.white,
          ),
        ),
        const SizedBox(height: 8),
        Text(
          'Мобилен изглед за бързи действия по активната поръчка.',
          style: DriverUi.bodyMuted(),
        ),
      ],
    );
  }
}
