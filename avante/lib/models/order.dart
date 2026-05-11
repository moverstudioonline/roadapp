import 'enums.dart';

class Order {
  final String id;
  final String driverId;
  final OrderStatus status;
  final String pickupAddress;
  final double pickupLat;
  final double pickupLng;
  final String clientPhone;
  final int? vehicleWeightKg;
  final String? notes;
  final String? photoUrl;
  final DateTime createdAt;
  final DateTime? completedAt;
  final String? cancelReason;

  Order({
    required this.id,
    required this.driverId,
    this.status = OrderStatus.assigned,
    required this.pickupAddress,
    required this.pickupLat,
    required this.pickupLng,
    required this.clientPhone,
    this.vehicleWeightKg,
    this.notes,
    this.photoUrl,
    required this.createdAt,
    this.completedAt,
    this.cancelReason,
  });

  factory Order.fromJson(Map<String, dynamic> json) => Order(
        id: json['id'] as String,
        driverId: json['driver_id'] as String,
        status: _parseStatus(json['status'] as String?),
        pickupAddress: json['pickup_address'] as String,
        pickupLat: (json['pickup_lat'] as num).toDouble(),
        pickupLng: (json['pickup_lng'] as num).toDouble(),
        clientPhone: json['client_phone'] as String,
        vehicleWeightKg: json['vehicle_weight_kg'] as int?,
        notes: json['notes'] as String?,
        photoUrl: json['photo_url'] as String?,
        createdAt: DateTime.parse(json['created_at'] as String),
        completedAt: json['completed_at'] != null
            ? DateTime.parse(json['completed_at'] as String)
            : null,
        cancelReason: json['cancel_reason'] as String?,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'driver_id': driverId,
        'status': status.name,
        'pickup_address': pickupAddress,
        'pickup_lat': pickupLat,
        'pickup_lng': pickupLng,
        'client_phone': clientPhone,
        'vehicle_weight_kg': vehicleWeightKg,
        'notes': notes,
        'photo_url': photoUrl,
        'created_at': createdAt.toIso8601String(),
        'completed_at': completedAt?.toIso8601String(),
        'cancel_reason': cancelReason,
      };

  Order copyWith({
    OrderStatus? status,
    String? photoUrl,
    DateTime? completedAt,
    String? cancelReason,
  }) =>
      Order(
        id: id,
        driverId: driverId,
        status: status ?? this.status,
        pickupAddress: pickupAddress,
        pickupLat: pickupLat,
        pickupLng: pickupLng,
        clientPhone: clientPhone,
        vehicleWeightKg: vehicleWeightKg,
        notes: notes,
        photoUrl: photoUrl ?? this.photoUrl,
        createdAt: createdAt,
        completedAt: completedAt ?? this.completedAt,
        cancelReason: cancelReason ?? this.cancelReason,
      );

  static OrderStatus _parseStatus(String? value) {
    if (value == null) return OrderStatus.assigned;
    switch (value) {
      case 'on_route':
        return OrderStatus.onRoute;
      case 'arrived':
        return OrderStatus.arrived;
      case 'completed':
        return OrderStatus.completed;
      case 'cancelled':
        return OrderStatus.cancelled;
      default:
        return OrderStatus.assigned;
    }
  }
}
