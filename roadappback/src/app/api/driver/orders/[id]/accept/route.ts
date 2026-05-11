import { NextResponse } from "next/server";
import {
  orderAssignedToDriver,
  requireDriverAccess,
} from "@/lib/driver/access";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: orderId } = await params;
  const supabase = await createServerSupabaseClient(request);
  const auth = await supabase.auth.getUser();

  if (!auth.data.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const access = await requireDriverAccess(supabase, auth.data.user.id);
  if ("error" in access) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  const { data: order } = await supabase
    .from("orders")
    .select("status, driver_id")
    .eq("id", orderId)
    .single();

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (!orderAssignedToDriver(order.driver_id, access.driver.id)) {
    return NextResponse.json(
      { error: "Order not assigned to you" },
      { status: 403 }
    );
  }

  if (order.status !== "assigned") {
    return NextResponse.json(
      { error: `Order is ${order.status}, cannot accept` },
      { status: 400 }
    );
  }

  const { data: updated, error } = await supabase
    .from("orders")
    .update({ status: "in_progress" })
    .eq("id", orderId)
    .select("*")
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { error: "Failed to accept order" },
      { status: 500 }
    );
  }

  await supabase.from("order_events").insert({
    order_id: orderId,
    event_type: "driver_accepted",
    payload: { driver_name: access.driver.full_name },
    created_by: auth.data.user.id,
  });

  return NextResponse.json({ ok: true, order: updated });
}
