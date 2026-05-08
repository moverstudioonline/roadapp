"use client";

import { useState, useEffect, useCallback } from "react";

type OrderStatus = "new" | "assigned" | "on_route" | "arrived" | "completed" | "cancelled";

type Order = {
  id: string;
  status: OrderStatus;
  pickup_address: string | null;
  phone: string | null;
  notes: string | null;
  photo_url: string | null;
  driver_id: string | null;
  driver?: {
    full_name: string;
    phone_number: string;
    vehicle_type: string | null;
  } | null;
  created_at: string;
};

type Driver = {
  id: string;
  full_name: string;
  phone_number: string;
  status: "online" | "busy" | "offline";
  vehicle_type: string | null;
  max_load_capacity: number | null;
  created_at: string;
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  new: "Нова",
  assigned: "Назначена",
  on_route: "В пътя",
  arrived: "Пристигнала",
  completed: "Завършена",
  cancelled: "Отменена",
};

const STATUS_COLORS: Record<OrderStatus, string> = {
  new: "bg-yellow-100 text-yellow-800",
  assigned: "bg-blue-100 text-blue-800",
  on_route: "bg-purple-100 text-purple-800",
  arrived: "bg-green-100 text-green-800",
  completed: "bg-teal-100 text-teal-800",
  cancelled: "bg-red-100 text-red-800",
};

const DRIVER_STATUS_COLORS: Record<string, string> = {
  online: "bg-green-100 text-green-800",
  busy: "bg-yellow-100 text-yellow-800",
  offline: "bg-gray-100 text-gray-800",
};

