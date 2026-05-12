import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import 'secure_storage.dart';
import '../models/driver.dart';
import '../models/driver_vehicle.dart';
import '../models/order.dart';
import '../models/enums.dart';

class SupabaseService {
  static final SupabaseService _instance = SupabaseService._internal();
  factory SupabaseService() => _instance;
  SupabaseService._internal();

  final String _baseUrl = 'https://nljvzkgxxkmkcnwsjwuq.supabase.co';
  final String _anonKey = 'sb_publishable_LwOSiriGNo3CU78jmjAfgg_iT0l8R7x';
  final String _appApiBaseUrl = 'https://bapp-pi.vercel.app';

  String get supabaseUrl => _baseUrl;
  String get anonKey => _anonKey;

  String? _accessToken;
  String? _refreshToken;

  final _storage = appSecureStorage;
  final http.Client _client = http.Client();

  // Mock mode for development without Supabase
  bool _mockMode = false;
  bool get mockMode => _mockMode;

  // Token management
  Future<String?> getAccessToken() async {
    if (_accessToken == null || _accessToken!.isEmpty) {
      await loadTokens();
    }
    return _accessToken;
  }

  Future<bool> loadTokens() async {
    if (_mockMode) return false;

    _accessToken = await _storage
        .read(key: 'access_token')
        .timeout(const Duration(seconds: 5), onTimeout: () => null);
    _refreshToken = await _storage
        .read(key: 'refresh_token')
        .timeout(const Duration(seconds: 5), onTimeout: () => null);
    if (_accessToken != null && _accessToken!.isNotEmpty) {
      return true;
    }
    return false;
  }

  Future<void> setTokens(String accessToken, String refreshToken) async {
    _accessToken = accessToken;
    _refreshToken = refreshToken;
    await _storage.write(key: 'access_token', value: accessToken);
    await _storage.write(key: 'refresh_token', value: refreshToken);
  }

  Future<void> clearTokens() async {
    _accessToken = null;
    _refreshToken = null;
    await _storage.delete(key: 'access_token');
    await _storage.delete(key: 'refresh_token');
    await _storage.delete(key: 'biometric_enabled');
  }

  Map<String, String> get _headers => {
        'apikey': _anonKey,
        'Authorization': 'Bearer ${_accessToken ?? _anonKey}',
        'Content-Type': 'application/json',
        'Prefer': 'return=representation',
      };

  Map<String, String> get _appApiHeaders => {
        'Content-Type': 'application/json',
        if (_accessToken != null && _accessToken!.isNotEmpty)
          'Authorization': 'Bearer $_accessToken',
      };

  Future<bool> _requestAppApi(
    String path, {
    String method = 'GET',
    Map<String, dynamic>? body,
  }) async {
    if (_accessToken == null || _accessToken!.isEmpty) {
      return false;
    }

    final uri = Uri.parse('$_appApiBaseUrl$path');
    final encodedBody = body == null ? null : jsonEncode(body);
    late final http.Response response;

    switch (method) {
      case 'PATCH':
        response = await _client.patch(uri, headers: _appApiHeaders, body: encodedBody);
        break;
      case 'POST':
        response = await _client.post(uri, headers: _appApiHeaders, body: encodedBody);
        break;
      default:
        response = await _client.get(uri, headers: _appApiHeaders);
    }

    return response.statusCode >= 200 && response.statusCode < 300;
  }

  Future<Map<String, dynamic>?> _requestAppApiJson(
    String path, {
    String method = 'GET',
    Map<String, dynamic>? body,
  }) async {
    if (_accessToken == null || _accessToken!.isEmpty) {
      return null;
    }

    final uri = Uri.parse('$_appApiBaseUrl$path');
    final encodedBody = body == null ? null : jsonEncode(body);
    late final http.Response response;

    switch (method) {
      case 'PATCH':
        response = await _client.patch(uri, headers: _appApiHeaders, body: encodedBody);
        break;
      case 'POST':
        response = await _client.post(uri, headers: _appApiHeaders, body: encodedBody);
        break;
      default:
        response = await _client.get(uri, headers: _appApiHeaders);
    }

    if (response.statusCode >= 200 && response.statusCode < 300) {
      if (response.body.isEmpty) {
        return <String, dynamic>{};
      }
      return jsonDecode(response.body) as Map<String, dynamic>;
    }

    throw Exception('API error ${response.statusCode}: ${response.body}');
  }

