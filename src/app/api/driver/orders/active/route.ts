import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const auth = await supabase.auth.getUser();

  if (!auth.data.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: driver, error: driverError } = await supabase
    .from("drivers")
    .select("*")
    .eq("user_id", auth.data.user.id)
    .single();

  if (driverError) {
    return NextResponse.json({ error: driverError.message }, { status: 500 });
  }

  if (!driver) {
    return NextResponse.json({ error: "Driver not found" }, { status: 404 });
  }

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("*")
    .eq("driver_id", driver.id)
    .in("status", ["assigned", "on_route", "arrived"]) 
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (orderError && orderError.code !== "PGRST116") {
    // PGRST116 can be returned when no rows found for single(); treat as null
    return NextResponse.json({ error: orderError.message }, { status: 500 });
  }

  return NextResponse.json(order ?? null);
}
