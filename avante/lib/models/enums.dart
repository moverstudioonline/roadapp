enum DriverStatus {
  online,
  busy,
  offline,
}

enum OrderStatus {
  assigned,
  inProgress,
  onRoute,
  arrived,
  completed,
  cancelled,
}

extension DriverStatusApi on DriverStatus {
  String get apiValue {
    switch (this) {
      case DriverStatus.online:
        return 'online';
      case DriverStatus.busy:
        return 'busy';
      case DriverStatus.offline:
        return 'offline';
    }
  }

  static DriverStatus fromApi(String? value) {
    switch (value) {
      case 'online':
      case 'available':
        return DriverStatus.online;
      case 'busy':
        return DriverStatus.busy;
      default:
        return DriverStatus.offline;
    }
  }
}

extension OrderStatusApi on OrderStatus {
  String get apiValue {
    switch (this) {
      case OrderStatus.assigned:
        return 'assigned';
      case OrderStatus.inProgress:
        return 'in_progress';
      case OrderStatus.onRoute:
        return 'on_route';
      case OrderStatus.arrived:
        return 'arrived';
      case OrderStatus.completed:
        return 'completed';
      case OrderStatus.cancelled:
        return 'cancelled';
    }
  }

  static OrderStatus fromApi(String? value) {
    switch (value) {
      case 'in_progress':
        return OrderStatus.inProgress;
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
