"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from 'next/navigation';
import { customerAuthHeaders, ensureCustomerSession } from "@/lib/customer/session";
import { useSupabaseRealtimeRefresh } from "@/hooks/useSupabaseRealtimeRefresh";

const Map = dynamic(() => import("@/components/maps/MapComponent"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center bg-gray-100">
      Зареждане на картата...
    </div>
  )
});

type Status = "form" | "submitting" | "searching" | "assigned" | "failed";

type DriverInfo = {
  full_name: string;
  phone_number: string;
  vehicle_type: string | null;
};

type OrderPollResponse = {
  status?: string;
  driver_id?: string | null;
  driver?: DriverInfo | null;
};

const MAX_DRIVER_SEARCH_ATTEMPTS = 90;
const DRIVER_SEARCH_POLL_MS = 3000;

function isOrderAssigned(data: OrderPollResponse) {
  return (
    data.status === "assigned" ||
    data.status === "in_progress" ||
    data.status === "on_route" ||
    Boolean(data.driver_id)
  );
}

export default function CustomerRequestPage() {
  const router = useRouter();
  const [autoCoords, setAutoCoords] = useState({ lat: 0, lng: 0 }); // GPS detected
  const [manualCoords, setManualCoords] = useState({ lat: 0, lng: 0 }); // User selected
  const [phone, setPhone] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [status, setStatus] = useState<Status>("form");
  const [orderId, setOrderId] = useState<string | null>(null);
  const [driverInfo, setDriverInfo] = useState<DriverInfo | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [gpsStatus, setGpsStatus] = useState<"loading" | "granted" | "denied" | "unavailable">("loading");
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    void ensureCustomerSession()
      .then(() => {
        setAuthReady(true);
        setAuthError(null);
      })
      .catch((error) => {
        setAuthError(
          error instanceof Error
            ? error.message
            : "Неуспешен вход за клиентска заявка."
        );
      });
  }, []);

  // Auto-detect location on page load
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setAutoCoords({ lat: latitude, lng: longitude });
          setManualCoords({ lat: latitude, lng: longitude }); // Default to auto
          setGpsStatus("granted");
        },
        (error) => {
          console.error("Geolocation error:", error);
          setGpsStatus(error.code === 1 ? "denied" : "unavailable");
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    } else {
      setGpsStatus("unavailable");
    }
  }, []);

  const applyAssignedOrder = useCallback((data: OrderPollResponse) => {
    if (data.driver) {
      setDriverInfo({
        full_name: data.driver.full_name,
        phone_number: data.driver.phone_number,
        vehicle_type: data.driver.vehicle_type,
      });
    }
    setStatus("assigned");
  }, []);

  const checkOrderAssignment = useCallback(
    async (targetOrderId = orderId): Promise<boolean> => {
      if (!targetOrderId) {
        return false;
      }

      try {
        const session = await ensureCustomerSession();
        const res = await fetch(`/api/orders?id=${targetOrderId}`, {
          headers: customerAuthHeaders(session),
          credentials: "include",
        });

        if (!res.ok) {
          return false;
        }

        const data = (await res.json()) as OrderPollResponse;
        if (isOrderAssigned(data)) {
          applyAssignedOrder(data);
          return true;
        }
      } catch (err) {
        console.error(err);
      }

      return false;
    },
    [applyAssignedOrder, orderId]
  );

  const realtimeTables = useMemo(
    () =>
      orderId
        ? [{ table: "orders" as const, filter: `id=eq.${orderId}` }]
        : [],
    [orderId]
  );

  useSupabaseRealtimeRefresh(
    () => {
      void checkOrderAssignment();
    },
    realtimeTables,
    status === "searching" && Boolean(orderId)
  );

  const pollForDriver = useCallback(
    async (attempts: number, targetOrderId: string) => {
      if (attempts >= MAX_DRIVER_SEARCH_ATTEMPTS) {
        setStatus("failed");
        return;
      }

      const assigned = await checkOrderAssignment(targetOrderId);
      if (assigned) {
        return;
      }

      window.setTimeout(() => {
        void pollForDriver(attempts + 1, targetOrderId);
      }, DRIVER_SEARCH_POLL_MS);
    },
    [checkOrderAssignment]
  );

  useEffect(() => {
    if (status !== "searching" || !orderId) {
      return;
    }

    void checkOrderAssignment(orderId);
  }, [status, orderId, checkOrderAssignment]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate phone
    if (!phone || phone.trim().length < 6) {
      alert("Моля, въведете валиден телефонен номер");
      return;
    }

    // Validate weight
    if (!weightKg || parseFloat(weightKg) <= 0) {
      alert("Моля, въведете тегло на превозното средство");
      return;
    }

    // Validate coordinates
    if (!manualCoords.lat || !manualCoords.lng) {
      alert("Моля, изчакайте да се определи местоположението или маркирайте на картата");
      return;
    }

    setStatus("submitting");
    setSubmitError(null);

    try {
      const session = await ensureCustomerSession();
      const authHeaders = customerAuthHeaders(session);

      // 1. Upload photo if present
      let photoUrl = null;
      if (photo) {
        const formData = new FormData();
        formData.append("file", photo);
        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          photoUrl = uploadData.url;
        }
      }

      // 2. Create order with PENDING status (sending both auto and manual coords)
      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        credentials: "include",
        body: JSON.stringify({
          lat: manualCoords.lat,
          lng: manualCoords.lng,
          address: `${manualCoords.lat.toFixed(5)}, ${manualCoords.lng.toFixed(5)}`,
          auto_detected_lat: autoCoords.lat || null,
          auto_detected_lng: autoCoords.lng || null,
          location_manually_adjusted: autoCoords.lat !== manualCoords.lat || autoCoords.lng !== manualCoords.lng,
          vehicle_weight_kg: parseFloat(weightKg) || null,
          description: description,
          photo_url: photoUrl,
          phone: phone,
        }),
      });

      if (!orderRes.ok) {
        const errorData = (await orderRes.json().catch(() => null)) as { error?: string } | null;
        throw new Error(errorData?.error || "Неуспешно създаване на заявката");
      }

      const orderData = await orderRes.json();
      const createdOrder = (orderData.order ?? orderData) as OrderPollResponse & {
        id?: string;
      };
      const newOrderId = createdOrder.id || orderData.id;
      if (!newOrderId) {
        throw new Error("No order ID in response");
      }
      setOrderId(newOrderId);

      if (isOrderAssigned(createdOrder)) {
        applyAssignedOrder(createdOrder);
        return;
      }

      setStatus("searching");
      void pollForDriver(0, newOrderId);
    } catch (err) {
      console.error(err);
      setSubmitError(err instanceof Error ? err.message : "Неуспешно създаване на заявката");
      setStatus("failed");
    }
  };

  if (status === "searching") {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center gap-6">
        <div className="h-16 w-16 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600" />
        <h2 className="text-2xl font-bold">Търсим най-близкия свободен шофьор...</h2>
        <p className="text-gray-600">Това може да отнеме до няколко минути</p>
        {orderId && (
          <div className="rounded-lg bg-gray-100 px-4 py-2">
            Номер на заявка: <strong>{orderId}</strong>
          </div>
        )}
      </main>
    );
  }

  if (status === "assigned") {
    return (
      <main className="mx-auto max-w-md space-y-6 px-4 py-6">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="text-5xl">✅</div>
          <h2 className="text-2xl font-bold">Шофьорът е намерен!</h2>

          {orderId && (
            <div className="w-full rounded-lg bg-emerald-100 px-4 py-3 text-center text-emerald-700">
              Заявка #{orderId}
            </div>
          )}

          {driverInfo && (
            <div className="w-full rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <h3 className="font-semibold">🚗 Ваш шофьор</h3>
              <div className="mt-2 space-y-1 text-sm text-emerald-700">
                <div><strong>{driverInfo.full_name}</strong></div>
                <div>{driverInfo.phone_number}</div>
                {driverInfo.vehicle_type && <div>{driverInfo.vehicle_type}</div>}
              </div>
            </div>
          )}

          <button
            onClick={() => window.location.replace('/track/' + orderId)}
            className="w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            🗺️ Проследи поръчката
          </button>
        </div>
      </main>
    );
  }

  if (status === "failed") {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <div className="text-5xl">❌</div>
        <h2 className="text-2xl font-bold">
          {submitError ? "Заявката не беше изпратена" : "Не намерихме свободен шофьор"}
        </h2>
        <p className="text-gray-600">
          {submitError ?? "Моля, опитайте отново след няколко минути или се обадете на диспечер."}
        </p>
        <button 
          onClick={() => {
            setSubmitError(null);
            setStatus("form");
          }}
          className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
        >
          Нова заявка
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-6">
      <div>
        <h1 className="text-3xl font-bold">Нова заявка за пътна помощ</h1>
        <p className="mt-2 text-gray-600">Попълнете данните и маркирайте местоположението на картата.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div>
          <label className="mb-2 block font-semibold text-gray-700">Телефон *</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="089xxxxxxx"
            required
            className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label className="mb-2 block font-semibold text-gray-700">Тегло на превозното средство (кг) *</label>
          <input
            type="number"
            step="100"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            placeholder="Напр. 2500"
            required
            className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
          <small className="mt-1 block text-gray-500">
            Ако е над 3.5т, ще изпратим тежкотоварен камион
          </small>
        </div>

        <div>
          <label className="mb-2 block font-semibold text-gray-700">Описание на проблема</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Напр. Спукана гума, източена батерия..."
            rows={3}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label className="mb-2 block font-semibold text-gray-700">Снимка (по избор)</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhoto(e.target.files?.[0] || null)}
            className="w-full"
          />
          <small className="mt-1 block text-gray-500">
            Шофьорът ще види снимката преди да приеме заявката
          </small>
        </div>

        <div>
          <label className="mb-2 block font-semibold text-gray-700">Местоположение *</label>
          
          {/* GPS Status */}
          {gpsStatus === "loading" && (
            <div className="mb-2 rounded-lg bg-blue-50 px-4 py-2 text-sm text-blue-700">
              🔍 Определяме вашата локация...
            </div>
          )}
          {gpsStatus === "denied" && (
            <div className="mb-2 rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-700">
              ⚠️ Нямате разрешено GPS. Моля, маркирайте ръчно на картата.
            </div>
          )}
          
          {/* Coordinates Display */}
          <div className={`mb-2 rounded-lg px-4 py-2 ${manualCoords.lat ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
            {manualCoords.lat ? (
              <>
                <div>📍 Избрани координати: {manualCoords.lat.toFixed(5)}, {manualCoords.lng.toFixed(5)}</div>
                {autoCoords.lat && (autoCoords.lat !== manualCoords.lat || autoCoords.lng !== manualCoords.lng) && (
                  <div className="mt-1 text-xs text-gray-600">
                    (GPS откри: {autoCoords.lat.toFixed(5)}, {autoCoords.lng.toFixed(5)} — коригирано ръчно)
                  </div>
                )}
                {autoCoords.lat && autoCoords.lat === manualCoords.lat && autoCoords.lng === manualCoords.lng && (
                  <div className="mt-1 text-xs font-semibold text-emerald-700">
                    ✓ GPS локация (не е коригирана)
                  </div>
                )}
              </>
            ) : (
              <>Моля, изчакайте GPS или маркирайте на картата 📍</>
            )}
          </div>
          
          <div className="h-80 w-full overflow-hidden rounded-lg border-2 border-gray-200">
            <Map 
              initialPosition={autoCoords.lat ? autoCoords : undefined}
              onLocationSelect={(lat, lng) => setManualCoords({ lat, lng })} 
            />
          </div>
          <small className="mt-2 block text-gray-500">
            Можете да преместите маркера, ако GPS локацията не е точна
          </small>
        </div>

        {authError && (
          <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {authError}
          </div>
        )}

        {!authReady && !authError && (
          <div className="rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-700">
            Подготвяме клиентската сесия...
          </div>
        )}

        <button
          type="submit"
          disabled={status === "submitting" || !authReady || Boolean(authError)}
          className={`w-full rounded-lg px-6 py-3 font-semibold text-white transition ${
            status === "submitting" || !authReady || authError
              ? "cursor-not-allowed bg-gray-400"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {status === "submitting" ? "Изпращане..." : "Изпрати заявка"}
        </button>
      </form>
    </main>
  );
}
