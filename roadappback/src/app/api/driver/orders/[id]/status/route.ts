import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const VALID_STATUS_TRANSITIONS: Record<string, string[]> = {
  assigned: ["on_route", "arrived"],
  on_route: ["arrived"],
  arrived: ["completed"],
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

  // Update order status
  const { data: updated, error } = await supabase
    .from("orders")
    .update({ status: body.status })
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

  // If completed, set driver back to online
  if (body.status === "completed") {
    const releaseResult = await supabase
      .from("drivers")
      .update({ status: "available" })
      .eq("id", auth.data.user.id);

    console.log("[driver/orders/[id]/status] driver release result", releaseResult);
  }

  return NextResponse.json({ ok: true, order: updated });
}
