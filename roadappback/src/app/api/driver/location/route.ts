import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    lat?: number;
    lng?: number;
    status?: "online" | "offline" | "busy";
  };

  const { lat, lng, status } = body;

  if (lat == null || lng == null) {
    return NextResponse.json(
      { error: "lat and lng are required" },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const auth = await supabase.auth.getUser();

  if (!auth.data.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.data.user.id)
    .single();

  if (!profile || profile.role !== "driver") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updateData: Record<string, unknown> = {
    current_lat: lat,
    current_lng: lng,
    last_seen_at: new Date().toISOString(),
  };

  if (status) {
    updateData.status = status;
  }

  const { data: updated, error } = await supabase
    .from("drivers")
    .update(updateData)
    .eq("id", auth.data.user.id)
    .select("id, status, current_lat, current_lng, last_seen_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, driver: updated });
}
