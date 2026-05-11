export type DriverVehicle = {
  id: string;
  driver_id: string;
  brand: string;
  plate: string;
  capacity_kg: number | null;
  type?: string | null;
  capacity?: string | null;
  created_at?: string;
};

export type DriverFleetResponse = {
  vehicles: DriverVehicle[];
  active_vehicle_id: string | null;
};

export function normalizeVehicle(row: Record<string, unknown>): DriverVehicle {
  const brand =
    (typeof row.brand === "string" && row.brand.trim()) ||
    (typeof row.type === "string" && row.type.trim()) ||
    "Без марка";

  const capacityKg =
    typeof row.capacity_kg === "number"
      ? row.capacity_kg
      : typeof row.capacity_kg === "string" && row.capacity_kg.trim()
        ? Number(row.capacity_kg)
        : typeof row.capacity === "string" && row.capacity.trim()
          ? Number(row.capacity)
          : null;

  return {
    id: String(row.id),
    driver_id: String(row.driver_id),
    brand,
    plate: String(row.plate ?? ""),
    capacity_kg: Number.isFinite(capacityKg) ? capacityKg : null,
    type: typeof row.type === "string" ? row.type : null,
    capacity: typeof row.capacity === "string" ? row.capacity : null,
    created_at: typeof row.created_at === "string" ? row.created_at : undefined,
  };
}

export function formatVehicleCapacity(vehicle: DriverVehicle) {
  if (vehicle.capacity_kg != null) {
    return `${vehicle.capacity_kg} кг`;
  }

  if (vehicle.capacity) {
    return vehicle.capacity;
  }

  return "—";
}

export function findActiveVehicle(
  vehicles: DriverVehicle[],
  activeVehicleId: string | null | undefined
) {
  if (!activeVehicleId) {
    return null;
  }

  return vehicles.find((vehicle) => vehicle.id === activeVehicleId) ?? null;
}
