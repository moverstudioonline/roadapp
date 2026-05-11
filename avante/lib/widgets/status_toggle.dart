import 'package:flutter/material.dart';
import '../models/enums.dart';
import '../theme/driver_ui.dart';

class StatusToggle extends StatelessWidget {
  final DriverStatus currentStatus;
  final ValueChanged<DriverStatus> onStatusChanged;
  final bool disabled;

  const StatusToggle({
    super.key,
    required this.currentStatus,
    required this.onStatusChanged,
    this.disabled = false,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Container(
          padding: const EdgeInsets.all(16),
          decoration: DriverUi.sectionDecoration(
            borderColor: _tone(currentStatus).border,
          ),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('СТАТУС', style: DriverUi.sectionLabel()),
                    const SizedBox(height: 4),
                    Text(
                      _label(currentStatus),
                      style: const TextStyle(
                        fontSize: 24,
                        fontWeight: FontWeight.w600,
                        color: Colors.white,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(_hint(currentStatus), style: DriverUi.bodyMuted()),
                  ],
                ),
              ),
              Container(
                width: 10,
                height: 10,
                margin: const EdgeInsets.only(top: 4),
                decoration: BoxDecoration(
                  color: _tone(currentStatus).dot,
                  shape: BoxShape.circle,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            for (final status in DriverStatus.values) ...[
              Expanded(
                child: _StatusChip(
                  label: _label(status),
                  selected: status == currentStatus,
                  tone: _tone(status),
                  disabled: disabled,
                  onTap: () => onStatusChanged(status),
                ),
              ),
              if (status != DriverStatus.values.last) const SizedBox(width: 8),
            ],
          ],
        ),
      ],
    );
  }

  String _label(DriverStatus status) {
    switch (status) {
      case DriverStatus.online:
        return 'Онлайн';
      case DriverStatus.busy:
        return 'Зает';
      case DriverStatus.offline:
        return 'Офлайн';
    }
  }

  String _hint(DriverStatus status) {
    switch (status) {
      case DriverStatus.online:
        return 'Приемайте нови поръчки';
      case DriverStatus.busy:
        return 'В момента сте заети';
      case DriverStatus.offline:
        return 'Не приемайте поръчки';
    }
  }

  _StatusTone _tone(DriverStatus status) {
    switch (status) {
      case DriverStatus.online:
        return const _StatusTone(
          dot: DriverUi.accent,
          border: DriverUi.accent,
          selectedBackground: Color(0x4006d001),
          selectedForeground: DriverUi.accentSoft,
        );
      case DriverStatus.busy:
        return const _StatusTone(
          dot: DriverUi.busy,
          border: DriverUi.busy,
          selectedBackground: Color(0x40f7a000),
          selectedForeground: Color(0xFFFFE2A3),
        );
      case DriverStatus.offline:
        return const _StatusTone(
          dot: Color(0xFF94a3b8),
          border: Color(0xFF94a3b8),
          selectedBackground: Color(0x4094a3b8),
          selectedForeground: Color(0xFFe2e8f0),
        );
    }
  }
}

class _StatusChip extends StatelessWidget {
  final String label;
  final bool selected;
  final _StatusTone tone;
  final bool disabled;
  final VoidCallback onTap;

  const _StatusChip({
    required this.label,
    required this.selected,
    required this.tone,
    required this.disabled,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return OutlinedButton(
      onPressed: disabled ? null : onTap,
      style: OutlinedButton.styleFrom(
        minimumSize: const Size.fromHeight(48),
        backgroundColor: selected ? tone.selectedBackground : DriverUi.surface,
        foregroundColor: selected ? tone.selectedForeground : DriverUi.muted,
        side: BorderSide(color: selected ? tone.border : DriverUi.border, width: selected ? 2 : 1),
        shape: const RoundedRectangleBorder(borderRadius: DriverUi.controlRadius),
      ),
      child: Text(label, style: const TextStyle(fontWeight: FontWeight.w600)),
    );
  }
}

class _StatusTone {
  final Color dot;
  final Color border;
  final Color selectedBackground;
  final Color selectedForeground;

  const _StatusTone({
    required this.dot,
    required this.border,
    required this.selectedBackground,
    required this.selectedForeground,
  });
}
