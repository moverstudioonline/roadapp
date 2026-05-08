import { createServerSupabaseAdminClient } from "@/lib/supabase/server";

export type DriverCandidate = {
  driverId: string;
  fullName: string;
  phone: string;
  currentLat: number | null;
  currentLng: number | null;
  status: string;
  activeOrdersCount: number;
  lastAssignmentAt: string | null;
  distanceKm: number | null;
  vehiclePlate: string | null;
  vehicleType: string | null;
  score: number;
};

export type SuggestDriversInput = {
  pickupLat: number;
  pickupLng: number;
  vehicleWeightKg?: number | null;  // в килограми
  limit?: number;
};

function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function calculateScore(
  distanceKm: number | null,
  activeOrders: number,
  lastAssignmentMinutes: number | null
): number {
  if (distanceKm == null) return -Infinity;

  // Lower is better for all factors
  const distanceScore = Math.max(0, 50 - distanceKm * 10); // 50 pts at 0km, 0 at 5km
  const loadPenalty = activeOrders * 15; // -15 pts per active order
  const recencyBonus = lastAssignmentMinutes != null
    ? Math.min(20, lastAssignmentMinutes / 30) // up to +20 pts for idle time
    : 10; // bonus for never assigned

  return distanceScore - loadPenalty + recencyBonus;
}

export async function suggestDrivers(
  input: SuggestDriversInput
): Promise<DriverCandidate[]> {
  const supabase = await createServerSupabaseAdminClient();
  const limit = input.limit ?? 3;

  // Build query for online drivers (only drivers table columns)
  let query = supabase
    .from("drivers")
    .select(`
      id,
      status,
      current_lat,
      current_lng,
      full_name,
      phone_number,
      vehicle_type,
      max_load_capacity
    `)
    .eq("status", "online");

  const { data: drivers, error } = await query;

  if (error) {
    console.error('Failed to fetch drivers:', error.message);
    throw new Error(`Failed to fetch drivers: ${error.message}`);
  }

  if (!drivers || drivers.length === 0) {
    return [];
  }

  // Process and score candidates
  const candidates: DriverCandidate[] = drivers
    .filter((d: any) => {
      // Ensure driver has location data
      if (d.current_lat == null || d.current_lng == null) return false;

      // Check load capacity if customer specified weight
      if (input.vehicleWeightKg != null && d.max_load_capacity != null) {
        const weightTons = input.vehicleWeightKg / 1000;
        if (Number(d.max_load_capacity) < weightTons) {
          return false; // Truck cannot lift the load
        }
      }

      return true;
    })
    .map((d: any) => {
    // Calculate distance
    const lat1 = Number(input.pickupLat);
    const lng1 = Number(input.pickupLng);
    const lat2 = Number(d.current_lat);
    const lng2 = Number(d.current_lng);

    let distanceKm: number | null = null;
    if (!isNaN(lat1) && !isNaN(lng1) && !isNaN(lat2) && !isNaN(lng2)) {
      distanceKm = haversineDistance(lat1, lng1, lat2, lng2);
    }

    // Simple score based only on distance (no orders/vehicles data)
    const score = distanceKm != null ? Math.max(0, 50 - distanceKm * 10) : -Infinity;

    return {
      driverId: d.id,
      fullName: d.full_name || "",
      phone: d.phone_number || "",
      currentLat: d.current_lat,
      currentLng: d.current_lng,
      status: d.status,
      activeOrdersCount: 0,
      lastAssignmentAt: null,
      distanceKm,
      vehiclePlate: null,
      vehicleType: d.vehicle_type || null,
      score,
    };
  });

  // Sort by score descending and return top N
  return candidates
    .filter((c) => c.score > -Infinity)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
