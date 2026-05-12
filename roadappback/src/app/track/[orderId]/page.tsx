"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSupabaseRealtimeRefresh } from "@/hooks/useSupabaseRealtimeRefresh";
import { useParams } from "next/navigation";

const Map = dynamic(() => import("@/components/maps/MapComponent"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        display: "grid",
        placeItems: "center",
        height: "100%",
        width: "100%",
        background: "#f3f4f6",
        fontSize: 14
      }}
    >
      Зареждане на картата...
    </div>
  )
});

type OrderStatus =
  | "new"
  | "assigned"
  | "in_progress"
  | "on_route"
  | "arrived"
  | "completed"
  | "cancelled";

type OrderData = {
  id?: string;
  orderId?: string;
  status: OrderStatus;
  pickup_address: string;
  driver_id: string | null;
  driver?: {
    full_name: string;
    phone_number: string;
    vehicle_type: string | null;
    current_lat: number | null;
    current_lng: number | null;
    last_seen_at?: string | null;
    status?: string | null;
    location_source?: "app" | "web" | null;
  };
  live?: boolean;
  tracking_available?: boolean;
  tracking_unavailable_reason?: string | null;
  created_at: string;
  updated_at: string;
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  new: "Нова заявка",
  assigned: "Назначен шофьор",
  in_progress: "В процес",
  on_route: "В движение",
  arrived: "Пристигнал",
  completed: "Завършена",
  cancelled: "Отменена"
};

const STATUS_COLORS: Record<OrderStatus, { bg: string; text: string; border: string }> = {
  new: { bg: "#fef3c7", text: "#b45309", border: "#fcd34d" },
  assigned: { bg: "#dbeafe", text: "#1e40af", border: "#93c5fd" },
  in_progress: { bg: "#e9d5ff", text: "#6b21a8", border: "#d8b4fe" },
  on_route: { bg: "#dbeafe", text: "#1d4ed8", border: "#93c5fd" },
  arrived: { bg: "#fef3c7", text: "#b45309", border: "#fcd34d" },
  completed: { bg: "#ccfbf1", text: "#134e4a", border: "#99f6e4" },
  cancelled: { bg: "#fee2e2", text: "#991b1b", border: "#fca5a5" }
};

const CUSTOMER_PROGRESS_STATUSES: OrderStatus[] = [
  "new",
  "assigned",
  "in_progress",
  "completed",
];

function getCustomerProgressIndex(status: OrderStatus): number {
  if (status === "completed") {
    return CUSTOMER_PROGRESS_STATUSES.indexOf("completed");
  }
  if (
    status === "in_progress" ||
    status === "on_route" ||
    status === "arrived"
  ) {
    return CUSTOMER_PROGRESS_STATUSES.indexOf("in_progress");
  }

  const index = CUSTOMER_PROGRESS_STATUSES.indexOf(status);
  return index >= 0 ? index : 0;
}

