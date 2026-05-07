"use client";

import { useState } from "react";
import { OrdersList, type Order } from "@/components/dispatch/OrdersList";
import { AssignDriverModal } from "@/components/dispatch/AssignDriverModal";

export default function DispatcherDashboard() {
  const [selectedTab, setSelectedTab] = useState<"new" | "active" | "completed">("new");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const tabs = [
    { key: "new", label: "Нови", filter: "new" },
    { key: "active", label: "Активни", filter: "assigned,on_route,arrived" },
    { key: "completed", label: "Завършени", filter: "completed" },
  ] as const;

  return (
    <main style={{ padding: 24, maxWidth: 1200, margin: "0 auto" }}>
      <h1>Диспечърско табло</h1>

      <div style={{ display: "flex", gap: 8, marginTop: 16, marginBottom: 24 }}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setSelectedTab(tab.key)}
            style={{
              padding: "8px 16px",
              borderRadius: 4,
              border: "none",
              background: selectedTab === tab.key ? "#2563eb" : "#e5e7eb",
              color: selectedTab === tab.key ? "#fff" : "#374151",
              cursor: "pointer",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        <div>
          <h2>Поръчки</h2>
          <OrdersList
            statusFilter={tabs.find((t) => t.key === selectedTab)?.filter || "new"}
            onSelectOrder={selectedTab === "new" ? setSelectedOrder : undefined}
          />
        </div>

        <div>
          <h2>Шофьори</h2>
          <div style={{ padding: 16, background: "#f3f4f6", borderRadius: 8 }}>
            <p style={{ color: "#6b7280" }}>
              Статус на шофьорите ще бъде добавен в следваща версия.
            </p>
          </div>
        </div>
      </div>

      {selectedOrder && (
        <AssignDriverModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onAssigned={() => {
            setSelectedOrder(null);
          }}
        />
      )}
    </main>
  );
}