  // ==================== AUTH ====================

  Future<Map<String, dynamic>?> login(String email, String password) async {
    if (_mockMode) {
      await Future.delayed(const Duration(seconds: 1));
      final mockResponse = {
        'access_token': 'mock_access_token_${DateTime.now().millisecondsSinceEpoch}',
        'refresh_token': 'mock_refresh_token',
        'user': {
          'id': '550e8400-e29b-41d4-a716-446655440001',
          'email': email,
        },
      };
      await setTokens(mockResponse['access_token'] as String,
          mockResponse['refresh_token'] as String);
      return mockResponse;
    }

    try {
      final response = await _client.post(
        Uri.parse('$_baseUrl/auth/v1/token?grant_type=password'),
        headers: {'apikey': _anonKey, 'Content-Type': 'application/json'},
        body: jsonEncode({'email': email, 'password': password}),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        await setTokens(data['access_token'], data['refresh_token']);
        return data;
      } else {
        throw Exception('Login failed: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Login error: $e');
    }
  }

  Future<Map<String, dynamic>?> refreshAuthToken() async {
    if (_mockMode) return null;

    final refreshToken = await _storage
        .read(key: 'refresh_token')
        .timeout(const Duration(seconds: 5), onTimeout: () => null);
    if (refreshToken == null) return null;

    try {
      final response = await _client
          .post(
            Uri.parse('$_baseUrl/auth/v1/token?grant_type=refresh_token'),
            headers: {'apikey': _anonKey, 'Content-Type': 'application/json'},
            body: jsonEncode({'refresh_token': refreshToken}),
          )
          .timeout(const Duration(seconds: 10));

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        await setTokens(data['access_token'], data['refresh_token']);
        return data;
      }
    } catch (e) {
      // Silently fail, caller will handle
    }
    return null;
  }

  Future<void> logout() async {
    await clearTokens();
  }

  // ==================== DRIVERS ====================

  Future<Driver?> getDriverProfile(String userId) async {
    if (_mockMode) {
      await Future.delayed(const Duration(milliseconds: 500));
      return _getMockDriver();
    }

    try {
      final apiData = await _requestAppApiJson('/api/driver/me');
      if (apiData != null && apiData['id'] != null) {
        final driver = Driver.fromJson(apiData);
        await cacheDriver(driver);
        return driver;
      }

      final lookupUrls = <String>[
        '$_baseUrl/rest/v1/drivers?user_id=eq.$userId&select=*',
        '$_baseUrl/rest/v1/drivers?id=eq.$userId&select=*',
      ];

      for (final url in lookupUrls) {
        final response = await _client.get(
          Uri.parse(url),
          headers: _headers,
        );

        if (response.statusCode == 200) {
          final List<dynamic> data = jsonDecode(response.body);
          if (data.isNotEmpty) {
            final driver = Driver.fromJson(data[0] as Map<String, dynamic>);
            await cacheDriver(driver);
            return driver;
          }
        }
      }
    } catch (e) {
      // Return cached driver if available
      return _getCachedDriver();
    }
    return _getCachedDriver();
  }

  Future<Driver?> updateDriverStatus(String driverId, DriverStatus status) async {
    if (_mockMode) {
      await Future.delayed(const Duration(milliseconds: 300));
      return _getMockDriver();
    }

    try {
      final updated = await _requestAppApiJson(
        '/api/driver/me',
        method: 'PATCH',
        body: {'status': status.apiValue},
      );
      if (updated != null && updated['id'] != null) {
        final driver = Driver.fromJson(updated);
        await cacheDriver(driver);
        return driver;
      }
    } catch (_) {}

    try {
      final response = await _client.patch(
        Uri.parse('$_baseUrl/rest/v1/drivers?id=eq.$driverId'),
        headers: _headers,
        body: jsonEncode({
          'status': status.apiValue,
        }),
      );
      if (response.statusCode >= 200 && response.statusCode < 300) {
        final List<dynamic> data = jsonDecode(response.body);
        if (data.isNotEmpty) {
          final driver = Driver.fromJson(data[0] as Map<String, dynamic>);
          await cacheDriver(driver);
          return driver;
        }
      }
    } catch (e) {
      await _queuePendingAction({
        'type': 'update_driver_status',
        'driver_id': driverId,
        'status': status.apiValue,
      });
    }

    return null;
  }

