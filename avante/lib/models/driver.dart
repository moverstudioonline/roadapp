import 'enums.dart';

class Driver {
  final String id;
  final String userId;
  final String fullName;
  final String phoneNumber;
  final DriverStatus status;
  final double? lat;
  final double? lng;
  final double rating;
  final DateTime createdAt;
  final DateTime updatedAt;

  Driver({
    required this.id,
    required this.userId,
    required this.fullName,
    required this.phoneNumber,
    this.status = DriverStatus.offline,
    this.lat,
    this.lng,
    this.rating = 5.0,
    required this.createdAt,
    required this.updatedAt,
  });

  factory Driver.fromJson(Map<String, dynamic> json) {
    final createdAt = json['created_at'] != null
        ? DateTime.parse(json['created_at'] as String)
        : DateTime.now();
    final updatedAt = json['updated_at'] != null
        ? DateTime.parse(json['updated_at'] as String)
        : createdAt;

    return Driver(
      id: json['id'] as String,
      userId: (json['user_id'] as String?) ?? (json['id'] as String),
      fullName: (json['full_name'] as String?) ?? '',
      phoneNumber: (json['phone_number'] as String?) ?? '',
      status: DriverStatusApi.fromApi(json['status'] as String?),
      lat: (json['current_lat'] as num?)?.toDouble() ??
          (json['lat'] as num?)?.toDouble(),
      lng: (json['current_lng'] as num?)?.toDouble() ??
          (json['lng'] as num?)?.toDouble(),
      rating: (json['rating'] as num?)?.toDouble() ?? 5.0,
      createdAt: createdAt,
      updatedAt: updatedAt,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'user_id': userId,
        'full_name': fullName,
        'phone_number': phoneNumber,
        'status': status.apiValue,
        'current_lat': lat,
        'current_lng': lng,
        'rating': rating,
        'created_at': createdAt.toIso8601String(),
        'updated_at': updatedAt.toIso8601String(),
      };
}
