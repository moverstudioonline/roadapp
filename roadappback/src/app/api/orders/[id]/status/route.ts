import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const VALID_TRANSITIONS: Record<string, string[]> = {
  assigned: ["in_progress"],
  in_progress: ["completed"],
};

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: orderId } = await params;
  const body = (await request.json()) as { status?: string };

  console.log("ACTION START", { action: "status-update", orderId, status: body.status });

  if (!body.status) {
    return NextResponse.json({ error: "status is required" }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();

  const { data: order, error: fetchError } = await supabase
    .from("orders")
    .select("id, status, driver_id, price_estimate")
    .eq("id", orderId)
    .single();

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const allowed = VALID_TRANSITIONS[order.status] || [];
  if (!allowed.includes(body.status)) {
    return NextResponse.json(
      { error: `Invalid transition from ${order.status} to ${body.status}`, allowed },
      { status: 400 }
    );
  }

  const updates: { status: string; completed_at?: string } = { status: body.status };
  if (body.status === "completed") updates.completed_at = new Date().toISOString();

  const { data: updated, error: updateError } = await supabase
    .from("orders")
    .update(updates)
    .eq("id", orderId)
    .select("*")
    .single();

  if (updateError) {
    console.error("[orders/[id]/status] order update error", updateError);
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  console.log("ORDER UPDATED", updated);

  if (body.status === "completed" && order.driver_id) {
    // STEP 1: Release driver FIRST — always
    const { error: releaseError } = await supabase
      .from("drivers")
      .update({ status: "online" })
      .eq("id", order.driver_id);

    if (releaseError) {
      console.error("[orders/[id]/status] driver release error", releaseError);
      return NextResponse.json({ error: releaseError.message }, { status: 500 });
    }

    console.log("[orders/[id]/status] driver released successfully");

    // STEP 2: Earnings — optional, never blocks
    try {
      const earningAmount = order.price_estimate || 0;
      await supabase.from("driver_earnings").upsert({
        driver_id: order.driver_id,
        order_id: order.id,
        amount: earningAmount,
        status: "pending",
        completed_at: new Date().toISOString(),
      }, { onConflict: "order_id" });
      console.log("[orders/[id]/status] earning added");
    } catch (e) {
      console.error("[orders/[id]/status] earning insert failed (non-blocking)", e);
    }
  }

  const { data: finalOrderState, error: finalOrderStateError } = await supabase
    .from("orders")
    .select("id, status, driver_id, completed_at")
    .eq("id", orderId)
    .single();

  if (finalOrderStateError) {
    console.error("[orders/[id]/status] final order state error", finalOrderStateError);
    return NextResponse.json({ error: finalOrderStateError.message }, { status: 500 });
  }

  const { data: finalDriverState, error: finalDriverStateError } = order.driver_id
    ? await supabase
        .from("drivers")
        .select("id, status")
        .eq("id", order.driver_id)
        .single()
    : { data: null, error: null };

  if (finalDriverStateError) {
    console.error("[orders/[id]/status] final driver state error", finalDriverStateError);
    return NextResponse.json({ error: finalDriverStateError.message }, { status: 500 });
  }

  console.log("FINAL DB STATE", {
    order: finalOrderState,
    driver: finalDriverState,
  });

  return NextResponse.json(updated);
}