  Future<DriverFleetData> getFleet() async {
    if (_mockMode) {
      return const DriverFleetData(vehicles: [], activeVehicleId: null);
    }

    try {
      final data = await _requestAppApiJson('/api/driver/vehicles');
      if (data == null) {
        return const DriverFleetData(vehicles: [], activeVehicleId: null);
      }
      return DriverFleetData.fromJson(data);
    } catch (_) {
      return const DriverFleetData(vehicles: [], activeVehicleId: null);
    }
  }

  Future<DriverFleetData> createVehicle({
    required String brand,
    required String plate,
    required double capacityKg,
  }) async {
    if (_mockMode) {
      return const DriverFleetData(vehicles: [], activeVehicleId: null);
    }

    final data = await _requestAppApiJson(
      '/api/driver/vehicles',
      method: 'POST',
      body: {
        'brand': brand,
        'plate': plate,
        'capacity_kg': capacityKg,
      },
    );
    if (data == null) {
      throw Exception('Неуспешно добавяне на автомобил.');
    }
    return DriverFleetData.fromJson(data);
  }

  Future<DriverFleetData> selectVehicle(String vehicleId) async {
    if (_mockMode) {
      return const DriverFleetData(vehicles: [], activeVehicleId: null);
    }

    final data = await _requestAppApiJson(
      '/api/driver/vehicles',
      method: 'PATCH',
      body: {'vehicle_id': vehicleId},
    );
    if (data == null) {
      throw Exception('Неуспешен избор на автомобил.');
    }
    return DriverFleetData.fromJson(data);
  }

  Future<DriverEarningsStats?> getEarningsStats() async {
    if (_mockMode) {
      return const DriverEarningsStats(
        monthlyCompletedOrders: 0,
        totalCompletedOrders: 0,
        monthLabel: '',
      );
    }

    try {
      final data = await _requestAppApiJson('/api/driver/earnings');
      if (data == null) {
        return null;
      }
      return DriverEarningsStats.fromJson(data);
    } catch (_) {
      return null;
    }
  }

  Future<void> updateDriverLocation(
    String driverId,
    double lat,
    double lng, {
    DriverStatus? status,
  }) async {
    if (_mockMode) return;

    final body = <String, dynamic>{
      'p': [
        [lat, lng],
      ],
      'source': 'app',
    };
    if (status != null) {
      body['status'] = status.apiValue;
    }

    final updatedViaApi = await _requestAppApi(
      '/api/driver/location',
      method: 'POST',
      body: body,
    );
    if (updatedViaApi) {
      return;
    }

    try {
      await _client.patch(
        Uri.parse('$_baseUrl/rest/v1/drivers?id=eq.$driverId'),
        headers: _headers,
        body: jsonEncode({
          'current_lat': lat,
          'current_lng': lng,
          'last_seen_at': DateTime.now().toIso8601String(),
          'location_source': 'app',
          if (status != null) 'status': status.apiValue,
        }),
      );
    } catch (_) {
      await _queuePendingAction({
        'type': 'update_driver_location',
        'driver_id': driverId,
        'lat': lat,
        'lng': lng,
        if (status != null) 'status': status.apiValue,
      });
    }
  }

  // ==================== ORDERS ====================

