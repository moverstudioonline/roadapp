import type { SupabaseClient } from "@supabase/supabase-js";
import { profileHasRole } from "@/lib/profiles/role";

type DriverRow = {
  id: string;
  user_id?: string | null;
  status?: string;
  full_name?: string | null;
};

export async function getDriverForUser(
  supabase: SupabaseClient,
  userId: string
): Promise<DriverRow | null> {
  const { data: driverByUser, error: byUserError } = await supabase
    .from("drivers")
    .select("id, user_id, status, full_name")
    .eq("user_id", userId)
    .maybeSingle();

  if (byUserError) {
    throw byUserError;
  }

  if (driverByUser) {
    return driverByUser;
  }

  const { data: driverById, error: byIdError } = await supabase
    .from("drivers")
    .select("id, user_id, status, full_name")
    .eq("id", userId)
    .maybeSingle();

  if (byIdError) {
    throw byIdError;
  }

  return driverById;
}

export async function requireLinkedDriver(
  supabase: SupabaseClient,
  userId: string
): Promise<{ driver: DriverRow } | { error: string; status: number }> {
  const driver = await getDriverForUser(supabase, userId);
  if (!driver) {
    return { error: "Driver not found", status: 404 };
  }

  return { driver };
}

export async function requireDriverAccess(
  supabase: SupabaseClient,
  userId: string
): Promise<{ driver: DriverRow } | { error: string; status: number }> {
  const driver = await getDriverForUser(supabase, userId);
  if (driver && (!driver.user_id || driver.user_id === userId)) {
    return { driver };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", userId)
    .maybeSingle();

  if (profileError) {
    return { error: profileError.message, status: 500 };
  }

  if (!profile || !profileHasRole(profile.role, "driver")) {
    return { error: "Forbidden", status: 403 };
  }

  if (!driver) {
    return { error: "Driver not found", status: 404 };
  }

  return { driver };
}

export function orderAssignedToDriver(
  orderDriverId: string | null,
  driverId: string
): boolean {
  return orderDriverId === driverId;
}
