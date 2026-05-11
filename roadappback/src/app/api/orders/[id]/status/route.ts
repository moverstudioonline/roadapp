import { NextResponse } from "next/server";
import {
  orderAssignedToDriver,
  requireDriverAccess,
} from "@/lib/driver/access";
import { DRIVER_ORDER_STATUS_TRANSITIONS } from "@/lib/driver/order-status";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: orderId } = await params;
  const body = (await request.json()) as { status?: string };

  if (!body.status) {
    return NextResponse.json({ error: "status is required" }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient(request);
  const auth = await supabase.auth.getUser();

  if (!auth.data.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const access = await requireDriverAccess(supabase, auth.data.user.id);
  if ("error" in access) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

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

  if (!orderAssignedToDriver(order.driver_id, access.driver.id)) {
    return NextResponse.json(
      { error: "Order not assigned to you" },
      { status: 403 }
    );
  }

  const allowed = DRIVER_ORDER_STATUS_TRANSITIONS[order.status] || [];
  if (!allowed.includes(body.status)) {
    return NextResponse.json(
      { error: `Invalid transition from ${order.status} to ${body.status}`, allowed },
      { status: 400 }
    );
  }

  const updates: { status: string; completed_at?: string } = { status: body.status };
  if (body.status === "completed") {
    updates.completed_at = new Date().toISOString();
  }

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

  if (body.status === "completed" && order.driver_id) {
    const { error: releaseError } = await supabase
      .from("drivers")
      .update({ status: "online" })
      .eq("id", order.driver_id);

    if (releaseError) {
      console.error("[orders/[id]/status] driver release error", releaseError);
      return NextResponse.json({ error: releaseError.message }, { status: 500 });
    }

    try {
      const earningAmount = order.price_estimate || 0;
      await supabase.from("driver_earnings").upsert(
        {
          driver_id: order.driver_id,
          order_id: order.id,
          amount: earningAmount,
          status: "pending",
          completed_at: new Date().toISOString(),
        },
        { onConflict: "order_id" }
      );
    } catch (earningError) {
      console.error("[orders/[id]/status] earning insert failed", earningError);
    }
  }

  return NextResponse.json(updated);
}
