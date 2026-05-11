import { NextResponse } from "next/server";
import { createServerSupabaseAdminClient } from "@/lib/supabase/server";

const LIVE_STATUSES = new Set([
  "assigned",
  "in_progress",
  "on_route",
  "arrived",
]);

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await params;

  if (!orderId) {
    return NextResponse.json({ error: "orderId is required" }, { status: 400 });
  }

  try {
    const supabase = createServerSupabaseAdminClient();
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select("id, status, driver_id, pickup_address, updated_at")
      .eq("id", orderId)
      .maybeSingle();

    if (orderError) {
      return NextResponse.json({ error: orderError.message }, { status: 500 });
    }

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (!order.driver_id) {
      return NextResponse.json({
        orderId: order.id,
        status: order.status,
        pickup_address: order.pickup_address,
        driver: null,
      });
    }

    const { data: driver, error: driverError } = await supabase
      .from("drivers")
      .select(
        "id, full_name, phone_number, vehicle_type, current_lat, current_lng, last_seen_at, status"
      )
      .eq("id", order.driver_id)
      .maybeSingle();

    if (driverError) {
      return NextResponse.json({ error: driverError.message }, { status: 500 });
    }

    return NextResponse.json({
      orderId: order.id,
      status: order.status,
      pickup_address: order.pickup_address,
      updated_at: order.updated_at,
      live: LIVE_STATUSES.has(order.status),
      driver,
    });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
