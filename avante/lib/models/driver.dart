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

  factory Driver.fromJson(Map<String, dynamic> json) => Driver(
        id: json['id'] as String,
        userId: json['user_id'] as String,
        fullName: json['full_name'] as String,
        phoneNumber: json['phone_number'] as String,
        status: _parseStatus(json['status'] as String?),
        lat: (json['lat'] as num?)?.toDouble(),
        lng: (json['lng'] as num?)?.toDouble(),
        rating: (json['rating'] as num?)?.toDouble() ?? 5.0,
        createdAt: DateTime.parse(json['created_at'] as String),
        updatedAt: DateTime.parse(json['updated_at'] as String),
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'user_id': userId,
        'full_name': fullName,
        'phone_number': phoneNumber,
        'status': status.name,
        'lat': lat,
        'lng': lng,
        'rating': rating,
        'created_at': createdAt.toIso8601String(),
        'updated_at': updatedAt.toIso8601String(),
      };

  static DriverStatus _parseStatus(String? value) {
    if (value == null) return DriverStatus.offline;
    switch (value) {
      case 'available':
        return DriverStatus.available;
      case 'busy':
        return DriverStatus.busy;
      default:
        return DriverStatus.offline;
    }
  }
}
