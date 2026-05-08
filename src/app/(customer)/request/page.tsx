"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';

const Map = dynamic(() => import("@/components/maps/MapComponent"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        display: "grid",
        placeItems: "center",
        height: "100%",
        width: "100%",
        background: "#f3f4f6"
      }}
    >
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
  const [gpsStatus, setGpsStatus] = useState<"loading" | "granted" | "denied" | "unavailable">("loading");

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCoords.lat || !manualCoords.lng) {
      alert("Моля, изчакайте да се определи местоположението или маркирайте на картата");
      return;
    }

    setStatus("submitting");

    try {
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
        headers: { "Content-Type": "application/json" },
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
        throw new Error("Failed to create order");
      }

      const orderData = await orderRes.json();
      const newOrderId = orderData.order?.id || orderData.id;
      if (!newOrderId) {
        throw new Error("No order ID in response");
      }
      setOrderId(newOrderId);
      setStatus("searching");

      // 3. Start automatic driver search (60 second polling)
      pollForDriver(newOrderId);
    } catch (err) {
      console.error(err);
      setStatus("failed");
    }
  };

  const pollForDriver = async (id: string, attempts = 0) => {
    if (attempts > 12) { // 60 seconds total (5s * 12)
      setStatus("failed");
      return;
    }

    try {
      const res = await fetch(`/api/orders?id=${id}`);
      const data = await res.json();
      
      if (data.status === "assigned" || data.status === "on_route" || data.driver_id) {
        if (data.driver) {
          setDriverInfo({
            full_name: data.driver.full_name,
            phone_number: data.driver.phone_number,
            vehicle_type: data.driver.vehicle_type
          });
        }
        setStatus("assigned");
        return;
      }

      // Continue polling
      setTimeout(() => pollForDriver(id, attempts + 1), 5000);
    } catch (err) {
      setTimeout(() => pollForDriver(id, attempts + 1), 5000);
    }
  };

  if (status === "searching") {
    return (
      <main style={{ display: "flex", flexDirection: "column", gap: 24, alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
        <div style={{ 
          width: 60, 
          height: 60, 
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
        <h2>Търсим най-близкия свободен шофьор...</h2>
        <p style={{ color: "#6b7280" }}>Това може да отнеме до 60 секунди</p>
        {orderId && (
          <div style={{ padding: 12, background: "#f3f4f6", borderRadius: 8 }}>
            Номер на заявка: <strong>{orderId}</strong>
          </div>
        )}
      </main>
    );
  }

  if (status === "assigned") {
    return (
      <main style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "center", justifyContent: "center", minHeight: "60vh", maxWidth: 500, margin: "0 auto", padding: 16 }}>
        <div style={{ fontSize: 48 }}>✅</div>
        <h2>Шофьорът е намерен!</h2>
        
        {driverInfo && (
          <div style={{ width: "100%", padding: 16, background: "#f0f9ff", borderRadius: 12, border: "1px solid #bfdbfe" }}>
            <h3 style={{ marginTop: 0, marginBottom: 8, fontSize: 16, fontWeight: 600 }}>Информация за шофьора:</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div>
                <strong>Име:</strong> {driverInfo.full_name}
              </div>
              <div>
                <strong>Телефон:</strong> {driverInfo.phone_number}
              </div>
              {driverInfo.vehicle_type && (
                <div>
                  <strong>Тип превозно средство:</strong> {driverInfo.vehicle_type}
                </div>
              )}
            </div>
            
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
              <a 
                href={`tel:+359${driverInfo.phone_number.replace(/^0/, '')}`}
                style={{ 
                  padding: "12px 16px", 
                  background: "#10b981", 
                  color: "white", 
                  border: "none", 
                  borderRadius: 8, 
                  cursor: "pointer",
                  textAlign: "center",
                  textDecoration: "none",
                  fontWeight: 500
                }}
              >
                📞 Обади се на шофьора
              </a>
              {orderId && (
                <button
                  onClick={() => router.replace(`/track/${orderId}`)}
                  style={{ 
                    padding: "12px 16px", 
                    background: "#2563eb", 
                    color: "white", 
                    border: "none", 
                    borderRadius: 8, 
                    cursor: "pointer",
                    textAlign: "center",
                    textDecoration: "none",
                    fontWeight: 500
                  }}
                >
                  🗺️ Проследи поръчката
                </button>
              )}
            </div>
          </div>
        )}
        
        {orderId && (
          <div style={{ padding: 12, background: "#dcfce7", borderRadius: 8, color: "#166534" }}>
            Заявка #{orderId} - приета
          </div>
        )}
      </main>
    );
  }

  if (status === "failed") {
    return (
      <main style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
        <div style={{ fontSize: 48 }}>❌</div>
        <h2>Не намерихме свободен шофьор</h2>
        <p>Моля, опитайте отново след няколко минути или се обадете на диспечер.</p>
        <button 
          onClick={() => setStatus("form")}
          style={{ padding: "12px 24px", background: "#2563eb", color: "white", border: "none", borderRadius: 8, cursor: "pointer" }}
        >
          Нова заявка
        </button>
      </main>
    );
  }

  return (
    <main style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 600, margin: "0 auto", padding: 16 }}>
      <h1>Нова заявка за пътна помощ</h1>
      <p>Попълнете данните и маркирайте местоположението на картата.</p>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>Телефон *</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="089xxxxxxx"
            required
            style={{ width: "100%", padding: 12, borderRadius: 8, border: "1px solid #d1d5db" }}
          />
        </div>

        <div>
          <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>Тегло на превозното средство (кг)</label>
          <input
            type="number"
            step="100"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            placeholder="Напр. 2500"
            style={{ width: "100%", padding: 12, borderRadius: 8, border: "1px solid #d1d5db" }}
          />
          <small style={{ color: "#6b7280" }}>
            Ако е над 3.5т, ще изпратим тежкотоварен камион
          </small>
        </div>

        <div>
          <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>Описание на проблема</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Напр. Спукана гума, източена батерия..."
            rows={3}
            style={{ width: "100%", padding: 12, borderRadius: 8, border: "1px solid #d1d5db", resize: "vertical" }}
          />
        </div>

        <div>
          <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>Снимка (по избор)</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhoto(e.target.files?.[0] || null)}
            style={{ width: "100%", padding: 8 }}
          />
          <small style={{ color: "#6b7280" }}>
            Шофьорът ще види снимката преди да приеме заявката
          </small>
        </div>

        <div>
          <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>Местоположение *</label>
          
          {/* GPS Status */}
          {gpsStatus === "loading" && (
            <div style={{ padding: 8, background: "#dbeafe", borderRadius: 8, marginBottom: 8, fontSize: 14 }}>
              🔍 Определяме вашата локация...
            </div>
          )}
          {gpsStatus === "denied" && (
            <div style={{ padding: 8, background: "#fef3c7", borderRadius: 8, marginBottom: 8, fontSize: 14 }}>
              ⚠️ Нямате разрешено GPS. Моля, маркирайте ръчно на картата.
            </div>
          )}
          
          {/* Coordinates Display */}
          <div style={{ padding: 12, borderRadius: 8, background: manualCoords.lat ? "#dcfce7" : "#fff8db", marginBottom: 8 }}>
            {manualCoords.lat ? (
              <>
                <div>📍 Избрани координати: {manualCoords.lat.toFixed(5)}, {manualCoords.lng.toFixed(5)}</div>
                {autoCoords.lat && (autoCoords.lat !== manualCoords.lat || autoCoords.lng !== manualCoords.lng) && (
                  <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}>
                    (GPS откри: {autoCoords.lat.toFixed(5)}, {autoCoords.lng.toFixed(5)} — коригирано ръчно)
                  </div>
                )}
                {autoCoords.lat && autoCoords.lat === manualCoords.lat && autoCoords.lng === manualCoords.lng && (
                  <div style={{ fontSize: 12, color: "#166534", marginTop: 4 }}>
                    ✓ GPS локация (не е коригирана)
                  </div>
                )}
              </>
            ) : (
              <>Моля, изчакайте GPS или маркирайте на картата 📍</>
            )}
          </div>
          
          <div style={{ height: 320, width: "100%", borderRadius: 8, overflow: "hidden", border: "2px solid #e5e7eb" }}>
            <Map 
              initialPosition={autoCoords.lat ? autoCoords : undefined}
              onLocationSelect={(lat, lng) => setManualCoords({ lat, lng })} 
            />
          </div>
          <small style={{ color: "#6b7280", display: "block", marginTop: 4 }}>
            Можете да преместите маркера, ако GPS локацията не е точна
          </small>
        </div>

        <button
          type="submit"
          disabled={status === "submitting"}
          style={{
            padding: 16,
            background: status === "submitting" ? "#9ca3af" : "#2563eb",
            color: "white",
            border: "none",
            borderRadius: 8,
            cursor: status === "submitting" ? "not-allowed" : "pointer",
            fontSize: 16,
            fontWeight: 600,
          }}
        >
          {status === "submitting" ? "Изпращане..." : "Изпрати заявка"}
        </button>
      </form>
    </main>
  );
}
