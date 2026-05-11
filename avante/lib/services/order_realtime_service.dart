import 'package:flutter/foundation.dart';
import 'package:realtime_client/realtime_client.dart';

class OrderRealtimeService {
  RealtimeClient? _client;
  RealtimeChannel? _channel;
  bool _connected = false;

  bool get isConnected => _connected;

  Future<void> subscribe({
    required String supabaseUrl,
    required String anonKey,
    required String accessToken,
    required String driverId,
    required VoidCallback onChanged,
  }) async {
    if (kIsWeb) {
      return;
    }

    await unsubscribe();

    final realtimeHost = supabaseUrl
        .replaceFirst('https://', 'wss://')
        .replaceFirst('http://', 'ws://');
    _client = RealtimeClient(
      '$realtimeHost/realtime/v1',
      params: {'apikey': anonKey},
    );
    await _client!.setAuth(accessToken);

    _channel = _client!.channel('driver-orders-$driverId');
    _channel!
        .onPostgresChanges(
          event: PostgresChangeEvent.all,
          schema: 'public',
          table: 'orders',
          filter: PostgresChangeFilter(
            type: PostgresChangeFilterType.eq,
            column: 'driver_id',
            value: driverId,
          ),
          callback: (_) => onChanged(),
        )
        .subscribe();
    _connected = true;
  }

  Future<void> unsubscribe() async {
    _connected = false;
    if (_channel != null) {
      await _channel!.unsubscribe();
      _channel = null;
    }
    if (_client != null) {
      await _client!.disconnect();
      _client = null;
    }
  }
}
