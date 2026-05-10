import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const VALID_TRANSITIONS: Record<string, string[]> = {
  assigned: ["on_route"],
  on_route: ["arrived"],
  arrived: ["completed"],
};

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: orderId } = await params;
  const body = (await request.json()) as { status?: string };

  if (!body.status) {
    return NextResponse.json({ error: "status is required" }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();

  const { data: order, error: fetchError } = await supabase
    .from("orders")
    .select("*")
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

  const updates: any = { status: body.status };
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

  console.log("UPDATED ORDER:", updated);

  if (body.status === "completed" && order.driver_id) {
    const { data: releaseResult, error: releaseError } = await supabase
      .from("drivers")
      .update({ status: "online" })
      .eq("id", order.driver_id)
      .select("id, status")
      .single();

    if (releaseError) {
      console.error("[orders/[id]/status] driver release error", releaseError);
      return NextResponse.json({ error: releaseError.message }, { status: 500 });
    }

    console.log("[orders/[id]/status] driver release result", releaseResult);
  }

  return NextResponse.json(updated);
}
