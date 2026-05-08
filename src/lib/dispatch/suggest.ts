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
  serviceAreaId?: string;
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
  console.log('SUGGEST DRIVERS START', input);
  const supabase = await createServerSupabaseAdminClient();
  const limit = input.limit ?? 3;

  // Build query for online drivers with profiles and vehicle info
  let query = supabase
    .from("drivers")
    .select(
      `
      id,
      status,
      current_lat,
      current_lng,
      last_location_update,
      service_area_id,
      profiles(full_name, phone),
      vehicles(id, plate, type, max_load_capacity),
      orders(id, status, created_at)
    `
    )
    .eq("status", "online");

  if (input.serviceAreaId) {
    query = query.eq("service_area_id", input.serviceAreaId);
  }

  const { data: drivers, error } = await query;

  console.log('DRIVERS QUERY RESULT', { count: drivers?.length, error: error?.message });

  if (error) {
    console.error('DRIVERS QUERY ERROR', error);
    throw new Error(`Failed to fetch drivers: ${error.message}`);
  }

  if (!drivers || drivers.length === 0) {
    console.warn('NO DRIVERS FOUND');
    return [];
  }

  // Debug: Log order coordinates
  console.log('ORDER:', {
    lat: input.pickupLat,
    lng: input.pickupLng,
    type: typeof input.pickupLat,
  });

  // Debug: Log driver coordinates
  drivers.forEach((driver: any) => {
    console.log('DRIVER:', {
      id: driver.id,
      lat: driver.current_lat,
      lng: driver.current_lng,
      type: typeof driver.current_lat,
    });
  });

  // Process and score candidates
  const candidates: DriverCandidate[] = drivers
    .filter((d: any) => {
      // Ensure driver has location data
      if (d.current_lat == null || d.current_lng == null) {
        console.warn(`Driver ${d.id} has no location data`, {
          current_lat: d.current_lat,
          current_lng: d.current_lng,
        });
        return false;
      }
      return true;
    })
    .map((d: any) => {
    const profile = Array.isArray(d.profiles) ? d.profiles[0] : d.profiles;
    const vehicles = Array.isArray(d.vehicles) ? d.vehicles : [];
    const vehicle = vehicles[0] || null;
    const orders = Array.isArray(d.orders) ? d.orders : [];

    // Count active orders (assigned or on_route)
    const activeOrders = orders.filter(
      (o: any) => o.status === "assigned" || o.status === "on_route"
    );

    // Find last assignment time
    const assignedOrders = orders
      .filter((o: any) => o.status !== "cancelled")
      .sort(
        (a: any, b: any) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    const lastAssignmentAt =
      assignedOrders.length > 0 ? assignedOrders[0].created_at : null;
    const lastAssignmentMinutes = lastAssignmentAt
      ? (Date.now() - new Date(lastAssignmentAt).getTime()) / 60000
      : null;

    // Calculate distance
    const lat1 = Number(input.pickupLat);
    const lng1 = Number(input.pickupLng);
    const lat2 = Number(d.current_lat);
    const lng2 = Number(d.current_lng);

    console.log('CONVERT:', { lat1, lng1, lat2, lng2 });

    let distanceKm: number | null = null;
    if (lat1 != null && lng1 != null && lat2 != null && lng2 != null && !isNaN(lat1) && !isNaN(lng1) && !isNaN(lat2) && !isNaN(lng2)) {
      distanceKm = haversineDistance(lat1, lng1, lat2, lng2);
    }

    if (distanceKm !== null && isNaN(distanceKm)) {
      console.error(`Distance calculation resulted in NaN for driver ${d.id}`, {
        lat1, lng1, lat2, lng2, distanceKm
      });
      distanceKm = null;
    }

    const score = calculateScore(distanceKm, activeOrders.length, lastAssignmentMinutes);

    return {
      driverId: d.id,
      fullName: profile?.full_name || "",
      phone: profile?.phone || "",
      currentLat: d.current_lat,
      currentLng: d.current_lng,
      status: d.status,
      activeOrdersCount: activeOrders.length,
      lastAssignmentAt,
      distanceKm,
      vehiclePlate: vehicle?.plate || null,
      vehicleType: vehicle?.type || null,
      score,
    };
  });

  // Sort by score descending and return top N
  return candidates
    .filter((c) => c.score > -Infinity)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
