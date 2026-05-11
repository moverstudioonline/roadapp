import { NextResponse } from "next/server";
import { ACTIVE_DRIVER_ORDER_STATUSES } from "@/lib/driver/order-status";
import { requireDriverAccess } from "@/lib/driver/access";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const supabase = await createServerSupabaseClient(request);
  const auth = await supabase.auth.getUser();

  if (!auth.data.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const access = await requireDriverAccess(supabase, auth.data.user.id);
  if ("error" in access) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  const { data: orders, error } = await supabase
    .from("orders")
    .select(
      `
      *,
      customer:profiles!customer_id(full_name, phone)
    `
    )
    .eq("driver_id", access.driver.id)
    .in("status", [...ACTIVE_DRIVER_ORDER_STATUSES])
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, orders: orders || [] });
}