  Future<List<Order>> getActiveOrders(String driverId) async {
    if (_mockMode) {
      await Future.delayed(const Duration(milliseconds: 500));
      return _getMockOrders();
    }

    try {
      Map<String, dynamic>? apiData;
      try {
        apiData = await _requestAppApiJson('/api/driver/orders');
      } catch (_) {
        apiData = null;
      }
      if (apiData != null && apiData['orders'] is List) {
        final orders = (apiData['orders'] as List)
            .map((json) => Order.fromJson(json as Map<String, dynamic>))
            .toList();
        await _cacheOrders(orders);
        return orders;
      }

      final response = await _client.get(
        Uri.parse(
            '$_baseUrl/rest/v1/orders?driver_id=eq.$driverId&status=in.(assigned,in_progress,on_route,arrived)&order=created_at.desc'),
        headers: _headers,
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = jsonDecode(response.body);
        final orders = data.map((j) => Order.fromJson(j)).toList();
        await _cacheOrders(orders);
        return orders;
      }
    } catch (e) {
      // Return cached orders if offline
      return _getCachedOrders();
    }
    return _getCachedOrders();
  }

  Future<List<Order>> getDriverOrders(String driverId) async {
    if (_mockMode) {
      await Future.delayed(const Duration(milliseconds: 500));
      return _getMockOrders();
    }

    try {
      Map<String, dynamic>? apiData;
      try {
        apiData = await _requestAppApiJson('/api/driver/orders?scope=all');
      } catch (_) {
        apiData = null;
      }
      if (apiData != null && apiData['orders'] is List) {
        final orders = (apiData['orders'] as List)
            .map((json) => Order.fromJson(json as Map<String, dynamic>))
            .toList();
        await _cacheOrders(orders);
        return orders;
      }

      final response = await _client.get(
        Uri.parse(
            '$_baseUrl/rest/v1/orders?driver_id=eq.$driverId&status=in.(assigned,in_progress,on_route,arrived,completed,cancelled)&order=created_at.desc&limit=200'),
        headers: _headers,
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = jsonDecode(response.body);
        final orders = data.map((j) => Order.fromJson(j)).toList();
        await _cacheOrders(orders);
        return orders;
      }
    } catch (_) {
      return _getCachedOrders();
    }
    return _getCachedOrders();
  }

  Future<List<Order>> getCompletedOrders(String driverId, DateTime since) async {
    if (_mockMode) {
      await Future.delayed(const Duration(milliseconds: 300));
      return _getMockOrders()
          .where((o) => o.status == OrderStatus.completed)
          .toList();
    }

    try {
      final sinceStr = since.toIso8601String();
      final response = await _client.get(
        Uri.parse(
            '$_baseUrl/rest/v1/orders?driver_id=eq.$driverId&status=eq.completed&completed_at=gte.$sinceStr&select=*&order=completed_at.desc'),
        headers: _headers,
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = jsonDecode(response.body);
        return data.map((j) => Order.fromJson(j)).toList();
      }
    } catch (e) {
      // Return empty list on error
    }
    return [];
  }

  Future<void> acceptOrder(String orderId) async {
    if (_mockMode) {
      await Future.delayed(const Duration(milliseconds: 300));
      return;
    }

    final acceptedViaApi = await _requestAppApi(
      '/api/driver/orders/$orderId/accept',
      method: 'POST',
    );
    if (acceptedViaApi) {
      return;
    }

    await updateOrderStatus(orderId, OrderStatus.inProgress);
  }

  Future<void> rejectOrder(String orderId, String reason) async {
    if (_mockMode) {
      await Future.delayed(const Duration(milliseconds: 300));
      return;
    }

    final rejectedViaApi = await _requestAppApi(
      '/api/driver/orders/$orderId/reject',
      method: 'POST',
    );
    if (rejectedViaApi) {
      return;
    }

    await cancelOrder(orderId, reason);
  }

  Future<void> updateOrderStatus(String orderId, OrderStatus status) async {
    if (_mockMode) {
      await Future.delayed(const Duration(milliseconds: 300));
      return;
    }

    final updatedViaApi = await _requestAppApi(
      '/api/driver/orders/$orderId/status',
      method: 'POST',
      body: {'status': status.apiValue},
    );
    if (updatedViaApi) {
      return;
    }

    try {
      await _client.patch(
        Uri.parse('$_baseUrl/rest/v1/orders?id=eq.$orderId'),
        headers: _headers,
        body: jsonEncode({'status': status.apiValue}),
      );
    } catch (e) {
      await _queuePendingAction({
        'type': 'update_order_status',
        'order_id': orderId,
        'status': status.apiValue,
      });
    }
  }

