import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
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
    return NextResponse.json({ error: "Forbidden - drivers only" }, { status: 403 });
  }

  const { data: orders, error } = await supabase
    .from("orders")
    .select(
      `
      *,
      customer:profiles!customer_id(full_name, phone)
    `
    )
    .eq("driver_id", auth.data.user.id)
    .in("status", ["assigned", "on_route", "arrived"])
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, orders: orders || [] });
}
