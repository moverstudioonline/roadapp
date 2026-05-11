"use client";

import { useEffect, useState } from "react";
import type { DriverPresence } from "@/lib/driver/display";

const STORAGE_KEY = "driver.useStationaryLocation";
const STORAGE_COORDS_KEY = "driver.stationaryLocationCoords";

type DriverStationaryLocationPanelProps = {
  presence: DriverPresence;
  disabled?: boolean;
};

type Coordinates = {
  lat: number;
  lng: number;
};

function formatCoordinates(coords: Coordinates) {
  return `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`;
}

function readStoredPreference() {
  if (typeof window === "undefined") {
    return false;
  }

  return window.localStorage.getItem(STORAGE_KEY) === "1";
}

function writeStoredPreference(enabled: boolean) {
  window.localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
}

function readStoredCoordinates(): Coordinates | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.localStorage.getItem(STORAGE_COORDS_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as Coordinates;
    if (typeof parsed.lat !== "number" || typeof parsed.lng !== "number") {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

function writeStoredCoordinates(coords: Coordinates | null) {
  if (coords == null) {
    window.localStorage.removeItem(STORAGE_COORDS_KEY);
    return;
  }

  window.localStorage.setItem(STORAGE_COORDS_KEY, JSON.stringify(coords));
}

async function readCurrentPosition(): Promise<Coordinates> {
  if (!("geolocation" in navigator)) {
    throw new Error("Браузърът не поддържа геолокация.");
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          reject(new Error("Разрешете достъп до локацията в браузъра."));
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
}

async function saveStationaryLocation(coords: Coordinates) {
  const res = await fetch("/api/driver/location", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    cache: "no-store",
    body: JSON.stringify({
      lat: coords.lat,
      lng: coords.lng,
      source: "web",
    }),
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error || "Неуспешно запазване на локацията.");
  }
}

async function clearStationaryTrackingSource() {
  const res = await fetch("/api/driver/location", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    cache: "no-store",
    body: JSON.stringify({ clear_tracking_source: true }),
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error || "Неуспешно изчистване на източника на локацията.");
  }
}

export function DriverStationaryLocationPanel({
  presence,
  disabled,
}: DriverStationaryLocationPanelProps) {
  const [enabled, setEnabled] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [savedCoords, setSavedCoords] = useState<Coordinates | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const storedEnabled = readStoredPreference();
    setEnabled(storedEnabled);
    if (storedEnabled) {
      setSavedCoords(readStoredCoordinates());
    }
  }, []);

  const handleToggle = async (nextEnabled: boolean) => {
    setMessage(null);
    setError(null);

    if (!nextEnabled) {
      setSyncing(true);

      try {
        await clearStationaryTrackingSource();
        writeStoredPreference(false);
        writeStoredCoordinates(null);
        setEnabled(false);
        setSavedCoords(null);
        setMessage("Стационарната локация е изключена.");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Възникна грешка при изключване на стационарната локация."
        );
      } finally {
        setSyncing(false);
      }

      return;
    }

    setSyncing(true);

    try {
      const coords = await readCurrentPosition();
      await saveStationaryLocation(coords);
      writeStoredPreference(true);
      writeStoredCoordinates(coords);
      setEnabled(true);
      setSavedCoords(coords);
      setMessage(`Локацията е запазена (${formatCoordinates(coords)}).`);
    } catch (err) {
      writeStoredPreference(false);
      writeStoredCoordinates(null);
      setEnabled(false);
      setSavedCoords(null);
      setError(err instanceof Error ? err.message : "Възникна грешка при запазване на локацията.");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <section className="rounded-3xl border border-white/10 bg-[#111111] p-5">
      <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Десктоп</div>
      <h2 className="mt-1 text-lg font-semibold text-white">Стационарна локация</h2>
      <p className="mt-2 text-sm text-slate-400">
        На компютър можете да запазите текущата позиция в базата, без мобилно проследяване.
      </p>

      <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
        <input
          type="checkbox"
          className="mt-1 h-4 w-4 rounded border-white/20 bg-[#0a0a0a] text-[#06d001] focus:ring-[#06d001]/40"
          checked={enabled}
          disabled={disabled || syncing}
          onChange={(event) => void handleToggle(event.target.checked)}
        />
        <span className="text-sm text-slate-200">
          <span className="font-semibold text-white">Ползвай стационарна локация</span>
          <span className="mt-1 block text-slate-400">
            При отметка текущата локация се записва към шофьорския профил.
          </span>
        </span>
      </label>

      {syncing ? <div className="mt-3 text-sm text-slate-400">Записване на локацията...</div> : null}
      {savedCoords ? (
        <div className="mt-3 text-sm text-[#7dff6a]">Активна точка: {formatCoordinates(savedCoords)}</div>
      ) : null}
      {message ? <div className="mt-3 text-sm text-[#7dff6a]">{message}</div> : null}
      {error ? <div className="mt-3 text-sm text-red-300">{error}</div> : null}
    </section>
  );
}
