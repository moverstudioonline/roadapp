import 'package:shared_preferences/shared_preferences.dart';

class OrderAlertStateStore {
  static const _handledKey = 'order_alert_handled_ids';
  static const _activeKey = 'order_alert_active_id';

  static Future<Set<String>> handledOrderIds() async {
    final prefs = await SharedPreferences.getInstance();
    return (prefs.getStringList(_handledKey) ?? const <String>[]).toSet();
  }

  static Future<void> markHandled(String orderId) async {
    final prefs = await SharedPreferences.getInstance();
    final handled = await handledOrderIds();
    handled.add(orderId);
    await prefs.setStringList(_handledKey, handled.toList());
    final activeId = prefs.getString(_activeKey);
    if (activeId == orderId) {
      await prefs.remove(_activeKey);
    }
  }

  static Future<String?> activeOrderId() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_activeKey);
  }

  static Future<void> setActiveOrderId(String orderId) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_activeKey, orderId);
  }

  static Future<void> clearActiveOrderId() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_activeKey);
  }
}
