"use client";

import { useState } from "react";
import {
  findActiveVehicle,
  formatVehicleCapacity,
  type DriverVehicle,
} from "@/lib/driver/vehicles";

type DriverFleetPanelProps = {
  vehicles: DriverVehicle[];
  activeVehicleId: string | null;
  disabled?: boolean;
  onSelect: (vehicleId: string) => Promise<void>;
  onCreate: (input: { brand: string; plate: string; capacity_kg: number }) => Promise<void>;
};

export function DriverFleetPanel({
  vehicles,
  activeVehicleId,
  disabled,
  onSelect,
  onCreate,
}: DriverFleetPanelProps) {
  const [brand, setBrand] = useState("");
  const [plate, setPlate] = useState("");
  const [capacityKg, setCapacityKg] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [selectingId, setSelectingId] = useState<string | null>(null);
  const [selectError, setSelectError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const activeVehicle = findActiveVehicle(vehicles, activeVehicleId);

  const handleSelect = async (vehicleId: string) => {
    if (vehicleId === activeVehicleId) {
      return;
    }

    setSelectError(null);
    setSelectingId(vehicleId);

    try {
      await onSelect(vehicleId);
    } catch (error) {
      setSelectError(error instanceof Error ? error.message : "Възникна грешка при избор на автомобил.");
    } finally {
      setSelectingId(null);
    }
  };

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const capacity = Number(capacityKg.replace(",", "."));
    if (!brand.trim()) {
      setFormError("Въведете марка.");
      return;
    }

    if (!plate.trim()) {
      setFormError("Въведете регистрационен номер.");
      return;
    }

    if (!Number.isFinite(capacity) || capacity <= 0) {
      setFormError("Въведете валидна товароносимост в килограми.");
      return;
    }

    setSubmitting(true);
    try {
      await onCreate({
        brand: brand.trim(),
        plate: plate.trim().toUpperCase(),
        capacity_kg: capacity,
      });
      setBrand("");
      setPlate("");
      setCapacityKg("");
      setShowAddForm(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Възникна грешка при добавяне.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-3xl border border-white/10 bg-[#111111] p-5">
      <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Автопарк</div>
      <h2 className="mt-1 text-lg font-semibold text-white">Избери автомобил</h2>
      <p className="mt-2 text-sm text-slate-400">
        Избери активен автомобил от списъка. Нов камион се добавя от бутона по-долу.
      </p>

      {selectError ? <div className="mt-4 text-sm text-red-300">{selectError}</div> : null}

      <div className="mt-5">
        {activeVehicle ? (
          <ActiveVehicleSummary vehicle={activeVehicle} />
        ) : vehicles.length > 0 ? (
          <div className="rounded-2xl border border-[#f7a000]/40 bg-[#f7a000]/10 px-4 py-3 text-sm text-[#ffd27a]">
            Няма избран активен автомобил. Изберете камион от списъка по-долу.
          </div>
        ) : null}
      </div>

      <div className="mt-5 space-y-3">
        {vehicles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 px-4 py-4 text-sm text-slate-500">
            Все още няма въведени автомобили.
          </div>
        ) : (
          vehicles.map((vehicle) => {
            const selected = vehicle.id === activeVehicleId;
            const isSelecting = selectingId === vehicle.id;

            return (
              <button
                key={vehicle.id}
                type="button"
                disabled={disabled || submitting || Boolean(selectingId)}
                onClick={() => void handleSelect(vehicle.id)}
                className={`w-full rounded-2xl border px-4 py-4 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  selected
                    ? "border-[#06d001] bg-[#06d001]/20 shadow-[0_0_0_1px_rgba(6,208,1,0.35)]"
                    : "border-white/10 bg-black/20 hover:border-white/20"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <VehicleSummary vehicle={vehicle} selected={selected} />
                  {selected ? (
                    <span className="rounded-full border border-[#06d001] bg-[#06d001]/20 px-2 py-1 text-xs font-semibold text-[#b8ff9f]">
                      Активен
                    </span>
                  ) : isSelecting ? (
                    <span className="rounded-full border border-white/10 px-2 py-1 text-xs font-semibold text-slate-300">
                      Избор...
                    </span>
                  ) : (
                    <span className="rounded-full border border-white/10 px-2 py-1 text-xs font-semibold text-slate-400">
                      Избери
                    </span>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>

      <div className="mt-6 border-t border-white/10 pt-5">
        <button
          type="button"
          onClick={() => {
            setShowAddForm((current) => !current);
            setFormError(null);
          }}
          className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm font-semibold text-white transition hover:border-[#06d001]/30"
        >
          {showAddForm ? "Скрий формата" : "Добави нов автомобил"}
        </button>

        {showAddForm ? (
          <form onSubmit={handleCreate} className="mt-4 space-y-3">
            <label className="block text-sm text-slate-300">
              Марка
              <input
                value={brand}
                onChange={(event) => setBrand(event.target.value)}
                placeholder="Mercedes"
                className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-[#06d001]/40"
              />
            </label>
            <label className="block text-sm text-slate-300">
              Регистрационен номер
              <input
                value={plate}
                onChange={(event) => setPlate(event.target.value.toUpperCase())}
                placeholder="CA1234AB"
                className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-[#06d001]/40"
              />
            </label>
            <label className="block text-sm text-slate-300">
              Товароносимост (кг)
              <input
                value={capacityKg}
                onChange={(event) => setCapacityKg(event.target.value)}
                placeholder="3500"
                inputMode="decimal"
                className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-[#06d001]/40"
              />
            </label>
            {formError ? <div className="text-sm text-red-300">{formError}</div> : null}
            <button
              type="submit"
              disabled={disabled || submitting}
              className="w-full rounded-2xl bg-[#06d001] px-4 py-3 text-sm font-semibold text-[#0a0a0a] transition hover:bg-[#08f001] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Добавяне..." : "Запази автомобила"}
            </button>
          </form>
        ) : null}
      </div>
    </section>
  );
}

function ActiveVehicleSummary({ vehicle }: { vehicle: DriverVehicle }) {
  return (
    <div className="rounded-2xl border border-[#06d001] bg-[#06d001]/15 px-4 py-4 shadow-[0_0_0_1px_rgba(6,208,1,0.35)]">
      <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b8ff9f]">
        Активен автомобил
      </div>
      <div className="mt-2 text-lg font-semibold text-white">{vehicle.brand}</div>
      <div className="mt-1 text-sm text-slate-200">
        {vehicle.plate} · {formatVehicleCapacity(vehicle)}
      </div>
    </div>
  );
}

function VehicleSummary({ vehicle, selected }: { vehicle: DriverVehicle; selected: boolean }) {
  return (
    <div>
      <div className={`text-base font-semibold ${selected ? "text-white" : "text-slate-100"}`}>
        {vehicle.brand}
      </div>
      <div className={`mt-1 text-sm ${selected ? "text-slate-200" : "text-slate-400"}`}>
        {vehicle.plate} · {formatVehicleCapacity(vehicle)}
      </div>
    </div>
  );
}
