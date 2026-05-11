import 'package:flutter/material.dart';

class DriverUi {
  static const background = Color(0xFF0a0a0a);
  static const surface = Color(0xFF111111);
  static const accent = Color(0xFF06d001);
  static const accentSoft = Color(0xFF7dff6a);
  static const busy = Color(0xFFf7a000);
  static const muted = Color(0xFF94a3b8);
  static const border = Color(0x1AFFFFFF);

  static const sectionRadius = BorderRadius.all(Radius.circular(24));
  static const controlRadius = BorderRadius.all(Radius.circular(16));

  static TextStyle sectionLabel() {
    return const TextStyle(
      fontSize: 11,
      letterSpacing: 2,
      color: muted,
      fontWeight: FontWeight.w600,
    );
  }

  static TextStyle sectionTitle() {
    return const TextStyle(
      fontSize: 18,
      fontWeight: FontWeight.w600,
      color: Colors.white,
    );
  }

  static TextStyle bodyMuted() {
    return const TextStyle(fontSize: 14, color: muted);
  }

  static BoxDecoration sectionDecoration({Color? borderColor}) {
    return BoxDecoration(
      color: surface,
      borderRadius: sectionRadius,
      border: Border.all(color: borderColor ?? border),
    );
  }
}
