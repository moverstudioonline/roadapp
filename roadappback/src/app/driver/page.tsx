"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSupabaseRealtimeRefresh } from "@/hooks/useSupabaseRealtimeRefresh";
import { useRouter } from "next/navigation";
import { ActiveOrderPanel, type DriverOrderView } from "@/components/driver/ActiveOrderPanel";
import { DriverBalanceCard } from "@/components/driver/DriverBalanceCard";
import { DriverFleetPanel } from "@/components/driver/DriverFleetPanel";
import { DriverScreenShell } from "@/components/driver/DriverScreenShell";
import { DriverSecurityPanel } from "@/components/driver/DriverSecurityPanel";
import { DriverStationaryLocationPanel } from "@/components/driver/DriverStationaryLocationPanel";
import { DriverStatusToggle } from "@/components/driver/DriverStatusToggle";
import { normalizeDriverPresence, type DriverPresence } from "@/lib/driver/display";
import type { DriverFleetResponse, DriverVehicle } from "@/lib/driver/vehicles";
import {
  ensureBrowserNotificationPermission,
  isBrowserNotificationSupported,
  notifyAssignedOrder,
} from "@/lib/notifications/browser";
import { createClient } from "@/lib/supabase/client";

type Driver = {
  id: string;
  full_name: string;
  phone_number: string;
  status: string;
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
  const [activeOrder, setActiveOrder] = useState<DriverOrderView | null>(null);
  const [presence, setPresence] = useState<DriverPresence>("offline");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [earnings, setEarnings] = useState<Earning[]>([]);
  const [monthlyCompletedOrders, setMonthlyCompletedOrders] = useState(0);
  const [totalCompletedOrders, setTotalCompletedOrders] = useState(0);
  const [monthLabel, setMonthLabel] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [vehicles, setVehicles] = useState<DriverVehicle[]>([]);
  const [activeVehicleId, setActiveVehicleId] = useState<string | null>(null);
  const [fleetBusy, setFleetBusy] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | "unsupported" | "unknown"
  >("unknown");
  const presenceUserChangedAtRef = useRef(0);
  const lastNotifiedOrderIdRef = useRef<string | null>(null);

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/driver/me", {
        credentials: "include",
        cache: "no-store",
      });
      if (res.status === 401) {
        router.push("/driver/login");
        return;
      }

      if (res.status === 404) {
        setError("Няма шофьорски профил за този акаунт. Свържете се с диспечера.");
        return;
      }

      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(body?.error || "Неуспешно зареждане на шофьорския профил.");
        return;
      }

      const data = (await res.json()) as Driver;
      setDriver(data);
      setPresence(normalizeDriverPresence(data?.status));
    } catch (err) {
      console.error(err);
      setError("Неуспешно зареждане на шофьорския профил.");
    }
  };

  const fetchActiveOrder = async () => {
    try {
      const res = await fetch("/api/driver/orders/active");
      if (res.ok) {
        const data = (await res.json()) as DriverOrderView | null;
        setActiveOrder(data || null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchFleet = async () => {
    try {
      const res = await fetch("/api/driver/vehicles");
      if (!res.ok) {
        return;
      }

      const data = (await res.json()) as DriverFleetResponse;
      setVehicles(data.vehicles || []);
      setActiveVehicleId(data.active_vehicle_id ?? null);
    } catch (err) {
      console.error("Failed to fetch fleet:", err);
    }
  };

  const fetchEarnings = async () => {
    try {
      const res = await fetch("/api/driver/earnings");
      if (res.ok) {
        const data = (await res.json()) as {
          earnings?: Earning[];
          stats?: {
            monthlyCompletedOrders?: number;
            totalCompletedOrders?: number;
            monthLabel?: string;
          };
        };
        setEarnings(data.earnings || []);
        setMonthlyCompletedOrders(data.stats?.monthlyCompletedOrders || 0);
        setTotalCompletedOrders(data.stats?.totalCompletedOrders || 0);
        setMonthLabel(data.stats?.monthLabel || "");
      }
    } catch (err) {
      console.error("Failed to fetch earnings:", err);
    }
  };

  const refreshDriverState = useCallback(() => {
    void fetchActiveOrder();
    if (!document.hidden) {
      void fetchProfile();
    }
  }, []);

  const realtimeTables = useMemo(
    () =>
      driver?.id
        ? [{ table: "orders" as const, filter: `driver_id=eq.${driver.id}` }]
        : [],
    [driver?.id]
  );

  useSupabaseRealtimeRefresh(refreshDriverState, realtimeTables, Boolean(driver?.id));

  useEffect(() => {
    if (!isBrowserNotificationSupported()) {
      setNotificationPermission("unsupported");
      return;
    }

    setNotificationPermission(Notification.permission);
  }, []);

  useEffect(() => {
    if (!driver || presence !== "online") {
      return;
    }

    void ensureBrowserNotificationPermission().then((permission) => {
      setNotificationPermission(permission);
    });
  }, [driver, presence]);

  useEffect(() => {
    if (!activeOrder || activeOrder.status !== "assigned") {
      if (!activeOrder) {
        lastNotifiedOrderIdRef.current = null;
      }
      return;
    }

    if (lastNotifiedOrderIdRef.current === activeOrder.id) {
      return;
    }

    lastNotifiedOrderIdRef.current = activeOrder.id;
    notifyAssignedOrder(activeOrder);
  }, [activeOrder]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await Promise.all([fetchProfile(), fetchActiveOrder(), fetchEarnings(), fetchFleet()]);
      setLoading(false);
    };
    void load();

    const refresh = () => {
      refreshDriverState();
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
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/driver/login");
  };

  const syncWebLocation = async (status: DriverPresence) => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      return "Браузърът не поддържа геолокация. Разрешете локацията за сайта или ползвайте мобилното приложение.";
    }

    const coords = await new Promise<{ lat: number; lng: number }>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          if (error.code === error.PERMISSION_DENIED) {
            reject(new Error("Разрешете достъп до локацията в браузъра, за да ви вижда диспечерът."));
            return;
          }

          if (error.code === error.TIMEOUT) {
            reject(new Error("Изчакването на локацията изтече. Опитайте отново."));
            return;
          }

          reject(new Error("Неуспешно определяне на текущата локация."));
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0,
        }
      );
    });

    const res = await fetch("/api/driver/location", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      cache: "no-store",
      body: JSON.stringify({
        lat: coords.lat,
        lng: coords.lng,
        status,
        source: "web",
      }),
    });

    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { error?: string } | null;
      throw new Error(body?.error || "Неуспешно запазване на локацията.");
    }
  };

  const updatePresence = async (status: DriverPresence) => {
    const previousPresence = presence;
    setActionLoading(true);
    setError(null);
    presenceUserChangedAtRef.current = Date.now();
    setPresence(status);

    try {
      const res = await fetch("/api/driver/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        cache: "no-store",
        body: JSON.stringify({ status }),
      });

      const body = (await res.json().catch(() => null)) as
        | (Driver & { error?: string })
        | { error?: string }
        | null;

      if (!res.ok) {
        setPresence(previousPresence);
        setError(body?.error || "Възникна грешка при смяна на статуса");
        return;
      }

      const updatedDriver = body as Driver | null;
      const nextPresence = normalizeDriverPresence(updatedDriver?.status ?? status);
      if (updatedDriver?.status && nextPresence !== status) {
        setError(
          `Заявеният статус е „${status}“, но сървърът върна „${nextPresence}“. Проверете активна поръчка или опреснете страницата.`
        );
      }
      setPresence(nextPresence);
      if (updatedDriver?.id) {
        setDriver(updatedDriver);
      }

      if (status === "online") {
        try {
          await syncWebLocation(nextPresence);
        } catch (locationError) {
          setError(
            locationError instanceof Error
              ? `${locationError.message} Статусът е „Онлайн“, но без координати няма да получавате поръчки.`
              : "Статусът е „Онлайн“, но локацията не беше записана."
          );
        }
      }
    } catch (err) {
      console.error(err);
      setPresence(previousPresence);
      setError("Възникна грешка при смяна на статуса");
    } finally {
      setActionLoading(false);
    }
  };

  const selectVehicle = async (vehicleId: string) => {
    const previousVehicleId = activeVehicleId;
    setFleetBusy(true);
    setError(null);
    setActiveVehicleId(vehicleId);

    try {
      const res = await fetch("/api/driver/vehicles", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vehicle_id: vehicleId }),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error || "Възникна грешка при избор на автомобил.");
      }

      const data = (await res.json()) as DriverFleetResponse;
      setVehicles(data.vehicles || []);
      setActiveVehicleId(data.active_vehicle_id ?? vehicleId);
    } catch (err) {
      setActiveVehicleId(previousVehicleId);
      setError(err instanceof Error ? err.message : "Възникна грешка при избор на автомобил.");
      throw err;
    } finally {
      setFleetBusy(false);
    }
  };

  const createVehicle = async (input: { brand: string; plate: string; capacity_kg: number }) => {
    setFleetBusy(true);
    setError(null);

    try {
      const res = await fetch("/api/driver/vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error || "Възникна грешка при добавяне на автомобил.");
      }

      const data = (await res.json()) as DriverFleetResponse;
      setVehicles(data.vehicles || []);
      setActiveVehicleId(data.active_vehicle_id ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Възникна грешка при добавяне на автомобил.");
      throw err;
    } finally {
      setFleetBusy(false);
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

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0a0a0a] text-slate-400">
        Зареждане...
      </main>
    );
  }

  return (
    <DriverScreenShell onLogout={handleLogout}>
      <DriverStatusToggle
        value={presence}
        disabled={actionLoading}
        onChange={(status) => void updatePresence(status)}
      />
      <DriverStationaryLocationPanel presence={presence} disabled={actionLoading} />
      <DriverFleetPanel
        vehicles={vehicles}
        activeVehicleId={activeVehicleId}
        disabled={fleetBusy}
        onSelect={selectVehicle}
        onCreate={createVehicle}
      />
      <ActiveOrderPanel
        order={activeOrder}
        actionLoading={actionLoading}
        onAccept={() =>
          void runOrderAction(`/api/driver/orders/${activeOrder?.id}/accept`, { method: "POST" })
        }
        onReject={() =>
          void runOrderAction(`/api/driver/orders/${activeOrder?.id}/reject`, { method: "POST" })
        }
        onStartRoute={() =>
          void runOrderAction(`/api/driver/orders/${activeOrder?.id}/status`, {
            method: "POST",
            body: JSON.stringify({ status: "on_route" }),
          })
        }
        onArrive={() =>
          void runOrderAction(`/api/driver/orders/${activeOrder?.id}/status`, {
            method: "POST",
            body: JSON.stringify({ status: "arrived" }),
          })
        }
        onComplete={() =>
          void runOrderAction(`/api/driver/orders/${activeOrder?.id}/status`, {
            method: "POST",
            body: JSON.stringify({ status: "completed" }),
          })
        }
      />
      <DriverBalanceCard
        monthlyCompletedOrders={monthlyCompletedOrders}
        totalCompletedOrders={totalCompletedOrders}
        monthLabel={monthLabel}
        earnings={earnings}
        showHistory={showHistory}
        onToggleHistory={() => setShowHistory((current) => !current)}
      />
      <DriverSecurityPanel />
      {notificationPermission === "denied" ? (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          Браузърът блокира известията. Разрешете ги за този сайт, за да получавате сигнал при нова поръчка.
        </div>
      ) : null}
      {error ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      ) : null}
    </DriverScreenShell>
  );
}