  Future<void> completeOrder(String orderId, String photoUrl) async {
    if (_mockMode) {
      await Future.delayed(const Duration(milliseconds: 300));
      return;
    }

    final body = <String, dynamic>{
      'status': 'completed',
      if (photoUrl.isNotEmpty) 'photo_url': photoUrl,
    };

    final updatedViaApi = await _requestAppApi(
      '/api/driver/orders/$orderId/status',
      method: 'POST',
      body: body,
    );
    if (updatedViaApi) {
      return;
    }

    try {
      await _client.patch(
        Uri.parse('$_baseUrl/rest/v1/orders?id=eq.$orderId'),
        headers: _headers,
        body: jsonEncode({
          'status': 'completed',
          'completed_at': DateTime.now().toIso8601String(),
          if (photoUrl.isNotEmpty) 'photo_url': photoUrl,
        }),
      );
    } catch (e) {
      await _queuePendingAction({
        'type': 'complete_order',
        'order_id': orderId,
        'photo_url': photoUrl,
      });
    }
  }

  Future<void> cancelOrder(String orderId, String reason) async {
    if (_mockMode) {
      await Future.delayed(const Duration(milliseconds: 300));
      return;
    }

    try {
      await _client.patch(
        Uri.parse('$_baseUrl/rest/v1/orders?id=eq.$orderId'),
        headers: _headers,
        body: jsonEncode({
          'status': 'cancelled',
          'cancel_reason': reason,
        }),
      );
    } catch (e) {
      await _queuePendingAction({
        'type': 'cancel_order',
        'order_id': orderId,
        'reason': reason,
      });
    }
  }

  // ==================== STORAGE ====================

  Future<String> uploadPhoto(String fileName, Uint8List imageBytes) async {
    if (_mockMode) {
      await Future.delayed(const Duration(seconds: 2));
      return 'https://mock-storage.example.com/order-photos/$fileName';
    }

    await getAccessToken();
    if (_accessToken == null || _accessToken!.isEmpty) {
      throw Exception('Missing authenticated session for photo upload');
    }

    try {
      final request = http.MultipartRequest(
        'POST',
        Uri.parse('$_appApiBaseUrl/api/upload'),
      );
      request.headers['Authorization'] = 'Bearer $_accessToken';
      request.files.add(
        http.MultipartFile.fromBytes(
          'file',
          imageBytes,
          filename: fileName,
        ),
      );

      final response = await http.Response.fromStream(await request.send());
      if (response.statusCode >= 200 && response.statusCode < 300) {
        final data = jsonDecode(response.body) as Map<String, dynamic>;
        final url = data['url'] as String?;
        if (url == null || url.isEmpty) {
          throw Exception('Upload response missing url');
        }
        return url;
      }

      throw Exception('Upload failed: ${response.statusCode} ${response.body}');
    } catch (e) {
      throw Exception('Upload error: $e');
    }
  }

  // ==================== OFFLINE CACHE ====================

  Future<void> _cacheOrders(List<Order> orders) async {
    final prefs = await SharedPreferences.getInstance();
    final jsonList = orders.map((o) => o.toJson()).toList();
    await prefs.setString('cached_orders', jsonEncode(jsonList));
  }

  Future<List<Order>> _getCachedOrders() async {
    final prefs = await SharedPreferences.getInstance();
    final jsonStr = prefs.getString('cached_orders');
    if (jsonStr == null || jsonStr.isEmpty) return [];
    try {
      final jsonList = jsonDecode(jsonStr) as List<dynamic>;
      return jsonList.map((j) => Order.fromJson(j)).toList();
    } catch (_) {
      return [];
    }
  }

  Future<Driver?> readCachedDriver() async {
    return _getCachedDriver();
  }

  Future<List<Order>> readCachedOrders() async {
    return _getCachedOrders();
  }

  Future<Driver?> _getCachedDriver() async {
    final prefs = await SharedPreferences.getInstance();
    final jsonStr = prefs.getString('cached_driver');
    if (jsonStr == null || jsonStr.isEmpty) return null;
    try {
      return Driver.fromJson(jsonDecode(jsonStr));
    } catch (_) {
      return null;
    }
  }

