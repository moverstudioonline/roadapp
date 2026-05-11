"use client";

import { useState } from "react";
import { ActiveOrderPanel, type DriverOrderView } from "@/components/driver/ActiveOrderPanel";
import { DriverBalanceCard } from "@/components/driver/DriverBalanceCard";
import { DriverFleetPanel } from "@/components/driver/DriverFleetPanel";
import { DriverScreenShell } from "@/components/driver/DriverScreenShell";
import { DriverStatusToggle } from "@/components/driver/DriverStatusToggle";
import { normalizeDriverPresence, type DriverPresence } from "@/lib/driver/display";
import type { DriverVehicle } from "@/lib/driver/vehicles";

const mockOrder: DriverOrderView = {
  id: "preview-order",
  status: "assigned",
  pickup_address: "бул. Витоша 89, София",
  pickup_lat: 42.6895,
  pickup_lng: 23.3189,
  phone: "+359 88 123 4567",
  vehicle_weight_kg: 1850,
  photo_url: "https://images.unsplash.com/photo-1489824904134-891ab64532f1?auto=format&fit=crop&w=900&q=80",
  notes: "Колата не пали. Клиентът е на паркинга отзад.",
};

const initialVehicles: DriverVehicle[] = [
  {
    id: "vehicle-1",
    driver_id: "driver-preview",
    brand: "Mercedes Actros",
    plate: "CA1234AB",
    capacity_kg: 3500,
  },
  {
    id: "vehicle-2",
    driver_id: "driver-preview",
    brand: "MAN TGL",
    plate: "CB5678CD",
    capacity_kg: 2800,
  },
];

const mockEarnings = [
  {
    id: "earning-1",
    amount: 42.5,
    status: "paid",
    completed_at: "2026-05-10T18:20:00.000Z",
    order: {
      pickup_address: "ул. Граф Игнатиев 12, София",
      completed_at: "2026-05-10T18:20:00.000Z",
    },
  },
  {
    id: "earning-2",
    amount: 36,
    status: "pending",
    completed_at: "2026-05-09T11:05:00.000Z",
    order: {
      pickup_address: "ж.к. Люлин 7, София",
      completed_at: "2026-05-09T11:05:00.000Z",
    },
  },
];

export default function DriverPreviewPage() {
  const [presence, setPresence] = useState<DriverPresence>("online");
  const [order, setOrder] = useState<DriverOrderView | null>(mockOrder);
  const [showHistory, setShowHistory] = useState(false);
  const [vehicles, setVehicles] = useState<DriverVehicle[]>(initialVehicles);
  const [activeVehicleId, setActiveVehicleId] = useState<string | null>("vehicle-1");

  return (
    <DriverScreenShell driverName="Иван Петров" preview>
      <DriverStatusToggle value={presence} onChange={setPresence} />
      <DriverFleetPanel
        vehicles={vehicles}
        activeVehicleId={activeVehicleId}
        onSelect={async (vehicleId) => {
          setActiveVehicleId(vehicleId);
        }}
        onCreate={async (input) => {
          const nextVehicle: DriverVehicle = {
            id: `vehicle-${Date.now()}`,
            driver_id: "driver-preview",
            brand: input.brand,
            plate: input.plate,
            capacity_kg: input.capacity_kg,
          };
          setVehicles((current) => [...current, nextVehicle]);
          setActiveVehicleId(nextVehicle.id);
        }}
      />
      <ActiveOrderPanel
        order={order}
        onAccept={() => setOrder((current) => (current ? { ...current, status: "in_progress" } : current))}
        onReject={() => setOrder(null)}
        onStartRoute={() => setOrder((current) => (current ? { ...current, status: "on_route" } : current))}
        onArrive={() => setOrder((current) => (current ? { ...current, status: "arrived" } : current))}
        onComplete={() => setOrder(null)}
      />
      <DriverBalanceCard
        monthlyCompletedOrders={2}
        totalCompletedOrders={12}
        monthLabel="май 2026 г."
        earnings={mockEarnings}
        showHistory={showHistory}
        onToggleHistory={() => setShowHistory((current) => !current)}
      />
      <div className="rounded-2xl border border-white/10 bg-[#111111] px-4 py-3 text-sm text-slate-400">
        Текущ статус: {normalizeDriverPresence(presence)}
      </div>
    </DriverScreenShell>
  );
}
