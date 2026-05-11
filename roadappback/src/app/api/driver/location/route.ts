import { NextResponse } from "next/server";
import { requireLinkedDriver } from "@/lib/driver/access";
import {
  inferDriverLocationClientFromUserAgent,
  normalizeDriverLocationClient,
} from "@/lib/driver/location";
import {
  parseLocationPoints,
  pickLatestLocationPoint,
  shouldPersistDriverLocationUpdate,
  type DriverLocationPoint,
} from "@/lib/driver/locationUpdates";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    lat?: number;
    lng?: number;
    status?: "online" | "offline" | "busy";
    source?: string;
    clear_tracking_source?: boolean;
    points?: DriverLocationPoint[];
    p?: unknown;
  };

  const supabase = await createServerSupabaseClient(request);
  const auth = await supabase.auth.getUser();

  if (!auth.data.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const access = await requireLinkedDriver(supabase, auth.data.user.id);
  if ("error" in access) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  if (body.clear_tracking_source === true) {
    const { data: updated, error } = await supabase
      .from("drivers")
      .update({ location_source: null })
      .eq("id", access.driver.id)
      .select("id, status, current_lat, current_lng, last_seen_at, location_source")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, driver: updated });
  }

  const latestPoint = pickLatestLocationPoint(parseLocationPoints(body), {
    lat: body.lat,
    lng: body.lng,
  });

  if (!latestPoint) {
    return NextResponse.json(
      { error: "lat and lng are required" },
      { status: 400 }
    );
  }

  const { lat, lng } = latestPoint;
  const { status } = body;

  const source =
    normalizeDriverLocationClient(body.source) ??
    inferDriverLocationClientFromUserAgent(request.headers.get("user-agent"));

  const { data: existing, error: existingError } = await supabase
    .from("drivers")
    .select("id, status, current_lat, current_lng, last_seen_at, location_source")
    .eq("id", access.driver.id)
    .single();

  if (existingError) {
    return NextResponse.json({ error: existingError.message }, { status: 500 });
  }

  const shouldPersist = shouldPersistDriverLocationUpdate(existing, { lat, lng });
  if (!shouldPersist) {
    return NextResponse.json({ ok: true, driver: existing, skipped: true });
  }

  const updateData: Record<string, unknown> = {
    current_lat: lat,
    current_lng: lng,
    last_seen_at: new Date().toISOString(),
  };

  if (status) {
    updateData.status = status;
  }

  if (source) {
    updateData.location_source = source;
  }

  const { data: updated, error } = await supabase
    .from("drivers")
    .update(updateData)
    .eq("id", access.driver.id)
    .select("id, status, current_lat, current_lng, last_seen_at, location_source")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, driver: updated });
}
