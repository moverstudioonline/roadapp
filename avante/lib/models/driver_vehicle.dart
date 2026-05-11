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
      id: json['id'].toString(),
      brand: (json['brand'] ?? json['type'] ?? 'Без марка').toString(),
      plate: json['plate'].toString(),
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

    final activeVehicleId = json['active_vehicle_id'];
    return DriverFleetData(
      vehicles: vehicles,
      activeVehicleId: activeVehicleId == null ? null : activeVehicleId.toString(),
    );
  }

  DriverVehicle? get activeVehicle {
    if (activeVehicleId == null) {
      return null;
    }

    for (final vehicle in vehicles) {
      if (vehicle.id == activeVehicleId) {
        return vehicle;
      }
    }

    return null;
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
