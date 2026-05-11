import { NextResponse } from "next/server";
import {
  orderAssignedToDriver,
  requireDriverAccess,
} from "@/lib/driver/access";
import { DRIVER_ORDER_STATUS_TRANSITIONS } from "@/lib/driver/order-status";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: orderId } = await params;
  const body = (await request.json()) as { status?: string; photo_url?: string };

  if (!body.status) {
    return NextResponse.json(
      { error: "status is required" },
      { status: 400 }
    );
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

  const { data: order } = await supabase
    .from("orders")
    .select("id, status, driver_id, price_estimate")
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

  const allowedNext = DRIVER_ORDER_STATUS_TRANSITIONS[order.status] || [];
  if (!allowedNext.includes(body.status)) {
    return NextResponse.json(
      {
        error: `Invalid transition from ${order.status} to ${body.status}`,
        allowed: allowedNext,
      },
      { status: 400 }
    );
  }

  const updateData: {
    status: string;
    completed_at?: string;
    photo_url?: string;
  } = {
    status: body.status,
  };
  if (body.status === "completed") {
    updateData.completed_at = new Date().toISOString();
    if (body.photo_url) {
      updateData.photo_url = body.photo_url;
    }
  }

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

  await supabase.from("order_events").insert({
    order_id: orderId,
    event_type: `status_${body.status}`,
    payload: { previous_status: order.status, driver_name: access.driver.full_name },
    created_by: auth.data.user.id,
  });

  if (body.status === "completed") {
    const { error: releaseError } = await supabase
      .from("drivers")
      .update({ status: "online" })
      .eq("id", access.driver.id);

    if (releaseError) {
      console.error("[driver/orders/[id]/status] driver release error", releaseError);
    }

    try {
      const earningAmount = order.price_estimate || 0;
      await supabase.from("driver_earnings").upsert(
        {
          driver_id: access.driver.id,
          order_id: orderId,
          amount: earningAmount,
          status: "pending",
          completed_at: new Date().toISOString(),
        },
        { onConflict: "order_id" }
      );
    } catch (earningError) {
      console.error("[driver/orders/[id]/status] earning insert failed", earningError);
    }
  }

  return NextResponse.json({ ok: true, order: updated });
}
