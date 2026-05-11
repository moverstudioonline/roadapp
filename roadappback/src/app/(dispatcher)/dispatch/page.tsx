"use client";

import { useState, useEffect, useCallback, useMemo, useRef, type FormEvent, type ReactNode } from "react";
import { useSupabaseRealtimeRefresh } from "@/hooks/useSupabaseRealtimeRefresh";

type OrderStatus =
  | "new"
  | "assigned"
  | "in_progress"
  | "completed"
  | "cancelled";

type Order = {
  id: string;
  status: OrderStatus;
  pickup_address: string | null;
  phone: string | null;
  notes: string | null;
  photo_url: string | null;
  driver_id: string | null;
  vehicle_weight_kg: number | null;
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
  in_progress: "В процес",
  completed: "Завършена",
  cancelled: "Отменена",
};

const STATUS_COLORS: Record<OrderStatus, string> = {
  new: "bg-yellow-100 text-yellow-800",
  assigned: "bg-blue-100 text-blue-800",
  in_progress: "bg-purple-100 text-purple-800",
  completed: "bg-teal-100 text-teal-800",
  cancelled: "bg-red-100 text-red-800",
};

const DRIVER_STATUS_COLORS: Record<string, string> = {
  online: "bg-green-100 text-green-800",
  busy: "bg-yellow-100 text-yellow-800",
  offline: "bg-gray-100 text-gray-800",
};

const ACTIVE_ORDER_STATUSES = [
  "assigned",
  "accepted",
  "in_progress",
  "on_route",
  "arrived",
] as const;

function normalizeOrderStatus(status: string) {
  return status.trim().toLowerCase();
}

function isActiveOrderStatus(status: string) {
  return ACTIVE_ORDER_STATUSES.includes(
    normalizeOrderStatus(status) as (typeof ACTIVE_ORDER_STATUSES)[number]
  );
}

function isTerminalOrderStatus(status: string) {
  const normalized = normalizeOrderStatus(status);
  return normalized === "completed" || normalized === "cancelled";
}

