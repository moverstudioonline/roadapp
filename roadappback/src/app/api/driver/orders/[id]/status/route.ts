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
    // STEP 1: Release driver FIRST — always
    const { error: releaseError } = await supabase
      .from("drivers")
      .update({ status: "online" })
      .eq("id", auth.data.user.id);

    if (releaseError) {
      console.error("[driver/orders/[id]/status] driver release error", releaseError);
    } else {
      console.log("[driver/orders/[id]/status] driver released successfully");
    }

    // STEP 2: Earnings — optional, never blocks
    try {
      const earningAmount = order.price_estimate || 0;
      await supabase.from("driver_earnings").upsert({
        driver_id: auth.data.user.id,
        order_id: orderId,
        amount: earningAmount,
        status: "pending",
        completed_at: new Date().toISOString(),
      }, { onConflict: "order_id" });
      console.log("[driver/orders/[id]/status] earning added");
    } catch (e) {
      console.error("[driver/orders/[id]/status] earning insert failed (non-blocking)", e);
    }
  }

  return NextResponse.json({ ok: true, order: updated });
}
