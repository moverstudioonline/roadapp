class DriverVehicle {
  final String id;
  final String brand;
  final String plate;
  final double? capacityKg;

  const DriverVehicle({
    required this.id,
    required this.brand,
    required this.plate,
    this.capacityKg,
  });

  factory DriverVehicle.fromJson(Map<String, dynamic> json) {
    final capacity = json['capacity_kg'];
    return DriverVehicle(
      id: json['id'] as String,
      brand: (json['brand'] ?? json['type'] ?? 'Без марка') as String,
      plate: json['plate'] as String,
      capacityKg: capacity is num ? capacity.toDouble() : double.tryParse('$capacity'),
    );
  }
}

class DriverFleetData {
  final List<DriverVehicle> vehicles;
  final String? activeVehicleId;

  const DriverFleetData({
    required this.vehicles,
    required this.activeVehicleId,
  });

  factory DriverFleetData.fromJson(Map<String, dynamic> json) {
    final vehicles = (json['vehicles'] as List<dynamic>? ?? [])
        .map((item) => DriverVehicle.fromJson(item as Map<String, dynamic>))
        .toList();

    return DriverFleetData(
      vehicles: vehicles,
      activeVehicleId: json['active_vehicle_id'] as String?,
    );
  }
}

class DriverEarningsStats {
  final int monthlyCompletedOrders;
  final int totalCompletedOrders;
  final String monthLabel;

  const DriverEarningsStats({
    required this.monthlyCompletedOrders,
    required this.totalCompletedOrders,
    required this.monthLabel,
  });

  factory DriverEarningsStats.fromJson(Map<String, dynamic> json) {
    final stats = json['stats'] as Map<String, dynamic>? ?? {};
    return DriverEarningsStats(
      monthlyCompletedOrders: stats['monthlyCompletedOrders'] as int? ?? 0,
      totalCompletedOrders: stats['totalCompletedOrders'] as int? ?? 0,
      monthLabel: stats['monthLabel'] as String? ?? '',
    );
  }
}
