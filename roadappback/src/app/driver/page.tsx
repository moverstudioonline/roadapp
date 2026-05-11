"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Driver = {
  id: string;
  full_name: string;
  phone_number: string;
  status: string;
};

type Order = {
  id: string;
  status: string;
  pickup_address: string | null;
  phone: string | null;
  vehicle_weight_kg: number | null;
  notes: string | null;
};

type Earning = {
  id: string;
  order_id: string;
  amount: number;
  status: string;
  completed_at: string;
  order: {
    pickup_address: string;
    completed_at: string;
  };
};

export default function DriverDashboardPage() {
  const router = useRouter();
  const supabase = createClient();

  const [driver, setDriver] = useState<Driver | null>(null);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [earnings, setEarnings] = useState<Earning[]>([]);
  const [balance, setBalance] = useState(0);
  const [showHistory, setShowHistory] = useState(false);

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/driver/me");
      if (res.ok) {
        const data = await res.json();
        setDriver(data);
        setIsOnline(data?.status === "online");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchActiveOrder = async () => {
    try {
      const res = await fetch("/api/driver/orders/active");
      if (res.ok) {
        const data = await res.json();
        setActiveOrder(data || null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchEarnings = async () => {
    try {
      const res = await fetch("/api/driver/earnings");
      if (res.ok) {
        const data = await res.json();
        setEarnings(data.earnings || []);
        setBalance(data.balance || 0);
      }
    } catch (err) {
      console.error("Failed to fetch earnings:", err);
    }
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await Promise.all([fetchProfile(), fetchActiveOrder(), fetchEarnings()]);
      setLoading(false);
    };
    load();

    const interval = setInterval(() => {
      void fetchActiveOrder();
      void fetchProfile();
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/driver/login");
  };

  const toggleOnline = async () => {
    setActionLoading(true);
    try {
      const newStatus = isOnline ? "offline" : "online";
      const res = await fetch("/api/driver/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        await fetchProfile();
      } else {
        setError("Възникна грешка при смяна на статуса");
      }
    } catch (err) {
      console.error(err);
      setError("Възникна грешка при смяна на статуса");
    } finally {
      setActionLoading(false);
    }
  };

  const runOrderAction = async (path: string, options?: RequestInit) => {
    if (!activeOrder) return;

    setActionLoading(true);
    setError(null);

    try {
      const res = await fetch(path, {
        cache: "no-store",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...(options?.headers ?? {}),
        },
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(body?.error || "Възникна грешка при действието по поръчката");
        return;
      }

      await Promise.all([fetchActiveOrder(), fetchProfile()]);
    } catch (err) {
      console.error(err);
      setError("Възникна грешка при действието по поръчката");
    } finally {
      setActionLoading(false);
    }
  };

  const acceptOrder = async () => {
    if (!activeOrder) return;
    await runOrderAction(`/api/driver/orders/${activeOrder.id}/accept`, {
      method: "POST",
    });
  };

  const rejectOrder = async () => {
    if (!activeOrder) return;
    await runOrderAction(`/api/driver/orders/${activeOrder.id}/reject`, {
      method: "POST",
    });
  };

  const updateOrderStatus = async (status: string) => {
    if (!activeOrder) return;
    await runOrderAction(`/api/driver/orders/${activeOrder.id}/status`, {
      method: "POST",
      body: JSON.stringify({ status }),
    });
  };

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center text-slate-500">Зареждане...</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-100 to-white px-4 py-6">
      <div className="mx-auto max-w-xl">
        <header className="mb-6 flex items-center justify-between">
          <div>
            <div className="text-sm text-slate-500">Добро утро,</div>
            <h1 className="text-2xl font-bold">{driver?.full_name ?? "Шофьор"} 🚗</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleLogout}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Изход
            </button>
          </div>
        </header>

        <section className="mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={toggleOnline}
              disabled={actionLoading}
              className={`flex-1 rounded-2xl px-4 py-4 text-lg font-semibold transition ${
                isOnline ? "bg-emerald-600 text-white" : "bg-gray-200 text-slate-700"
              }`}
            >
              {isOnline ? "Онлайн" : "Офлайн"}
            </button>
          </div>
        </section>

        <section>
          {activeOrder ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-3 font-semibold text-slate-900">Активна поръчка</div>
              <div className="text-sm text-slate-600">📍 {activeOrder.pickup_address || "Без адрес"}</div>
              <div className="mt-2 text-sm text-slate-600">📞 Клиент: {activeOrder.phone}</div>
              <div className="mt-2 text-sm text-slate-600">⚖️ Тегло: {activeOrder.vehicle_weight_kg ?? "—"} кг</div>
              {activeOrder.notes && <div className="mt-2 text-sm text-slate-600">📝 {activeOrder.notes}</div>}

              <div className="mt-4 flex flex-wrap gap-3">
                {activeOrder.status === "assigned" && (
                  <>
                    <button
                      onClick={acceptOrder}
                      disabled={actionLoading}
                      className="flex-1 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                      Приеми
                    </button>
                    <button
                      onClick={rejectOrder}
                      disabled={actionLoading}
                      className="flex-1 rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                    >
                      Откажи
                    </button>
                  </>
                )}

                {activeOrder.status === "in_progress" && (
                  <button
                    onClick={() => updateOrderStatus("on_route")}
                    disabled={actionLoading}
                    className="flex-1 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    В движение
                  </button>
                )}

                {(activeOrder.status === "on_route" || activeOrder.status === "in_progress") && (
                  <button
                    onClick={() => updateOrderStatus("arrived")}
                    disabled={actionLoading}
                    className="flex-1 rounded-lg bg-amber-600 px-4 py-3 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
                  >
                    Пристигнах
                  </button>
                )}

                {activeOrder.status !== "completed" && activeOrder.status !== "cancelled" && (
                  <button
                    onClick={() => updateOrderStatus("completed")}
                    disabled={actionLoading}
                    className="flex-1 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    Завърши
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center shadow-sm">
              <div className="text-lg font-semibold text-slate-900">Чакаме нова поръчка... 📡</div>
              <div className="mt-3 h-2 w-24 mx-auto animate-pulse rounded-full bg-sky-200" />
            </div>
          )}
        </section>

        {/* Balance Card */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-500">Текуща сметка</div>
              <div className="text-2xl font-bold text-emerald-600">{balance.toFixed(2)} лв.</div>
            </div>
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
            >
              {showHistory ? "Скрий историята" : "Покажи историята"}
            </button>
          </div>
          <div className="mt-2 text-xs text-slate-400">
            Завършени поръчки: {earnings.length}
          </div>
        </section>

        {/* Earnings History */}
        {showHistory && (
          <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 font-semibold text-slate-900">История на поръчките</div>
            {earnings.length === 0 ? (
              <div className="text-center text-sm text-slate-500 py-4">
                Няма завършени поръчки
              </div>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {earnings.map((earning) => (
                  <div
                    key={earning.id}
                    className="flex items-center justify-between rounded-lg bg-slate-50 p-3"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-slate-900 truncate">
                        📍 {earning.order?.pickup_address || "Без адрес"}
                      </div>
                      <div className="text-xs text-slate-500">
                        {new Date(earning.completed_at).toLocaleDateString("bg-BG")}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-emerald-600">
                        +{earning.amount.toFixed(2)} лв.
                      </div>
                      <div className={`text-xs ${
                        earning.status === "paid" ? "text-emerald-600" : "text-amber-600"
                      }`}>
                        {earning.status === "paid" ? "Изплатено" : "Чакащо"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
      </div>
    </main>
  );
}
