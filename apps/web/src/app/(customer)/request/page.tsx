"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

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

export default function CustomerRequestPage() {
  const [coords, setCoords] = useState({ lat: 0, lng: 0 });

  return (
    <main style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <h1>Нова заявка</h1>
      <p>Маркирай мястото на аварията върху картата.</p>

      <div style={{ padding: 12, borderRadius: 8, background: "#fff8db" }}>
        Координати: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
      </div>

      <div style={{ height: 420, width: "100%", borderRadius: 8, overflow: "hidden" }}>
        <Map onLocationSelect={(lat, lng) => setCoords({ lat, lng })} />
      </div>
    </main>
  );
}
