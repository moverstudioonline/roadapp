import 'package:flutter/material.dart';
import '../models/enums.dart';

class StatusToggle extends StatefulWidget {
  final DriverStatus currentStatus;
  final ValueChanged<DriverStatus> onStatusChanged;

  const StatusToggle({
    super.key,
    required this.currentStatus,
    required this.onStatusChanged,
  });

  @override
  State<StatusToggle> createState() => _StatusToggleState();
}

class _StatusToggleState extends State<StatusToggle>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<Color?> _bgColorAnimation;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      duration: const Duration(milliseconds: 300),
      vsync: this,
    );
    _bgColorAnimation = AlwaysStoppedAnimation(_getStatusColor(widget.currentStatus));
  }

  @override
  void didUpdateWidget(covariant StatusToggle oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.currentStatus != widget.currentStatus) {
      _animateToColor(_getStatusColor(widget.currentStatus));
    }
  }

  void _animateToColor(Color targetColor) {
    final currentColor = _bgColorAnimation.value ?? Colors.transparent;
    _bgColorAnimation = ColorTween(begin: currentColor, end: targetColor).animate(
      CurvedAnimation(parent: _controller, curve: Curves.easeOutCubic),
    );
    _controller.forward(from: 0);
  }

  Color _getStatusColor(DriverStatus status) {
    switch (status) {
      case DriverStatus.available:
        return const Color(0xFF06d001);
      case DriverStatus.busy:
        return const Color(0xFFf7a000);
      case DriverStatus.offline:
        return const Color(0xFF555555);
    }
  }

  Color _getGlowColor(DriverStatus status) {
    switch (status) {
      case DriverStatus.available:
        return const Color(0xFF06d001).withOpacity(0.3);
      case DriverStatus.busy:
        return const Color(0xFFf7a000).withOpacity(0.3);
      case DriverStatus.offline:
        return const Color(0xFF555555).withOpacity(0.1);
    }
  }

  String _getStatusLabel(DriverStatus status) {
    switch (status) {
      case DriverStatus.available:
        return 'Онлайн';
      case DriverStatus.busy:
        return 'Зает';
      case DriverStatus.offline:
        return 'Офлайн';
    }
  }

  IconData _getStatusIcon(DriverStatus status) {
    switch (status) {
      case DriverStatus.available:
        return Icons.radio_button_checked;
      case DriverStatus.busy:
        return Icons.timelapse;
      case DriverStatus.offline:
        return Icons.radio_button_unchecked;
    }
  }

  void _showStatusPicker() {
    showModalBottomSheet(
      context: context,
      backgroundColor: const Color(0xFF1a1a1a),
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (context) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 16),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: const Color(0xFF555555),
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
              const SizedBox(height: 24),
              _StatusOption(
                icon: Icons.radio_button_checked,
                color: const Color(0xFF06d001),
                label: 'Онлайн',
                description: 'Приемайте нови поръчки',
                isActive: widget.currentStatus == DriverStatus.available,
                onTap: () {
                  widget.onStatusChanged(DriverStatus.available);
                  Navigator.pop(context);
                },
              ),
              const Divider(color: Color(0xFF2a2a2a), height: 1, indent: 72),
              _StatusOption(
                icon: Icons.timelapse,
                color: const Color(0xFFf7a000),
                label: 'Зает',
                description: 'В момента сте заети',
                isActive: widget.currentStatus == DriverStatus.busy,
                onTap: () {
                  widget.onStatusChanged(DriverStatus.busy);
                  Navigator.pop(context);
                },
              ),
              const Divider(color: Color(0xFF2a2a2a), height: 1, indent: 72),
              _StatusOption(
                icon: Icons.radio_button_unchecked,
                color: const Color(0xFF555555),
                label: 'Офлайн',
                description: 'Не приемайте поръчки',
                isActive: widget.currentStatus == DriverStatus.offline,
                onTap: () {
                  widget.onStatusChanged(DriverStatus.offline);
                  Navigator.pop(context);
                },
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: _showStatusPicker,
      child: AnimatedBuilder(
        animation: _controller,
        builder: (context, child) {
          return Container(
            height: 56,
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(28),
              gradient: LinearGradient(
                colors: [
                  (_bgColorAnimation.value ?? const Color(0xFF555555))
                      .withOpacity(0.3),
                  const Color(0xFF111111),
                ],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              border: Border.all(
                color: (_bgColorAnimation.value ?? const Color(0xFF555555))
                    .withOpacity(0.4),
                width: 1,
              ),
              boxShadow: [
                BoxShadow(
                  color: _getGlowColor(widget.currentStatus),
                  blurRadius: 20,
                  spreadRadius: 2,
                ),
              ],
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                // Pulsing dot for online status
                if (widget.currentStatus == DriverStatus.available)
                  _buildPulseDot(),
                Icon(
                  _getStatusIcon(widget.currentStatus),
                  color: _bgColorAnimation.value,
                  size: 20,
                ),
                const SizedBox(width: 10),
                Text(
                  _getStatusLabel(widget.currentStatus),
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                    color: _bgColorAnimation.value,
                  ),
                ),
                const SizedBox(width: 8),
                const Icon(
                  Icons.keyboard_arrow_down,
                  color: Color(0xFF888888),
                  size: 18,
                ),
              ],
            ),
          );
        },
      ),
    );
  }

  Widget _buildPulseDot() {
    return Container(
      width: 8,
      height: 8,
      margin: const EdgeInsets.only(right: 10),
      decoration: BoxDecoration(
        color: const Color(0xFF06d001),
        borderRadius: BorderRadius.circular(4),
      ),
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }
}

class _StatusOption extends StatelessWidget {
  final IconData icon;
  final Color color;
  final String label;
  final String description;
  final bool isActive;
  final VoidCallback onTap;

  const _StatusOption({
    required this.icon,
    required this.color,
    required this.label,
    required this.description,
    required this.isActive,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return ListTile(
      onTap: onTap,
      leading: Container(
        width: 40,
        height: 40,
        decoration: BoxDecoration(
          color: color.withOpacity(0.1),
          borderRadius: BorderRadius.circular(20),
        ),
        child: Icon(icon, color: color, size: 20),
      ),
      title: Text(
        label,
        style: TextStyle(
          fontSize: 16,
          fontWeight: FontWeight.w600,
          color: isActive ? color : const Color(0xFFf5f5f5),
        ),
      ),
      subtitle: Text(
        description,
        style: const TextStyle(
          fontSize: 13,
          color: Color(0xFF888888),
        ),
      ),
      trailing: isActive
          ? const Icon(Icons.check_circle, color: Color(0xFF06d001))
          : null,
      contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 4),
    );
  }
}
