import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_foreground_task/flutter_foreground_task.dart';
import 'home_screen.dart';
import 'orders_screen.dart';
import 'profile_screen.dart';
import '../services/driver_order_monitor.dart';

class MainShell extends StatefulWidget {
  const MainShell({super.key});

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  int _currentIndex = 0;

  final List<Widget> _screens = [
    const HomeScreen(),
    const OrdersScreen(),
    const ProfileScreen(),
  ];

  final List<String> _labels = [
    'Начало',
    'Поръчки',
    'Профил',
  ];

  final List<IconData> _icons = [
    Icons.home_outlined,
    Icons.assignment_outlined,
    Icons.person_outline,
  ];

  final List<IconData> _activeIcons = [
    Icons.home,
    Icons.assignment,
    Icons.person,
  ];

  @override
  void initState() {
    super.initState();
    FlutterForegroundTask.addTaskDataCallback(_onForegroundTaskData);
    DriverOrderMonitor.instance.start();
  }

  @override
  void dispose() {
    FlutterForegroundTask.removeTaskDataCallback(_onForegroundTaskData);
    DriverOrderMonitor.instance.stop();
    super.dispose();
  }

  void _onForegroundTaskData(Object data) {
    if (data is! Map) {
      return;
    }

    if (data['type'] == 'assigned_order') {
      unawaited(DriverOrderMonitor.instance.pollNow());
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: IndexedStack(
        index: _currentIndex,
        children: _screens,
      ),
      bottomNavigationBar: Container(
        decoration: BoxDecoration(
          color: const Color(0xFF0a0a0a).withOpacity(0.95),
          border: const Border(
            top: BorderSide(
              color: Color(0xFF1a1a1a),
              width: 1,
            ),
          ),
        ),
        child: SafeArea(
          child: SizedBox(
            height: 70,
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: List.generate(_labels.length, (index) {
                final isActive = _currentIndex == index;
                return GestureDetector(
                  onTap: () => setState(() => _currentIndex = index),
                  behavior: HitTestBehavior.opaque,
                  child: SizedBox(
                    width: 70,
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(
                          isActive ? _activeIcons[index] : _icons[index],
                          color: isActive
                              ? const Color(0xFF06d001)
                              : const Color(0xFF888888),
                          size: 24,
                        ),
                        const SizedBox(height: 4),
                        Text(
                          _labels[index],
                          style: TextStyle(
                            fontSize: 11,
                            fontWeight: isActive ? FontWeight.w500 : FontWeight.w400,
                            color: isActive
                                ? const Color(0xFF06d001)
                                : const Color(0xFF888888),
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              }),
            ),
          ),
        ),
      ),
    );
  }
}
