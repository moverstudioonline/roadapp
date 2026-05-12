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
  final List<DriverEarningEntry> history;

  const DriverEarningsStats({
    required this.monthlyCompletedOrders,
    required this.totalCompletedOrders,
    required this.monthLabel,
    this.history = const [],
  });

  factory DriverEarningsStats.fromJson(Map<String, dynamic> json) {
    final stats = json['stats'] as Map<String, dynamic>? ?? {};
    final earnings = json['earnings'] as List<dynamic>? ?? const [];
    return DriverEarningsStats(
      monthlyCompletedOrders: stats['monthlyCompletedOrders'] as int? ?? 0,
      totalCompletedOrders: stats['totalCompletedOrders'] as int? ?? 0,
      monthLabel: stats['monthLabel'] as String? ?? '',
      history: earnings
          .whereType<Map<String, dynamic>>()
          .map(DriverEarningEntry.fromJson)
          .toList(),
    );
  }
}

class DriverEarningEntry {
  final String id;
  final String pickupAddress;
  final DateTime? completedAt;
  final double amount;

  const DriverEarningEntry({
    required this.id,
    required this.pickupAddress,
    required this.completedAt,
    required this.amount,
  });

  factory DriverEarningEntry.fromJson(Map<String, dynamic> json) {
    final order = json['order'] as Map<String, dynamic>? ?? {};
    final completedAtRaw = json['completed_at'] ?? order['completed_at'];
    return DriverEarningEntry(
      id: (json['id'] as String?) ?? (order['id'] as String?) ?? '',
      pickupAddress: (order['pickup_address'] as String?) ?? '',
      completedAt: completedAtRaw == null
          ? null
          : DateTime.tryParse(completedAtRaw as String),
      amount: (json['amount'] as num? ?? order['price_estimate'] as num? ?? 0)
          .toDouble(),
    );
  }
}
