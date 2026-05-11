import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const VALID_STATUS_TRANSITIONS: Record<string, string[]> = {
  assigned: ["in_progress"],
  in_progress: ["completed"],
};

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: orderId } = await params;
  const body = (await request.json()) as { status?: string };

  if (!body.status) {
    return NextResponse.json(
      { error: "status is required" },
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
    .select("role, full_name")
    .eq("id", auth.data.user.id)
    .single();

  if (!profile || profile.role !== "driver") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { data: order } = await supabase
    .from("orders")
    .select("id, status, driver_id, price_estimate")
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

  // Validate status transition
  const allowedNext = VALID_STATUS_TRANSITIONS[order.status] || [];
  if (!allowedNext.includes(body.status)) {
    return NextResponse.json(
      {
        error: `Invalid transition from ${order.status} to ${body.status}`,
        allowed: allowedNext,
      },
      { status: 400 }
    );
  }

  // Prepare update data
  const updateData: { status: string; completed_at?: string } = { status: body.status };
  if (body.status === "completed") {
    updateData.completed_at = new Date().toISOString();
  }

  // Update order status
  const { data: updated, error } = await supabase
    .from("orders")
    .update(updateData)
    .eq("id", orderId)
    .select("*")
    .single();

  if (error || !updated) {
    console.error("[driver/orders/[id]/status] order update error", error);
    return NextResponse.json(
      { error: "Failed to update status" },
      { status: 500 }
    );
  }

  // Log status change event
  await supabase.from("order_events").insert({
    order_id: orderId,
    event_type: `status_${body.status}`,
    payload: { previous_status: order.status, driver_name: profile.full_name },
    created_by: auth.data.user.id,
  });

  // If completed, set driver back to online and add earning record
  if (body.status === "completed") {
    // Release driver
    const releaseResult = await supabase
      .from("drivers")
      .update({ status: "online" })
      .eq("id", auth.data.user.id);

    console.log("[driver/orders/[id]/status] driver release result", releaseResult);

    // Add earning record for this completed order
    const earningAmount = order.price_estimate || 0;
    const { data: earningResult, error: earningError } = await supabase
      .from("driver_earnings")
      .upsert({
        driver_id: auth.data.user.id,
        order_id: orderId,
        amount: earningAmount,
        status: "pending",
        completed_at: new Date().toISOString(),
      }, { onConflict: "order_id" })
      .select()
      .single();

    if (earningError) {
      console.error("[driver/orders/[id]/status] earning insert error", earningError);
    } else {
      console.log("[driver/orders/[id]/status] driver earning added", earningResult);

      // Update driver balance
      const { data: balanceResult, error: balanceError } = await supabase
        .from("drivers")
        .update({
          balance: supabase.rpc("calculate_driver_balance", { driver_uuid: auth.data.user.id })
        })
        .eq("id", auth.data.user.id)
        .select("id, balance")
        .single();

      if (balanceError) {
        console.error("[driver/orders/[id]/status] balance update error", balanceError);
      } else {
        console.log("[driver/orders/[id]/status] driver balance updated", balanceResult);
      }
    }
  }

  return NextResponse.json({ ok: true, order: updated });
}