export default function DispatcherDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingDrivers, setLoadingDrivers] = useState(true);
  const [selectedTab, setSelectedTab] = useState<"new" | "active" | "completed">("new");
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showAddDriverModal, setShowAddDriverModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);
  const [newDriverName, setNewDriverName] = useState("");
  const [newDriverPhone, setNewDriverPhone] = useState("");
  const [newDriverType, setNewDriverType] = useState("TRUCK");
  const [newDriverCapacity, setNewDriverCapacity] = useState("");
  const [addingDriver, setAddingDriver] = useState(false);

  // Fetch orders
  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/orders", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setOrders(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  // Fetch drivers
  const fetchDrivers = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/drivers", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setDrivers(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Failed to fetch drivers:", err);
    } finally {
      setLoadingDrivers(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchOrders();
    fetchDrivers();
  }, [fetchOrders, fetchDrivers]);

  // Auto-refresh every 15 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchOrders();
    }, 15000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  // Filter orders by tab
  const filteredOrders = orders.filter((order) => {
    if (selectedTab === "new") return order.status === "new";
    if (selectedTab === "active") return ["assigned", "on_route", "arrived"].includes(order.status);
    if (selectedTab === "completed") return order.status === "completed";
    return true;
  });

  // Get online drivers
  const onlineDrivers = drivers.filter((d) => d.status === "online");

  // Handle assign driver
  const handleAssignDriver = async (driverId: string) => {
    if (!selectedOrder) return;

    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: selectedOrder.id,
          driverId,
        }),
      });

      if (res.ok) {
        setShowAssignModal(false);
        setSelectedOrder(null);
        await fetchOrders();
      }
    } catch (err) {
      console.error("Failed to assign driver:", err);
    }
  };

  // Handle cancel order
  const handleCancelOrder = async (orderId: string) => {
    if (!confirm("Сигурни ли сте, че искате да отмените поръчката?")) return;

    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          status: "cancelled",
        }),
      });

      if (res.ok) {
        await fetchOrders();
      }
    } catch (err) {
      console.error("Failed to cancel order:", err);
    }
  };

  // Handle add driver
  const handleAddDriver = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newDriverName || !newDriverPhone || !newDriverType) {
      alert("Моля, попълнете всички полета");
      return;
    }

    setAddingDriver(true);

    try {
      const res = await fetch("/api/admin/drivers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: newDriverName,
          phone_number: newDriverPhone,
          vehicle_type: newDriverType,
          max_load_capacity: newDriverCapacity ? parseInt(newDriverCapacity) : null,
        }),
      });

      if (res.ok) {
        const { generatedPassword: pwd } = await res.json();
        setGeneratedPassword(pwd);
        setShowPasswordModal(true);
        setNewDriverName("");
        setNewDriverPhone("");
        setNewDriverType("TRUCK");
        setNewDriverCapacity("");
        setShowAddDriverModal(false);
        await fetchDrivers();
      } else {
        alert("Възникна грешка при добавяне на шофьора");
      }
    } catch (err) {
      console.error("Failed to add driver:", err);
      alert("Възникна грешка при добавяне на шофьора");
    } finally {
      setAddingDriver(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Диспечърско табло</h1>

        {/* Tabs */}
        <div className="flex gap-3 mb-6 border-b border-gray-200">
          {[
            { key: "new" as const, label: "Нови" },
            { key: "active" as const, label: "Активни" },
            { key: "completed" as const, label: "Завършени" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setSelectedTab(tab.key)}
              className={`px-4 py-2 font-medium border-b-2 transition ${
                selectedTab === tab.key
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-600 hover:text-gray-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Orders Column */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Поръчки</h2>

            {loadingOrders ? (
              <div className="text-center py-8 text-gray-500">Зареждане...</div>
            ) : filteredOrders.length === 0 ? (
              <div className="text-center py-8 text-gray-500">Няма поръчки</div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                  >
                    <div className="flex flex-col gap-3">
                      {/* Header */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="text-sm font-mono text-gray-500">#{order.id}</div>
                          <div className="text-base font-semibold text-gray-900">
                            {order.pickup_address || "Без адрес"}
                          </div>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${STATUS_COLORS[order.status]}`}>
                          {STATUS_LABELS[order.status]}
                        </div>
                      </div>

                      {/* Details */}
                      <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                        <div>
                          <span className="text-gray-500">Телефон:</span> {order.phone || "—"}
                        </div>
                        <div>
                          <span className="text-gray-500">Време:</span>{" "}
                          {new Date(order.created_at).toLocaleTimeString("bg-BG", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>

                      {/* Driver Info */}
                      {order.driver ? (
                        <div className="bg-blue-50 p-2 rounded border border-blue-200 text-sm">
                          <div className="font-medium text-blue-900">{order.driver.full_name}</div>
                          <div className="text-blue-800">{order.driver.phone_number}</div>
                          {order.driver.vehicle_type && (
                            <div className="text-blue-700">{order.driver.vehicle_type}</div>
                          )}
                        </div>
                      ) : order.status === "new" ? (
                        <div className="bg-red-50 p-2 rounded border border-red-200 text-sm font-medium text-red-800">
                          ❌ Без шофьор
                        </div>
                      ) : null}

                      {/* Notes */}
                      {order.notes && (
                        <div className="text-sm text-gray-700 bg-gray-50 p-2 rounded">
                          {order.notes}
                        </div>
                      )}

                      {/* Actions */}
                      {!["completed", "cancelled"].includes(order.status) && (
                        <div className="flex gap-2 pt-2 border-t border-gray-200">
                          <button
                            onClick={() => {
                              setSelectedOrder(order);
                              setShowAssignModal(true);
                            }}
                            className="flex-1 px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium text-sm"
                          >
                            Смени шофьор
                          </button>
                          <button
                            onClick={() => handleCancelOrder(order.id)}
                            className="flex-1 px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 font-medium text-sm"
                          >
                            Анулирай
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Drivers Column */}
          <div className="lg:col-span-1">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Шофьори</h2>
              <button
                onClick={() => setShowAddDriverModal(true)}
                className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 font-medium text-sm"
              >
                ➕ Добави
              </button>
            </div>

            {loadingDrivers ? (
              <div className="text-center py-8 text-gray-500">Зареждане...</div>
            ) : drivers.length === 0 ? (
              <div className="text-center py-8 text-gray-500">Няма шофьори</div>
            ) : (
              <div className="space-y-2">
                {drivers.map((driver) => (
                  <div
                    key={driver.id}
                    className="bg-white border border-gray-200 rounded-lg p-3 text-sm"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="font-medium text-gray-900">{driver.full_name}</div>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${DRIVER_STATUS_COLORS[driver.status]}`}>
                        {driver.status === "online" ? "🟢 Онлайн" : driver.status === "busy" ? "🟡 Зает" : "⚫ Офлайн"}
                      </div>
                    </div>
                    <div className="text-gray-600">{driver.phone_number}</div>
                    {driver.vehicle_type && (
                      <div className="text-gray-500 text-xs mt-1">{driver.vehicle_type}</div>
                    )}
                    {driver.max_load_capacity && (
                      <div className="text-gray-500 text-xs">
                        Товароносимост: {driver.max_load_capacity} кг
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Assign Driver Modal */}
      {showAssignModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Избери онлайн шофьор</h3>

            {onlineDrivers.length === 0 ? (
              <div className="py-4 text-center text-gray-500">Няма онлайн шофьори</div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto mb-4">
                {onlineDrivers.map((driver) => (
                  <button
                    key={driver.id}
                    onClick={() => handleAssignDriver(driver.id)}
                    className="w-full p-3 text-left border border-gray-300 rounded hover:bg-blue-50 transition"
                  >
                    <div className="font-medium text-gray-900">{driver.full_name}</div>
                    <div className="text-sm text-gray-600">{driver.phone_number}</div>
                    {driver.vehicle_type && (
                      <div className="text-sm text-gray-500">{driver.vehicle_type}</div>
                    )}
                  </button>
                ))}
              </div>
            )}

            <button
              onClick={() => setShowAssignModal(false)}
              className="w-full px-4 py-2 bg-gray-300 text-gray-900 rounded hover:bg-gray-400 font-medium"
            >
              Затвори
            </button>
          </div>
        </div>
      )}

      {/* Add Driver Modal */}
      {showAddDriverModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Добави нов шофьор</h3>

            <form onSubmit={handleAddDriver} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Име *
                </label>
                <input
                  type="text"
                  value={newDriverName}
                  onChange={(e) => setNewDriverName(e.target.value)}
                  placeholder="Иван Петров"
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Телефон *
                </label>
                <input
                  type="tel"
                  value={newDriverPhone}
                  onChange={(e) => setNewDriverPhone(e.target.value)}
                  placeholder="089xxxxxxx"
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Тип превозно средство *
                </label>
                <select
                  value={newDriverType}
                  onChange={(e) => setNewDriverType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
                  required
                >
                  <option value="TRUCK">Камион</option>
                  <option value="VAN">Минибус</option>
                  <option value="CAR">Кола</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Товароносимост (кг)
                </label>
                <input
                  type="number"
                  value={newDriverCapacity}
                  onChange={(e) => setNewDriverCapacity(e.target.value)}
                  placeholder="5000"
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-gray-200">
                <button
                  type="submit"
                  disabled={addingDriver}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-medium disabled:opacity-50"
                >
                  {addingDriver ? "Добавяне..." : "Добави"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddDriverModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-300 text-gray-900 rounded hover:bg-gray-400 font-medium"
                >
                  Затвори
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Password Modal */}
      {showPasswordModal && generatedPassword && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-2">✅ Шофьор добавен успешно!</h3>
            <p className="text-gray-600 mb-4">
              Запази тази парола — няма да се покаже отново:
            </p>

            <div className="bg-yellow-50 border border-yellow-300 rounded p-4 mb-4">
              <div className="font-mono text-lg font-bold text-yellow-900 text-center">
                {generatedPassword}
              </div>
            </div>

            <p className="text-sm text-gray-600 mb-4">
              Шофьорът може да се влогва със своя телефонния номер и тази парола.
            </p>

            <button
              onClick={() => {
                setShowPasswordModal(false);
                setGeneratedPassword(null);
              }}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium"
            >
              Разбрано
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