function getDriverDisplayStatus(
  driverId: string,
  driverStatus: Driver["status"],
  orders: Order[]
) {
  const hasActiveOrder = orders.some(
    (order) => order.driver_id === driverId && isActiveOrderStatus(order.status)
  );

  if (hasActiveOrder && driverStatus === "online") {
    return "busy" as const;
  }

  return driverStatus;
}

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
  const [transferringOrderId, setTransferringOrderId] = useState<string | null>(null);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [completingOrderId, setCompletingOrderId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [fetchOrdersError, setFetchOrdersError] = useState<string | null>(null);
  const initialTabAppliedRef = useRef(false);

  const applyUpdatedOrderToState = useCallback((updatedOrder: Partial<Order> & { id: string }) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === updatedOrder.id ? { ...order, ...updatedOrder } : order
      )
    );
  }, []);

  const patchOrder = useCallback(async (payload: Record<string, unknown>) => {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const responseBody = await res.json().catch(() => null);
    return { res, responseBody };
  }, []);

  // Fetch orders
  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/orders", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const ordersArray = Array.isArray(data) ? data : [];
        
        // DEBUG: Log all statuses
        console.log("[DEBUG] fetchOrders - Total orders:", ordersArray.length);
        console.log("[DEBUG] fetchOrders - Statuses:", ordersArray.map((o: Order) => ({ id: o.id.slice(0, 8), status: o.status, driver_id: o.driver_id })));
        
        setOrders(ordersArray);
        setFetchOrdersError(null);
      } else {
        const responseBody = await res.json().catch(() => null);
        const errorMsg = responseBody?.error || "Неуспешно зареждане на поръчките";
        setFetchOrdersError(errorMsg);
        console.error("[dispatcher] fetchOrders error:", errorMsg);
      }
    } catch (err) {
      console.error("Failed to fetch orders:", err);
      setFetchOrdersError("Възникна грешка при зареждане на поръчките");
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

  useEffect(() => {
    if (loadingOrders || initialTabAppliedRef.current) return;

    const newCount = orders.filter((o) => normalizeOrderStatus(o.status) === "new").length;
    const activeCount = orders.filter((o) => isActiveOrderStatus(o.status)).length;

    if (newCount === 0 && activeCount > 0) {
      setSelectedTab("active");
    }

    initialTabAppliedRef.current = true;
  }, [loadingOrders, orders]);

  const refreshDashboard = useCallback(() => {
    if (document.hidden) {
      return;
    }
    void fetchOrders();
    void fetchDrivers();
  }, [fetchDrivers, fetchOrders]);

  const realtimeTables = useMemo(
    () => [{ table: "orders" as const }, { table: "drivers" as const }],
    []
  );

  useSupabaseRealtimeRefresh(refreshDashboard, realtimeTables);

  useEffect(() => {
    const refresh = () => {
      refreshDashboard();
    };

    refresh();
    const interval = setInterval(refresh, 60000);
    const handleVisibility = () => {
      if (!document.hidden) {
        refresh();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [refreshDashboard]);

  // Filter orders by tab
  const filteredOrders = orders.filter((order) => {
    if (selectedTab === "new") return normalizeOrderStatus(order.status) === "new";
    if (selectedTab === "active") {
      const isActive = isActiveOrderStatus(order.status);
      if (!isActive) {
        console.log(`[DEBUG] Filtering out non-active order ${order.id.slice(0, 8)}: status="${order.status}" (expected one of: ${ACTIVE_ORDER_STATUSES.join(", ")})`);
      }
      return isActive;
    }
    if (selectedTab === "completed") return normalizeOrderStatus(order.status) === "completed";
    return true;
  });

  // DEBUG: Log filtered results
  console.log(`[DEBUG] filteredOrders for tab="${selectedTab}": ${filteredOrders.length} of ${orders.length} total`);

  // Get online drivers
  const onlineDrivers = drivers.filter((d) => d.status === "online");

  // Filter drivers by load capacity
  const eligibleDrivers = onlineDrivers.filter((driver) => {
    if (!selectedOrder?.vehicle_weight_kg) return true; // no weight = all drivers ok
    if (!driver.max_load_capacity) return true; // no limit set = allow
    return Number(driver.max_load_capacity) * 1000 >= (selectedOrder.vehicle_weight_kg ?? 0);
  });

  const newCount = orders.filter((o) => normalizeOrderStatus(o.status) === "new").length;
  const activeCount = orders.filter((o) => isActiveOrderStatus(o.status)).length;
  const doneCount = orders.filter((o) => normalizeOrderStatus(o.status) === "completed").length;

  const tabItems = [
    {
      id: "new",
      label: "Нови",
      count: newCount,
      accent: "from-amber-500 to-orange-600",
      activeBorder: "border-amber-400",
      activeRing: "ring-amber-200",
    },
    {
      id: "active",
      label: "Активни",
      count: activeCount,
      accent: "from-sky-500 to-blue-600",
      activeBorder: "border-sky-400",
      activeRing: "ring-sky-200",
    },
    {
      id: "completed",
      label: "Завършени",
      count: doneCount,
      accent: "from-emerald-500 to-teal-600",
      activeBorder: "border-emerald-400",
      activeRing: "ring-emerald-200",
    },
  ] as const;

  // Handle assign driver
  const handleAssignDriver = async (driverId: string) => {
    if (!selectedOrder) return;

    try {
      console.log("[dispatcher] assign clicked", {
        orderId: selectedOrder.id,
        currentStatus: selectedOrder.status,
        driverId,
      });

      const { res, responseBody } = await patchOrder({
        orderId: selectedOrder.id,
        driverId,
        status: "assigned",
      });
      console.log("[dispatcher] assign response", {
        ok: res.ok,
        status: res.status,
        returnedStatus: responseBody?.order?.status,
        body: responseBody,
      });

      if (res.ok) {
        if (responseBody?.order) {
          applyUpdatedOrderToState(responseBody.order);
        }
        setShowAssignModal(false);
        setSelectedOrder(null);
        setSelectedTab("active");
        await Promise.all([fetchOrders(), fetchDrivers()]);
      } else {
        alert(responseBody?.error || "Възникна грешка при назначаване на шофьор");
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

    setCancellingOrderId(orderId);
    setActionError(null);
    try {
      console.log("[dispatcher] cancel clicked", { orderId });

      const { res, responseBody } = await patchOrder({
        orderId,
        status: "cancelled",
      });
      console.log("[dispatcher] cancel response", {
        ok: res.ok,
        status: res.status,
        body: responseBody,
      });

      if (res.ok) {
        if (responseBody?.order) {
          applyUpdatedOrderToState(responseBody.order);
        }
        setActionSuccess("Поръчката е успешно отменена");
        setTimeout(() => setActionSuccess(null), 3000);
        await Promise.all([fetchOrders(), fetchDrivers()]);
      } else {
        const errorMsg = responseBody?.error || "Неуспешно анулиране на поръчката";
        setActionError(errorMsg);
        console.error("[dispatcher] cancel error:", errorMsg);
      }
    } catch (err) {
      console.error("Failed to cancel order:", err);
      setActionError("Възникна грешка при анулиране на поръчката");
    } finally {
      setCancellingOrderId(null);
    }
  };

  // Handle complete order
  const handleCompleteOrder = async (orderId: string) => {
    if (!confirm("Сигурни ли сте, че искате да завършите поръчката?")) return;

    setCompletingOrderId(orderId);
    setActionError(null);
    try {
      console.log("[dispatcher] complete clicked", { orderId });

      const { res, responseBody } = await patchOrder({
        orderId,
        status: "completed",
      });
      console.log("[dispatcher] complete response", {
        ok: res.ok,
        status: res.status,
        body: responseBody,
      });

      if (res.ok) {
        if (responseBody?.order) {
          applyUpdatedOrderToState(responseBody.order);
        }
        setActionSuccess("Поръчката е успешно завършена");
        setTimeout(() => setActionSuccess(null), 3000);
        setSelectedTab("completed");
        await Promise.all([fetchOrders(), fetchDrivers()]);
      } else {
        const errorMsg = responseBody?.error || "Неуспешно завършване на поръчката";
        setActionError(errorMsg);
        console.error("[dispatcher] complete error:", errorMsg);
      }
    } catch (err) {
      console.error("Failed to complete order:", err);
      setActionError("Възникна грешка при завършване на поръчката");
    } finally {
      setCompletingOrderId(null);
    }
  };

  // Handle transfer order to next nearest eligible driver
  const handleTransferOrder = async (orderId: string) => {
    if (!confirm("Да прехвърля ли поръчката към следващия най-близък шофьор?")) return;

    setTransferringOrderId(orderId);
    setActionError(null);
    try {
      console.log("[dispatcher] transfer clicked", { orderId });

      const { res, responseBody } = await patchOrder({
        orderId,
        transferToNextNearest: true,
      });
      console.log("[dispatcher] transfer response", {
        ok: res.ok,
        status: res.status,
        body: responseBody,
      });

      if (res.ok) {
        if (responseBody?.order) {
          applyUpdatedOrderToState(responseBody.order);
        }
        setActionSuccess("Поръчката е успешно прехвърлена");
        setTimeout(() => setActionSuccess(null), 3000);
        await Promise.all([fetchOrders(), fetchDrivers()]);
      } else {
        const errorMsg = responseBody?.error || "Неуспешно прехвърляне на поръчката";
        setActionError(errorMsg);
        console.error("[dispatcher] transfer error:", errorMsg);
      }
    } catch (err) {
      console.error("Failed to transfer order:", err);
      setActionError("Възникна грешка при прехвърлянето");
    } finally {
      setTransferringOrderId(null);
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
        const responseBody = await res.json().catch(() => null);
        alert(responseBody?.error || "Възникна грешка при добавяне на шофьора");
      }
    } catch (err) {
      console.error("Failed to add driver:", err);
      alert("Възникна грешка при добавяне на шофьора");
    } finally {
      setAddingDriver(false);
    }
  };

  return (
    <main className="relative min-h-screen max-w-none bg-slate-100 text-slate-900">
      <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.12),_transparent_42%),linear-gradient(180deg,_#f8fafc_0%,_#e2e8f0_100%)]" />
      <DispatchPageContainer>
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
                Live refresh на 60 сек. + realtime.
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
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedTab(item.id)}
                className={`group rounded-[1.5rem] border p-4 text-left shadow-lg transition-all duration-200 ${
                  active
                    ? `border-2 bg-white shadow-xl ring-4 ${item.activeBorder} ${item.activeRing}`
                    : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-xl"
                }`}
              >
                <div className={`inline-flex rounded-full bg-gradient-to-r px-3 py-1 text-xs font-semibold text-white shadow-sm ${item.accent}`}>
                  {item.label}
                </div>
                <div className="mt-4 flex items-end justify-between gap-3">
                  <div>
                    <div className="text-4xl font-black tracking-tight text-slate-950">{item.count}</div>
                    <div className="mt-1 text-sm text-slate-500">Поръчки в момента</div>
                  </div>
                  <div
                    className={`rounded-2xl px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] ${
                      active ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {active ? "Активен филтър" : "Филтър"}
                  </div>
                </div>
              </button>
            );
          })}
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(320px,0.9fr)]">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-xl md:p-6">
            {fetchOrdersError && (
              <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                {fetchOrdersError}
              </div>
            )}
            {actionError && (
              <div className="mb-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                {actionError}
              </div>
            )}
            {actionSuccess && (
              <div className="mb-4 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                {actionSuccess}
              </div>
            )}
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

                    <div className="mt-4 space-y-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        {order.driver ? (
                          <span className="font-semibold text-emerald-700">✓ {order.driver.full_name}</span>
                        ) : (
                          <span className="text-slate-500">Няма назначен шофьор</span>
                        )}

                        {!order.driver && (
                          <button
                            onClick={() => { setSelectedOrder(order); setShowAssignModal(true); }}
                            className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                          >
                            Назначи
                          </button>
                        )}
                      </div>

                      {!isTerminalOrderStatus(order.status) && order.driver_id ? (
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            onClick={() => handleCancelOrder(order.id)}
                            disabled={cancellingOrderId === order.id}
                            className="rounded-lg bg-red-600 px-2 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                          >
                            {cancellingOrderId === order.id ? "Отм..." : "Анулиране"}
                          </button>
                          <button
                            onClick={() => handleCompleteOrder(order.id)}
                            disabled={completingOrderId === order.id}
                            className="rounded-lg bg-emerald-600 px-2 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                          >
                            {completingOrderId === order.id ? "Зав..." : "Завършена"}
                          </button>
                          <button
                            onClick={() => handleTransferOrder(order.id)}
                            disabled={transferringOrderId === order.id}
                            className="rounded-lg bg-indigo-600 px-2 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                          >
                            {transferringOrderId === order.id ? "Прехв..." : "Прехвърляне"}
                          </button>
                        </div>
                      ) : !isTerminalOrderStatus(order.status) ? (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => handleCancelOrder(order.id)}
                            disabled={cancellingOrderId === order.id}
                            className="rounded-lg bg-red-600 px-2 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                          >
                            {cancellingOrderId === order.id ? "Отм..." : "Анулиране"}
                          </button>
                          <button
                            onClick={() => handleCompleteOrder(order.id)}
                            disabled={completingOrderId === order.id}
                            className="rounded-lg bg-emerald-600 px-2 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                          >
                            {completingOrderId === order.id ? "Зав..." : "Завършена"}
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          <aside className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-xl md:p-6">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">Шофьори</h3>
              <div className="text-sm text-slate-500">{drivers.length} общо</div>
            </div>

            {loadingDrivers ? (
              <div className="space-y-3">
                {[0,1,2].map(i => <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100" />)}
              </div>
            ) : (
              <div className="space-y-3">
                {drivers.map((d) => {
                  const displayStatus = getDriverDisplayStatus(d.id, d.status, orders);

                  return (
                  <div key={d.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 shadow-sm">
                    <div>
                      <div className="font-semibold text-slate-900">{d.full_name}</div>
                      <div className="text-sm text-slate-500">{d.phone_number}</div>
                      <div className="mt-1 text-xs text-slate-400">Завършени: {driverStats[d.id] ?? 0}</div>
                    </div>
                    <div className="text-sm">
                      <div className={`inline-flex items-center gap-2 rounded-full px-2 py-1 text-xs font-semibold ${DRIVER_STATUS_COLORS[displayStatus] ?? DRIVER_STATUS_COLORS.online}`}>
                        {displayStatus}
                      </div>
                    </div>
                  </div>
                  );
                })}
              </div>
            )}

            <div className="mt-4">
              <button
                type="button"
                onClick={() => setShowAddDriverModal(true)}
                className="w-full rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Добави шофьор
              </button>
            </div>
          </aside>
        </section>
      </DispatchPageContainer>

      {showAddDriverModal ? (
        <AddDriverModal
          addingDriver={addingDriver}
          newDriverCapacity={newDriverCapacity}
          newDriverEmail={newDriverEmail}
          newDriverName={newDriverName}
          newDriverPhone={newDriverPhone}
          newDriverType={newDriverType}
          onClose={() => setShowAddDriverModal(false)}
          onSubmit={handleAddDriver}
          setNewDriverCapacity={setNewDriverCapacity}
          setNewDriverEmail={setNewDriverEmail}
          setNewDriverName={setNewDriverName}
          setNewDriverPhone={setNewDriverPhone}
          setNewDriverType={setNewDriverType}
        />
      ) : null}

      {showPasswordModal && generatedPassword ? (
        <PasswordModal
          generatedPassword={generatedPassword}
          onClose={() => {
            setShowPasswordModal(false);
            setGeneratedPassword(null);
          }}
        />
      ) : null}

      {showAssignModal && selectedOrder ? (
        <AssignDriverModal
          eligibleDrivers={eligibleDrivers}
          onAssign={handleAssignDriver}
          onClose={() => {
            setShowAssignModal(false);
            setSelectedOrder(null);
          }}
          selectedOrder={selectedOrder}
        />
      ) : null}
    </main>
  );
}

function DispatchPageContainer({ children }: { children: ReactNode }) {
  return <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-4 sm:px-6 lg:px-8">{children}</div>;
}

function AddDriverModal({
  addingDriver,
  newDriverCapacity,
  newDriverEmail,
  newDriverName,
  newDriverPhone,
  newDriverType,
  onClose,
  onSubmit,
  setNewDriverCapacity,
  setNewDriverEmail,
  setNewDriverName,
  setNewDriverPhone,
  setNewDriverType,
}: {
  addingDriver: boolean;
  newDriverCapacity: string;
  newDriverEmail: string;
  newDriverName: string;
  newDriverPhone: string;
  newDriverType: string;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
  setNewDriverCapacity: (value: string) => void;
  setNewDriverEmail: (value: string) => void;
  setNewDriverName: (value: string) => void;
  setNewDriverPhone: (value: string) => void;
  setNewDriverType: (value: string) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
      <AddDriverModalCard
        addingDriver={addingDriver}
        newDriverCapacity={newDriverCapacity}
        newDriverEmail={newDriverEmail}
        newDriverName={newDriverName}
        newDriverPhone={newDriverPhone}
        newDriverType={newDriverType}
        onClose={onClose}
        onSubmit={onSubmit}
        setNewDriverCapacity={setNewDriverCapacity}
        setNewDriverEmail={setNewDriverEmail}
        setNewDriverName={setNewDriverName}
        setNewDriverPhone={setNewDriverPhone}
        setNewDriverType={setNewDriverType}
      />
    </div>
  );
}

function AddDriverModalCard(props: {
  addingDriver: boolean;
  newDriverCapacity: string;
  newDriverEmail: string;
  newDriverName: string;
  newDriverPhone: string;
  newDriverType: string;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
  setNewDriverCapacity: (value: string) => void;
  setNewDriverEmail: (value: string) => void;
  setNewDriverName: (value: string) => void;
  setNewDriverPhone: (value: string) => void;
  setNewDriverType: (value: string) => void;
}) {
  return (
    <div className="w-full max-w-lg rounded-[1.5rem] border border-white/40 bg-white p-6 shadow-2xl">
      <div className="flex items-start justify-between gap-4">
        <AddDriverModalHeader />
        <button
          type="button"
          onClick={props.onClose}
          className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-500 hover:bg-slate-50"
        >
          Затвори
        </button>
      </div>

      <form onSubmit={props.onSubmit} className="mt-5 space-y-4">
        <label className="block text-sm font-medium text-slate-700">
          Име
          <input
            value={props.newDriverName}
            onChange={(event) => props.setNewDriverName(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-900 outline-none ring-emerald-500 focus:ring-2"
            required
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Телефон
          <input
            value={props.newDriverPhone}
            onChange={(event) => props.setNewDriverPhone(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-900 outline-none ring-emerald-500 focus:ring-2"
            required
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Имейл
          <input
            type="email"
            value={props.newDriverEmail}
            onChange={(event) => props.setNewDriverEmail(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-900 outline-none ring-emerald-500 focus:ring-2"
            required
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Тип превозно средство
          <select
            value={props.newDriverType}
            onChange={(event) => props.setNewDriverType(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-900 outline-none ring-emerald-500 focus:ring-2"
          >
            <option value="TRUCK">Камион</option>
            <option value="VAN">Бус</option>
            <option value="TOW">Влекач</option>
          </select>
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Товароносимост (т)
          <input
            type="number"
            min="0"
            value={props.newDriverCapacity}
            onChange={(event) => props.setNewDriverCapacity(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-900 outline-none ring-emerald-500 focus:ring-2"
            placeholder="По избор"
          />
        </label>
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={props.onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Отказ
          </button>
          <button
            type="submit"
            disabled={props.addingDriver}
            className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {props.addingDriver ? "Добавяне..." : "Добави шофьор"}
          </button>
        </div>
      </form>
    </div>
  );
}

function AddDriverModalHeader() {
  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900">Добави шофьор</h2>
      <p className="mt-1 text-sm text-slate-500">Създава акаунт и профил за нов шофьор.</p>
    </div>
  );
}

function PasswordModal({
  generatedPassword,
  onClose,
}: {
  generatedPassword: string;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
      <div className="w-full max-w-md rounded-[1.5rem] border border-white/40 bg-white p-6 shadow-2xl">
        <h2 className="text-xl font-semibold text-slate-900">Временна парола</h2>
        <p className="mt-2 text-sm text-slate-500">
          Предайте паролата на шофьора. При следващ вход може да я смени.
        </p>
        <PasswordValue generatedPassword={generatedPassword} />
        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Затвори
        </button>
      </div>
    </div>
  );
}

function PasswordValue({ generatedPassword }: { generatedPassword: string }) {
  return (
    <div className="mt-4 rounded-xl bg-slate-950 px-4 py-3 text-center font-mono text-lg text-white">
      {generatedPassword}
    </div>
  );
}

function AssignDriverModal({
  eligibleDrivers,
  onAssign,
  onClose,
  selectedOrder,
}: {
  eligibleDrivers: Driver[];
  onAssign: (driverId: string) => void;
  onClose: () => void;
  selectedOrder: Order;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
      <div className="w-full max-w-lg rounded-[1.5rem] border border-white/40 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Назначи шофьор</h2>
            <p className="mt-1 text-sm text-slate-500">{selectedOrder.pickup_address || "Без адрес"}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-500 hover:bg-slate-50"
          >
            Затвори
          </button>
        </div>
        <div className="mt-4 space-y-3">
          {eligibleDrivers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
              Няма онлайн шофьори, които покриват товароносимостта на поръчката.
            </div>
          ) : (
            eligibleDrivers.map((driver) => (
              <button
                key={driver.id}
                type="button"
                onClick={() => onAssign(driver.id)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left transition hover:border-emerald-300 hover:bg-emerald-50"
              >
                <div>
                  <div className="font-semibold text-slate-900">{driver.full_name}</div>
                  <div className="text-sm text-slate-500">{driver.phone_number}</div>
                  {driver.max_load_capacity ? (
                    <div className="mt-1 text-xs text-slate-400">До {driver.max_load_capacity} т</div>
                  ) : null}
                </div>
                <span className="text-sm font-semibold text-emerald-700">Назначи</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
