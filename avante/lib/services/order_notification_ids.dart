class OrderNotificationIds {
  static const newOrderTag = 'driver_new_order';

  static int forOrder(String orderId) => orderId.hashCode & 0x7fffffff;
}