  Future<void> cacheDriver(Driver driver) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('cached_driver', jsonEncode(driver.toJson()));
  }

  Future<void> _queuePendingAction(Map<String, dynamic> action) async {
    final prefs = await SharedPreferences.getInstance();
    final queue = prefs.getStringList('pending_actions') ?? [];
    queue.add(jsonEncode(action));
    await prefs.setStringList('pending_actions', queue);
  }

  Future<void> syncPendingActions() async {
    final prefs = await SharedPreferences.getInstance();
    final queue = prefs.getStringList('pending_actions') ?? [];
    if (queue.isEmpty) return;

    final remaining = <String>[];

    for (final actionJson in queue) {
      try {
        final action = jsonDecode(actionJson) as Map<String, dynamic>;
        final type = action['type'] as String;

        switch (type) {
          case 'update_driver_location':
            await updateDriverLocation(
              action['driver_id'] as String,
              (action['lat'] as num).toDouble(),
              (action['lng'] as num).toDouble(),
              status: action['status'] == null
                  ? null
                  : DriverStatusApi.fromApi(action['status'] as String?),
            );
            break;
          case 'update_driver_status':
            await updateDriverStatus(
              action['driver_id'],
              DriverStatusApi.fromApi(action['status'] as String?),
            );
            break;
          case 'update_order_status':
            await updateOrderStatus(
              action['order_id'],
              OrderStatusApi.fromApi(action['status'] as String?),
            );
            break;
          case 'complete_order':
            await completeOrder(
              action['order_id'],
              action['photo_url'],
            );
            break;
          case 'cancel_order':
            await cancelOrder(
              action['order_id'],
              action['reason'],
            );
            break;
        }
      } catch (_) {
        remaining.add(actionJson);
      }
    }

    if (remaining.isEmpty) {
      await prefs.remove('pending_actions');
    } else {
      await prefs.setStringList('pending_actions', remaining);
    }
  }

  // ==================== MOCK DATA ====================

  Driver _getMockDriver() {
    return Driver(
      id: '550e8400-e29b-41d4-a716-446655440000',
      userId: '550e8400-e29b-41d4-a716-446655440001',
      fullName: 'Георги Димитров',
      phoneNumber: '+359888987654',
      status: DriverStatus.online,
      lat: 42.6977,
      lng: 23.3219,
      rating: 4.8,
      createdAt: DateTime(2024, 1, 1),
      updatedAt: DateTime(2024, 1, 15, 10, 30),
    );
  }

  List<Order> _getMockOrders() {
    return [
      Order(
        id: 'ord-001',
        driverId: '550e8400-e29b-41d4-a716-446655440000',
        status: OrderStatus.assigned,
        pickupAddress: 'бул. Витоша 42, София',
        pickupLat: 42.6883,
        pickupLng: 23.3197,
        clientPhone: '+359888123456',
        vehicleWeightKg: 1500,
        notes: 'Колата не може да се движи, нужно е влекач',
        createdAt: DateTime.now().subtract(const Duration(minutes: 5)),
      ),
      Order(
        id: 'ord-002',
        driverId: '550e8400-e29b-41d4-a716-446655440000',
        status: OrderStatus.onRoute,
        pickupAddress: 'ж.к. Младост 1А, София',
        pickupLat: 42.6500,
        pickupLng: 23.3800,
        clientPhone: '+359888789012',
        vehicleWeightKg: 2000,
        notes: 'Трябва влекач за джип',
        createdAt: DateTime.now().subtract(const Duration(hours: 1)),
      ),
      Order(
        id: 'ord-003',
        driverId: '550e8400-e29b-41d4-a716-446655440000',
        status: OrderStatus.arrived,
        pickupAddress: 'ул. Граф Игнатиев 25, София',
        pickupLat: 42.6900,
        pickupLng: 23.3250,
        clientPhone: '+359888345678',
        vehicleWeightKg: 1200,
        notes: 'Спукана гума, нужна помощ',
        createdAt: DateTime.now().subtract(const Duration(hours: 2)),
      ),
    ];
  }

}
