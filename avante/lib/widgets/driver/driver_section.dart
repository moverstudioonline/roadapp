import 'package:flutter/material.dart';
import '../../theme/driver_ui.dart';

class DriverSection extends StatelessWidget {
  final String label;
  final String title;
  final String? subtitle;
  final Widget child;
  final Widget? trailing;

  const DriverSection({
    super.key,
    required this.label,
    required this.title,
    this.subtitle,
    required this.child,
    this.trailing,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: DriverUi.sectionDecoration(),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(label, style: DriverUi.sectionLabel()),
                    const SizedBox(height: 4),
                    Text(title, style: DriverUi.sectionTitle()),
                    if (subtitle != null) ...[
                      const SizedBox(height: 8),
                      Text(subtitle!, style: DriverUi.bodyMuted()),
                    ],
                  ],
                ),
              ),
              if (trailing != null) trailing!,
            ],
          ),
          const SizedBox(height: 16),
          child,
        ],
      ),
    );
  }
}
