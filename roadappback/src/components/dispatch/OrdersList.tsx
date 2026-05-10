"use client";

import { useEffect, useState } from "react";

export type Order = {
  id: string;
  status: "new" | "assigned" | "accepted" | "in_progress" | "active" | "on_route" | "arrived" | "completed" | "cancelled";
  pickup_address: string;
  pickup_lat: number;
  pickup_lng: number;
  customer?: { full_name: string; phone: string };
  driver?: { full_name: string; phone: string };
  created_at: string;
  eta_minutes?: number;
};

export type OrdersListProps = {
  statusFilter?: string;
  onSelectOrder?: (order: Order) => void;
  refreshInterval?: number;
};

export function OrdersList({
  statusFilter = "new",
  onSelectOrder,
  refreshInterval = 5000,
}: OrdersListProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchOrders() {
    try {
      const res = await fetch(`/api/orders?status=${statusFilter}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setOrders(data.orders || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, refreshInterval);
    return () => clearInterval(interval);
  }, [statusFilter, refreshInterval]);

  if (loading) return <div>Зареждане на поръчки...</div>;
  if (error) return <div style={{ color: "red" }}>Грешка: {error}</div>;

  const statusLabels: Record<string, string> = {
    new: "Нова",
    assigned: "Назначена",
    accepted: "Приета",
    in_progress: "В процес",
    active: "Активна",
    on_route: "В път",
    arrived: "На място",
    completed: "Завършена",
    cancelled: "Отказана",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {orders.length === 0 ? (
        <div style={{ padding: 20, textAlign: "center", color: "#666" }}>
          Няма поръчки
        </div>
      ) : (
        orders.map((order) => (
          <div
            key={order.id}
            onClick={() => onSelectOrder?.(order)}
            style={{
              padding: 16,
              borderRadius: 8,
              border: "1px solid #e5e7eb",
              cursor: onSelectOrder ? "pointer" : "default",
              background: order.status === "new" ? "#fef3c7" : "#fff",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong>#{order.id.slice(0, 8)}</strong>
              <span
                style={{
                  padding: "4px 8px",
                  borderRadius: 4,
                  fontSize: 12,
                  background:
                    order.status === "new"
                      ? "#fbbf24"
                      : order.status === "completed"
                      ? "#10b981"
                      : "#60a5fa",
                  color: order.status === "new" ? "#000" : "#fff",
                }}
              >
                {statusLabels[order.status] || order.status}
              </span>
            </div>
            <div style={{ marginTop: 8, fontSize: 14, color: "#374151" }}>
              {order.pickup_address}
            </div>
            {order.customer && (
              <div style={{ marginTop: 4, fontSize: 12, color: "#6b7280" }}>
                Клиент: {order.customer.full_name} ({order.customer.phone})
              </div>
            )}
            {order.driver && (
              <div style={{ marginTop: 4, fontSize: 12, color: "#6b7280" }}>
                Шофьор: {order.driver.full_name}
              </div>
            )}
            {order.eta_minutes && (
              <div style={{ marginTop: 4, fontSize: 12, color: "#059669" }}>
                ETA: {order.eta_minutes} мин
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
