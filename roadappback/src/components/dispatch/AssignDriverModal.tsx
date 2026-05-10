"use client";

import { useState } from "react";
import type { Order } from "./OrdersList";

export type DriverCandidate = {
  driverId: string;
  fullName: string;
  phone: string;
  distanceKm: number | null;
  vehiclePlate: string | null;
  vehicleType: string | null;
  score: number;
  activeOrdersCount: number;
};

export type AssignDriverModalProps = {
  order: Order;
  onClose: () => void;
  onAssigned: () => void;
};

export function AssignDriverModal({
  order,
  onClose,
  onAssigned,
}: AssignDriverModalProps) {
  const [candidates, setCandidates] = useState<DriverCandidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function findCandidates() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/dispatch/suggest-driver", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pickupLat: order.pickup_lat,
          pickupLng: order.pickup_lng,
          orderId: order.id,
          limit: 5,
        }),
      });
      if (!res.ok) throw new Error("Failed to fetch candidates");
      const data = await res.json();
      setCandidates(data.candidates || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  async function assignDriver(driverId: string) {
    setAssigning(driverId);
    try {
      const res = await fetch("/api/dispatch/assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          driverId,
          notifyDriver: true,
        }),
      });
      if (!res.ok) throw new Error("Failed to assign");
      onAssigned();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Assignment failed");
    } finally {
      setAssigning(null);
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.5)",
        display: "grid",
        placeItems: "center",
        zIndex: 50,
      }}
    >
      <div
        style={{
          background: "#fff",
          padding: 24,
          borderRadius: 8,
          width: "90%",
          maxWidth: 600,
          maxHeight: "80vh",
          overflow: "auto",
        }}
      >
        <h2>Назначаване на шофьор</h2>
        <p style={{ color: "#6b7280", marginBottom: 16 }}>
          {order.pickup_address}
        </p>

        {candidates.length === 0 && !loading && (
          <button
            onClick={findCandidates}
            style={{
              padding: "12px 24px",
              background: "#2563eb",
              color: "#fff",
              border: "none",
              borderRadius: 4,
              cursor: "pointer",
            }}
          >
            Намери шофьори
          </button>
        )}

        {loading && <div>Търсене...</div>}

        {error && <div style={{ color: "red", marginTop: 12 }}>{error}</div>}

        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
          {candidates.map((c) => (
            <div
              key={c.driverId}
              style={{
                padding: 12,
                borderRadius: 4,
                border: "1px solid #e5e7eb",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div style={{ fontWeight: 600 }}>
                  {c.fullName} {c.vehiclePlate && `(${c.vehiclePlate})`}
                </div>
                <div style={{ fontSize: 14, color: "#6b7280" }}>
                  {c.distanceKm?.toFixed(1)} км | {c.vehicleType || "N/A"} |{" "}
                  {c.activeOrdersCount} активни
                </div>
                <div style={{ fontSize: 12, color: "#059669" }}>
                  Score: {c.score.toFixed(1)}
                </div>
              </div>
              <button
                onClick={() => assignDriver(c.driverId)}
                disabled={assigning === c.driverId}
                style={{
                  padding: "8px 16px",
                  background: assigning === c.driverId ? "#9ca3af" : "#10b981",
                  color: "#fff",
                  border: "none",
                  borderRadius: 4,
                  cursor: assigning === c.driverId ? "not-allowed" : "pointer",
                }}
              >
                {assigning === c.driverId ? "..." : "Назначи"}
              </button>
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          style={{
            marginTop: 16,
            padding: "8px 16px",
            background: "transparent",
            border: "1px solid #d1d5db",
            borderRadius: 4,
            cursor: "pointer",
          }}
        >
          Затвори
        </button>
      </div>
    </div>
  );
}
