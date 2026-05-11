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

  if (!["assigned", "in_progress", "on_route", "arrived"].includes(order.status)) {
    return NextResponse.json(
      { error: `Order is ${order.status}, cannot reject` },
      { status: 400 }
    );
  }

  const { data: updated, error } = await supabase
    .from("orders")
    .update({
      driver_id: null,
      dispatcher_id: null,
      status: "new",
    })
    .eq("id", orderId)
    .select("*")
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { error: "Failed to reject order" },
      { status: 500 }
    );
  }

  await supabase.from("order_events").insert({
    order_id: orderId,
    event_type: "driver_rejected",
    payload: { driver_name: access.driver.full_name, reason: "driver_rejected" },
    created_by: auth.data.user.id,
  });

  await supabase
    .from("drivers")
    .update({ status: "online" })
    .eq("id", access.driver.id);

  return NextResponse.json({
    ok: true,
    order: updated,
    message: "Order returned to queue for reassignment",
  });
}
