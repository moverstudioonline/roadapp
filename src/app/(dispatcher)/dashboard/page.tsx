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
  vehicle_weight_tons: number | null;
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
  const [driverStats, setDriverStats] = useState<Record<string, number>>({});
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
  const [newDriverEmail, setNewDriverEmail] = useState("");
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
        
        // Fetch stats for each driver
        if (Array.isArray(data)) {
          const stats: Record<string, number> = {};
          for (const driver of data) {
            const statsRes = await fetch(`/api/admin/drivers/${driver.id}/stats`);
            if (statsRes.ok) {
              const statsData = await statsRes.json();
              stats[driver.id] = statsData.monthly_completed;
            }
          }
          setDriverStats(stats);
        }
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

  // Filter drivers by load capacity
  const eligibleDrivers = onlineDrivers.filter((driver) => {
    if (!selectedOrder?.vehicle_weight_tons) return true; // no weight = all drivers ok
    if (!driver.max_load_capacity) return true; // no limit set = allow
    // Convert tons to kg (1 ton = 1000 kg)
    return driver.max_load_capacity >= selectedOrder.vehicle_weight_tons * 1000;
  });

  const newCount = orders.filter((o) => o.status === "new").length;
  const activeCount = orders.filter((o) => ["assigned", "on_route", "arrived"].includes(o.status)).length;
  const doneCount = orders.filter((o) => o.status === "completed").length;

  const tabItems = [
    { id: "new", label: "Нови", count: newCount, accent: "from-amber-500 to-orange-600" },
    { id: "active", label: "Активни", count: activeCount, accent: "from-sky-500 to-blue-600" },
    { id: "completed", label: "Завършени", count: doneCount, accent: "from-emerald-500 to-teal-600" },
  ] as const;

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

  // Handle reset driver password
  const handleResetPassword = async (driverId: string) => {
    try {
      const res = await fetch(`/api/admin/drivers/${driverId}`, {
        method: "PATCH",
      });

      if (res.ok) {
        const { generatedPassword: pwd } = await res.json();
        setGeneratedPassword(pwd);
        setShowPasswordModal(true);
      } else {
        alert("Възникна грешка при смяна на парола");
      }
    } catch (err) {
      console.error("Failed to reset password:", err);
      alert("Възникна грешка при смяна на парола");
    }
  };

  // Handle delete driver
  const handleDeleteDriver = async (driverId: string) => {
    if (!confirm("Сигурни ли сте, че искате да изтриете този шофьор?")) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/drivers/${driverId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        await fetchDrivers();
      } else {
        alert("Възникна грешка при изтриване на шофьора");
      }
    } catch (err) {
      console.error("Failed to delete driver:", err);
      alert("Възникна грешка при изтриване на шофьора");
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

    if (!newDriverName || !newDriverPhone || !newDriverEmail || !newDriverType) {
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
          email: newDriverEmail,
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
        setNewDriverEmail("");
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
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#1e293b_0,_#0f172a_32%,_#e2e8f0_100%)] text-slate-900">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(15,23,42,0.92),rgba(30,41,59,0.72)_35%,rgba(226,232,240,0.98)_100%)]" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-4 sm:px-6 lg:px-8">
        <header className="rounded-[1.75rem] border border-white/10 bg-slate-950/85 px-5 py-4 text-white shadow-2xl shadow-slate-950/30 backdrop-blur md:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-2xl ring-1 ring-white/10">
                🚛
              </div>
              <div>
                <div className="text-xs uppercase tracking-[0.28em] text-sky-200/70">Road Dispatch</div>
                <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Диспечърско табло</h1>
                <p className="mt-1 text-sm text-slate-300">Управление на поръчки, шофьори и назначения в реално време</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-sm">
              <div className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-slate-200">
                Нови: <span className="font-semibold text-white">{newCount}</span>
              </div>
              <div className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-slate-200">
                Активни: <span className="font-semibold text-white">{activeCount}</span>
              </div>
              <div className="rounded-full border border-white/10 bg-emerald-400/10 px-3 py-2 text-emerald-100">
                Live refresh на 15 сек.
              </div>
            </div>
          </div>
        </header>

        <section className="mt-5 grid gap-4 sm:grid-cols-3">
          {tabItems.map((item) => {
            const active = selectedTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSelectedTab(item.id)}
                className={`group rounded-[1.5rem] border p-4 text-left shadow-lg transition-all duration-200 ${
                  active
                    ? "border-white/60 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.18)]"
                    : "border-white/30 bg-white/70 hover:-translate-y-0.5 hover:bg-white"
                }`}
              >
                <div className={`inline-flex rounded-full bg-gradient-to-r px-3 py-1 text-xs font-semibold text-white ${item.accent}`}>
                  {item.label}
                </div>
                <div className="mt-4 flex items-end justify-between gap-3">
                  <div>
                    <div className="text-4xl font-black tracking-tight text-slate-950">{item.count}</div>
                    <div className="mt-1 text-sm text-slate-500">Поръчки в момента</div>
                  </div>
                  <div className="rounded-2xl bg-slate-950/5 px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    {active ? "Активен филтър" : "Филтър"}
                  </div>
                </div>
              </button>
            );
          })}
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(320px,0.9fr)]">
          <div className="rounded-[2rem] border border-white/40 bg-white/85 p-5 shadow-[0_24px_80px_rgba(15,23,42,0.14)] backdrop-blur md:p-6">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-black tracking-tight text-slate-950">📦 Поръчки</h2>
                <p className="mt-1 text-sm text-slate-500">Избрани според текущия таб</p>
              </div>
              <div className="rounded-full bg-slate-950/5 px-4 py-2 text-sm font-semibold text-slate-700">
                Общо {filteredOrders.length}
              </div>
            </div>

            {loadingOrders ? (
              <div className="grid gap-4 md:grid-cols-2">
                {[0, 1, 2, 3].map((index) => (
                  <div key={index} className="h-44 animate-pulse rounded-[1.5rem] bg-slate-100" />
                ))}
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center text-slate-500">
                Няма поръчки в този филтър
              </div>
            ) : (
              <div className="grid gap-4 xl:grid-cols-2">
                {filteredOrders.map((order) => (
                  <article key={order.id} className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
                    <div className="flex items-start justify-between gap-3">
                      <div className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${STATUS_COLORS[order.status]}`}>
                        {STATUS_LABELS[order.status]}
                      </div>
                      <div className="text-xs text-slate-400">
                        {new Date(order.created_at).toLocaleTimeString("bg-BG", { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>

                    <div className="mt-4 space-y-2">
                      <div className="text-base font-semibold text-slate-900">📍 {order.pickup_address || "Без адрес"}</div>
                      <div className="text-sm text-slate-600">📞 {order.phone || "—"}</div>
                      {order.notes && <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-600">{order.notes}</div>}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm">
                      {order.driver ? (
                        <span className="font-semibold text-emerald-700">✓ {order.driver.full_name}</span>
                      ) : (
                        <span className="font-semibold text-rose-600">✗ Без шофьор</span>
                      )}
                      <span className="text-slate-500">ID {order.id.slice(0, 8)}</span>
                    </div>

                    <div className="mt-4 flex gap-3">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setShowAssignModal(true);
                        }}
                        className="flex-1 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                      >
                        Смени шофьор
                      </button>
                      <button
                        onClick={() => handleCancelOrder(order.id)}
                        className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
                      >
                        Анулирай
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          <aside className="rounded-[2rem] border border-white/40 bg-white/85 p-5 shadow-[0_24px_80px_rgba(15,23,42,0.14)] backdrop-blur md:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-black tracking-tight text-slate-950">🚗 Шофьори</h2>
                <p className="mt-1 text-sm text-slate-500">Онлайн, заети и офлайн статути</p>
              </div>
              <button
                onClick={() => setShowAddDriverModal(true)}
                className="rounded-2xl bg-amber-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-amber-500/20 transition hover:bg-amber-400"
              >
                + Добави
              </button>
            </div>

            {loadingDrivers ? (
              <div className="space-y-3">
                {[0, 1, 2].map((index) => (
                  <div key={index} className="h-24 animate-pulse rounded-[1.25rem] bg-slate-100" />
                ))}
              </div>
            ) : drivers.length === 0 ? (
              <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center text-slate-500">
                Няма шофьори
              </div>
            ) : (
              <div className="space-y-3">
                {drivers.map((driver) => (
                  <div key={driver.id} className="rounded-[1.25rem] border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="font-semibold text-slate-900">{driver.full_name}</div>
                        <div className="mt-1 text-sm text-slate-500">📞 {driver.phone_number}</div>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${DRIVER_STATUS_COLORS[driver.status]}`}>
                        {driver.status === "online" ? "🟢 Онлайн" : driver.status === "busy" ? "🟡 Зает" : "⚫ Офлайн"}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
                      {driver.vehicle_type && <span className="rounded-full bg-slate-100 px-3 py-1">🚛 {driver.vehicle_type}</span>}
                      {driver.max_load_capacity && <span className="rounded-full bg-slate-100 px-3 py-1">⚖️ {driver.max_load_capacity} кг</span>}
                      <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-700">📦 {driverStats[driver.id] ?? 0} тази месец</span>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => handleResetPassword(driver.id)}
                        className="flex-1 rounded-lg bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-200"
                      >
                        🔑 Нова парола
                      </button>
                      <button
                        onClick={() => handleDeleteDriver(driver.id)}
                        className="flex-1 rounded-lg bg-red-100 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-200"
                      >
                        🗑️ Изтрий
                      </button>
                    </div>
                  </div>
                ))}}
              </div>
            )}
          </aside>
        </section>

        {showAssignModal && selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
            <div className="w-full max-w-2xl rounded-[2rem] border border-white/20 bg-white p-6 shadow-2xl shadow-slate-950/30 md:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-black tracking-tight text-slate-950">Избери онлайн шофьор</h3>
                  <p className="mt-1 text-sm text-slate-500">{selectedOrder.pickup_address || "Без адрес"}</p>
                </div>
                <button
                  onClick={() => setShowAssignModal(false)}
                  className="rounded-full bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-200"
                >
                  Затвори
                </button>
              </div>

              {eligibleDrivers.length === 0 ? (
                <div className="mt-6 rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center text-slate-500">
                  {onlineDrivers.length === 0 ? "Няма онлайн шофьори" : `Няма шофьори с достатъчен капацитет за този товар (${selectedOrder.vehicle_weight_tons} т)`}
                </div>
              ) : (
                <div className="mt-6 max-h-[60vh] space-y-3 overflow-y-auto pr-1">
                  {eligibleDrivers.map((driver) => (
                    <button
                      key={driver.id}
                      onClick={() => handleAssignDriver(driver.id)}
                      className="w-full rounded-[1.25rem] border border-slate-200 bg-slate-50 px-4 py-4 text-left transition hover:border-sky-300 hover:bg-sky-50"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="font-semibold text-slate-900">{driver.full_name}</div>
                          <div className="mt-1 text-sm text-slate-500">{driver.phone_number}</div>
                          {driver.vehicle_type && <div className="mt-1 text-xs text-slate-400">{driver.vehicle_type}</div>}
                        </div>
                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">Избери</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {showAddDriverModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
            <div className="w-full max-w-2xl rounded-[2rem] border border-white/20 bg-white p-6 shadow-2xl shadow-slate-950/30 md:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-black tracking-tight text-slate-950">Добави нов шофьор</h3>
                  <p className="mt-1 text-sm text-slate-500">Попълни данните за достъп и превозно средство</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddDriverModal(false)}
                  className="rounded-full bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-200"
                >
                  Затвори
                </button>
              </div>

              <form onSubmit={handleAddDriver} className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="md:col-span-1">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Име *</label>
                  <input
                    type="text"
                    value={newDriverName}
                    onChange={(e) => setNewDriverName(e.target.value)}
                    placeholder="Иван Петров"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white"
                    required
                  />
                </div>

                <div className="md:col-span-1">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Телефон *</label>
                  <input
                    type="tel"
                    value={newDriverPhone}
                    onChange={(e) => setNewDriverPhone(e.target.value)}
                    placeholder="089xxxxxxx"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white"
                    required
                  />
                </div>

                <div className="md:col-span-1">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Имейл *</label>
                  <input
                    type="email"
                    value={newDriverEmail}
                    onChange={(e) => setNewDriverEmail(e.target.value)}
                    placeholder="ivan@gmail.com"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white"
                    required
                  />
                </div>

                <div className="md:col-span-1">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Тип превозно средство *</label>
                  <select
                    value={newDriverType}
                    onChange={(e) => setNewDriverType(e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-sky-400 focus:bg-white"
                    required
                  >
                    <option value="TRUCK">Камион</option>
                    <option value="VAN">Минибус</option>
                    <option value="CAR">Кола</option>
                  </select>
                </div>

                <div className="md:col-span-1">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Товароносимост (кг)</label>
                  <input
                    type="number"
                    value={newDriverCapacity}
                    onChange={(e) => setNewDriverCapacity(e.target.value)}
                    placeholder="5000"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white"
                  />
                </div>

                <div className="md:col-span-2 flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={addingDriver}
                    className="flex-1 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {addingDriver ? "Добавяне..." : "Добави шофьор"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddDriverModal(false)}
                    className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    Отказ
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showPasswordModal && generatedPassword && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-[2rem] border border-white/20 bg-white p-6 shadow-2xl shadow-slate-950/30 md:p-7">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-2xl">✅</div>
                <div>
                  <h3 className="text-2xl font-black tracking-tight text-slate-950">Шофьор добавен успешно</h3>
                  <p className="mt-1 text-sm text-slate-500">Запази паролата, защото няма да се покаже отново</p>
                </div>
              </div>

              <div className="mt-6 rounded-[1.5rem] border border-amber-200 bg-amber-50 px-4 py-5 text-center">
                <div className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">Генерирана парола</div>
                <div className="mt-2 font-mono text-2xl font-black tracking-[0.18em] text-amber-950">{generatedPassword}</div>
              </div>

              <p className="mt-5 text-sm leading-6 text-slate-600">
                Шофьорът може да влезе със своя телефонен номер и тази парола.
              </p>

              <button
                onClick={() => {
                  setShowPasswordModal(false);
                  setGeneratedPassword(null);
                }}
                className="mt-6 w-full rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Разбрано
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
