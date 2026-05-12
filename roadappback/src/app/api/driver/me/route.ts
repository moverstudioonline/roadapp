import { NextResponse } from "next/server";
import { getDriverForUser } from "@/lib/driver/access";
import { resolveDriverPresenceWithActiveOrder } from "@/lib/driver/display";
import { ACTIVE_DRIVER_ORDER_STATUSES } from "@/lib/driver/order-status";
import { createServerSupabaseClient } from "@/lib/supabase/server";

async function driverHasActiveOrder(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  driverId: string
) {
  const { data, error } = await supabase
    .from("orders")
    .select("id")
    .eq("driver_id", driverId)
    .in("status", [...ACTIVE_DRIVER_ORDER_STATUSES])
    .limit(1);

  if (error) {
    throw error;
  }

  return (data?.length ?? 0) > 0;
}

export async function GET(request: Request) {
  const supabase = await createServerSupabaseClient(request);
  const auth = await supabase.auth.getUser();

  if (!auth.data.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const driver = await getDriverForUser(supabase, auth.data.user.id);
    if (!driver) {
      return NextResponse.json({ error: "Driver not found" }, { status: 404 });
    }

    if (driver.user_id && driver.user_id !== auth.data.user.id) {
      return NextResponse.json({ error: "Driver not found" }, { status: 404 });
    }

    const { data, error } = await supabase
      .from("drivers")
      .select("id, user_id, full_name, phone_number, status, vehicle_type, max_load_capacity, created_at")
      .eq("id", driver.id)
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const hasActiveOrder = await driverHasActiveOrder(supabase, driver.id);
    const resolvedStatus = resolveDriverPresenceWithActiveOrder(
      data.status,
      hasActiveOrder
    );

    if (resolvedStatus !== data.status) {
      const { data: synced, error: syncError } = await supabase
        .from("drivers")
        .update({ status: resolvedStatus })
        .eq("id", driver.id)
        .select("id, user_id, full_name, phone_number, status, vehicle_type, max_load_capacity, created_at")
        .single();

      if (syncError) {
        return NextResponse.json({ error: syncError.message }, { status: 500 });
      }

      return NextResponse.json(synced);
    }

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const supabase = await createServerSupabaseClient(request);
  const auth = await supabase.auth.getUser();

  if (!auth.data.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as { status?: string };
  const allowed = ["online", "offline", "busy"];

  if (!body.status || !allowed.includes(body.status)) {
    return NextResponse.json(
      { error: `status is required and must be one of: ${allowed.join(", ")}` },
      { status: 400 }
    );
  }

  try {
    const driver = await getDriverForUser(supabase, auth.data.user.id);
    if (!driver) {
      return NextResponse.json({ error: "Driver not found" }, { status: 404 });
    }

    const hasActiveOrder = await driverHasActiveOrder(supabase, driver.id);
    const nextStatus = resolveDriverPresenceWithActiveOrder(
      body.status,
      hasActiveOrder
    );

    const { data: updated, error } = await supabase
      .from("drivers")
      .update({
        status: nextStatus,
        last_seen_at: new Date().toISOString(),
      })
      .eq("id", driver.id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
