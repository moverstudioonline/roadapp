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
    .select("role, full_name, phone")
    .eq("id", auth.data.user.id)
    .single();

  if (!profile || profile.role !== "driver") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Verify order is assigned to this driver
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

  if (order.status !== "assigned") {
    return NextResponse.json(
      { error: `Order is ${order.status}, cannot accept` },
      { status: 400 }
    );
  }

  // Update order status to in_progress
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

  // Log event
  await supabase.from("order_events").insert({
    order_id: orderId,
    event_type: "driver_accepted",
    payload: { driver_name: profile.full_name },
    created_by: auth.data.user.id,
  });

  return NextResponse.json({ ok: true, order: updated });
}