export default function TrackingPage() {
  const params = useParams();
  const orderId = params?.orderId as string;
  
  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Replace history entry so browser Back won't go to the form
  useEffect(() => {
    try {
      window.history.replaceState(null, '', window.location.href);
    } catch (e) {
      // ignore
    }
  }, []);

  // Fetch order data
  const fetchOrder = async () => {
    if (!orderId) return;

    try {
      const res = await fetch(`/api/track/${orderId}?_=${Date.now()}`, {
        cache: "no-store",
        headers: {
          Pragma: "no-cache",
          "Cache-Control": "no-cache",
        },
      });
      if (!res.ok) {
        throw new Error("Поръчката не е намерена");
      }
      const data = (await res.json()) as OrderData;
      setOrder({
        id: data.id ?? data.orderId,
        status: data.status,
        pickup_address: data.pickup_address,
        driver_id: data.driver?.id ?? null,
        driver: data.driver ?? undefined,
        created_at: data.created_at ?? data.updated_at,
        updated_at: data.updated_at ?? new Date().toISOString(),
        live: data.live,
        tracking_available: data.tracking_available,
        tracking_unavailable_reason: data.tracking_unavailable_reason,
      });
      setLastUpdate(new Date());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Възникна грешка при зареждане");
    } finally {
      setLoading(false);
    }
  };

  const refreshTracking = useCallback(() => {
    if (document.hidden) {
      return;
    }
    void fetchOrder();
  }, [orderId]);

  const realtimeTables = useMemo(
    () =>
      orderId
        ? [{ table: "orders" as const, filter: `id=eq.${orderId}` }]
        : [],
    [orderId]
  );

  useSupabaseRealtimeRefresh(refreshTracking, realtimeTables, Boolean(orderId));

  // Initial fetch
  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  useEffect(() => {
    const liveStatuses = new Set(["assigned", "in_progress", "on_route", "arrived"]);
    const intervalMs =
      order?.live || (order && liveStatuses.has(order.status)) ? 8000 : 30000;
    const refresh = () => {
      refreshTracking();
    };

    refresh();
    const interval = setInterval(refresh, intervalMs);
    const handleVisibility = () => {
      if (!document.hidden) {
        void fetchOrder();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [orderId, order?.status, order?.live, refreshTracking]);

  if (loading) {
    return (
      <main style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "center", justifyContent: "center", minHeight: "100vh", padding: 16 }}>
        <div style={{ 
          width: 48, 
          height: 48, 
          border: "4px solid #e5e7eb", 
          borderTop: "4px solid #2563eb", 
          borderRadius: "50%", 
          animation: "spin 1s linear infinite" 
        }} />
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
        <h2>Зареждане на поръчката...</h2>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "center", justifyContent: "center", minHeight: "100vh", padding: 16 }}>
        <div style={{ fontSize: 48 }}>❌</div>
        <h2>Грешка</h2>
        <p>{error || "Не може да се зареди поръчката"}</p>
      </main>
    );
  }

  // Status progression
  const statusOrder = CUSTOMER_PROGRESS_STATUSES;
  const currentIndex = getCustomerProgressIndex(order.status);
  const isCompleted = order.status === "completed";
  const isCancelled = order.status === "cancelled";

  const statusColors = STATUS_COLORS[order.status] || STATUS_COLORS.new;

  return (
    <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#f9fafb" }}>
      {/* Header */}
      <div style={{ background: "white", padding: 16, borderBottom: "1px solid #e5e7eb", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>Поръчка #{order.id}</h1>
        <p style={{ margin: "4px 0 0 0", color: "#6b7280", fontSize: 14 }}>
          Обновено: {lastUpdate.toLocaleTimeString("bg-BG")}
        </p>
        
      </div>

      {/* Status Bar */}
      <div style={{ padding: 16, background: "white", marginBottom: 16 }}>
        <div style={{
          padding: 12,
          background: statusColors.bg,
          border: `2px solid ${statusColors.border}`,
          borderRadius: 8,
          color: statusColors.text,
          fontWeight: 600,
          textAlign: "center",
          marginBottom: 16
        }}>
          {STATUS_LABELS[order.status]}
        </div>

        {!isCancelled && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative", marginBottom: 8 }}>
            {statusOrder.map((status, idx) => (
              <div key={status} style={{ display: "flex", alignItems: "center", flex: 1 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    background: idx <= currentIndex ? "#10b981" : "#e5e7eb",
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 600,
                    fontSize: 14,
                    position: "relative",
                    zIndex: 2
                  }}
                >
                  {idx < currentIndex ? "✓" : idx + 1}
                </div>
                {idx < statusOrder.length - 1 && (
                  <div
                    style={{
                      flex: 1,
                      height: 2,
                      background: idx < currentIndex ? "#10b981" : "#e5e7eb",
                      margin: "0 4px"
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        )}

        <div style={{ display: "flex", gap: 4, fontSize: 12, color: "#6b7280", justifyContent: "space-between" }}>
          <span>Нова</span>
          <span>Назначена</span>
          <span>В процес</span>
          <span>Завършена</span>
        </div>
      </div>

      {/* Driver Info */}
      {order.driver && (
        <div style={{ padding: 16, background: "white", marginBottom: 16, marginLeft: 16, marginRight: 16, borderRadius: 8, border: "1px solid #e5e7eb" }}>
          <h2 style={{ margin: "0 0 12px 0", fontSize: 16, fontWeight: 600 }}>Информация за шофьора</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
            <a
              href={`tel:${order.driver.phone_number}`}
              style={{
                padding: "14px 20px",
                background: "#10b981",
                color: "white",
                border: "none",
                borderRadius: 12,
                cursor: "pointer",
                textDecoration: "none",
                fontWeight: 700,
                fontSize: 16
              }}
            >
              📞 Обади се на шофьора
            </a>

            <div style={{ width: "100%", display: "flex", justifyContent: "space-between", marginTop: 8 }}>
              <span style={{ color: "#6b7280" }}>Име:</span>
              <span style={{ fontWeight: 600 }}>{order.driver.full_name}</span>
            </div>

            {order.driver.vehicle_type && (
              <div style={{ width: "100%", display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#6b7280" }}>Тип камион:</span>
                <span style={{ fontWeight: 600 }}>{order.driver.vehicle_type}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Map */}
      {order.driver && order.tracking_available === false ? (
        <div style={{ padding: 16, background: "#fff7ed", marginBottom: 16, marginLeft: 16, marginRight: 16, borderRadius: 8, border: "1px solid #fdba74" }}>
          <h2 style={{ margin: "0 0 8px 0", fontSize: 16, fontWeight: 600, color: "#9a3412" }}>
            Проследяване на шофьора
          </h2>
          <p style={{ margin: 0, color: "#9a3412", lineHeight: 1.5 }}>
            {order.tracking_unavailable_reason ??
              "Проследяването не е налично при избрания шофьор."}
          </p>
        </div>
      ) : null}
      {order.tracking_available !== false &&
      order.driver?.current_lat &&
      order.driver?.current_lng ? (
        <div style={{ flex: 1, padding: 16, background: "white", marginBottom: 16, marginLeft: 16, marginRight: 16, borderRadius: 8, border: "1px solid #e5e7eb", minHeight: 300 }}>
          <h2 style={{ margin: "0 0 12px 0", fontSize: 16, fontWeight: 600 }}>Местоположение на шофьора</h2>
          <div style={{ height: 300, borderRadius: 8, overflow: "hidden", border: "1px solid #e5e7eb" }}>
            <DriverMap 
              driverLat={order.driver.current_lat}
              driverLng={order.driver.current_lng}
            />
          </div>
        </div>
      ) : null}

      {/* Order Details */}
      <div style={{ padding: 16, background: "white", marginBottom: 16, marginLeft: 16, marginRight: 16, borderRadius: 8, border: "1px solid #e5e7eb" }}>
        <h2 style={{ margin: "0 0 12px 0", fontSize: 16, fontWeight: 600 }}>Детайли на поръчката</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "#6b7280" }}>Статус:</span>
            <span style={{ fontWeight: 600 }}>{STATUS_LABELS[order.status]}</span>
          </div>
          {order.pickup_address && (
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#6b7280" }}>Адрес на пикап:</span>
              <span style={{ fontWeight: 600, textAlign: "right" }}>{order.pickup_address}</span>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "#6b7280" }}>Начало:</span>
            <span style={{ fontWeight: 600 }}>{new Date(order.created_at).toLocaleString("bg-BG")}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "#6b7280" }}>Последно обновление:</span>
            <span style={{ fontWeight: 600 }}>{new Date(order.updated_at).toLocaleString("bg-BG")}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ padding: 16, textAlign: "center", color: "#6b7280", fontSize: 12 }}>
        <p>
          {order?.live
            ? "Местоположението се обновява на всеки 8 секунди + realtime."
            : "Страницата се обновява на всеки 30 секунди + realtime."}
        </p>
      </div>
    </main>
  );
}

// Map component using Leaflet directly
type DriverMapProps = {
  driverLat: number;
  driverLng: number;
};

function DriverMap({ driverLat, driverLng }: DriverMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    const container = mapRef.current;
    if (!container) return;

    // Import Leaflet dynamically
    import("leaflet").then((L) => {
      // Initialize map if not already done
      if (!mapInstanceRef.current) {
        const map = L.map(container).setView([driverLat, driverLng], 15);
        
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 19
        }).addTo(map);

        // Add marker for driver
        const driverIcon = L.icon({
          iconUrl: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%231f2937'%3E%3Cpath d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z'/%3E%3C/svg%3E",
          iconSize: [32, 32],
          iconAnchor: [16, 32],
          popupAnchor: [0, -32]
        });

        L.marker([driverLat, driverLng], { icon: driverIcon })
          .addTo(map)
          .bindPopup("🚗 Шофьор");

        mapInstanceRef.current = map;
      } else {
        // Update existing map center and marker
        mapInstanceRef.current.setView([driverLat, driverLng], 15);
        // Clear existing markers
        mapInstanceRef.current.eachLayer((layer: any) => {
          if (layer instanceof L.Marker) {
            mapInstanceRef.current.removeLayer(layer);
          }
        });
        // Add updated marker
        const driverIcon = L.icon({
          iconUrl: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%231f2937'%3E%3Cpath d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z'/%3E%3C/svg%3E",
          iconSize: [32, 32],
          iconAnchor: [16, 32],
          popupAnchor: [0, -32]
        });
        L.marker([driverLat, driverLng], { icon: driverIcon })
          .addTo(mapInstanceRef.current)
          .bindPopup("🚗 Шофьор");
      }
    }).catch(err => {
      console.error("Failed to load Leaflet:", err);
    });

    return () => {
      // Don't destroy map on unmount to preserve state
    };
  }, [driverLat, driverLng]);

  return <div ref={mapRef} style={{ width: "100%", height: "100%", borderRadius: 8 }} />;
}
