"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ActiveOrderPanel, type DriverOrderView } from "@/components/driver/ActiveOrderPanel";
import { DriverBalanceCard } from "@/components/driver/DriverBalanceCard";
import { DriverScreenShell } from "@/components/driver/DriverScreenShell";
import { DriverSecurityPanel } from "@/components/driver/DriverSecurityPanel";
import { DriverStatusToggle } from "@/components/driver/DriverStatusToggle";
import { normalizeDriverPresence, type DriverPresence } from "@/lib/driver/display";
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
  const [balance, setBalance] = useState(0);
  const [showHistory, setShowHistory] = useState(false);

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/driver/me");
      if (res.status === 401) {
        router.push("/driver/login");
        return;
      }

      if (res.status === 404) {
        setError("Няма шофьорски профил за този акаунт. Свържете се с диспечера.");
        return;
      }

      if (res.ok) {
        const data = (await res.json()) as Driver;
        setDriver(data);
        setPresence(normalizeDriverPresence(data?.status));
      }
    } catch (err) {
      console.error(err);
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

  const fetchEarnings = async () => {
    try {
      const res = await fetch("/api/driver/earnings");
      if (res.ok) {
        const data = (await res.json()) as { earnings?: Earning[]; balance?: number };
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
    void load();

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

  const updatePresence = async (status: DriverPresence) => {
    setActionLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/driver/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) {
        setError("Възникна грешка при смяна на статуса");
        return;
      }

      setPresence(status);
      await fetchProfile();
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

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0a0a0a] text-slate-400">
        Зареждане...
      </main>
    );
  }

  return (
    <DriverScreenShell driverName={driver?.full_name ?? "Шофьор"} onLogout={handleLogout}>
      <DriverStatusToggle
        value={presence}
        disabled={actionLoading}
        onChange={(status) => void updatePresence(status)}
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
        balance={balance}
        earnings={earnings}
        showHistory={showHistory}
        onToggleHistory={() => setShowHistory((current) => !current)}
      />
      <DriverSecurityPanel />
      {error ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      ) : null}
    </DriverScreenShell>
  );
}
