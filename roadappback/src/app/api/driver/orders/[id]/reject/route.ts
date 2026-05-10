import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: orderId } = await params;
  const supabase = await createServerSupabaseClient();
  const auth = await supabase.auth.getUser();

  if (!auth.data.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", auth.data.user.id)
    .single();

  if (!profile || profile.role !== "driver") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { data: order } = await supabase
    .from("orders")
    .select("status, driver_id")
    .eq("id", orderId)
    .single();

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (order.driver_id !== auth.data.user.id) {
    return NextResponse.json(
      { error: "Order not assigned to you" },
      { status: 403 }
    );
  }

  if (!["assigned", "in_progress"].includes(order.status)) {
    return NextResponse.json(
      { error: `Order is ${order.status}, cannot reject` },
      { status: 400 }
    );
  }

  // Unassign driver and reset to 'new' for reassignment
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

  // Log rejection event
  await supabase.from("order_events").insert({
    order_id: orderId,
    event_type: "driver_rejected",
    payload: { driver_name: profile.full_name, reason: "driver_rejected" },
    created_by: auth.data.user.id,
  });

  // Set driver back to online (no longer busy)
  await supabase
    .from("drivers")
    .update({ status: "online" })
    .eq("id", auth.data.user.id);

  return NextResponse.json({
    ok: true,
    order: updated,
    message: "Order returned to queue for reassignment",
  });
}
