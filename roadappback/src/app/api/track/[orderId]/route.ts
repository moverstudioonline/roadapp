import { NextResponse } from "next/server";
import {
  isDriverLiveTrackingAvailable,
  normalizeDriverLocationClient,
} from "@/lib/driver/location";
import { createServerSupabaseAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
  Pragma: "no-cache",
};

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
    return NextResponse.json(
      { error: "orderId is required" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const supabase = createServerSupabaseAdminClient();
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select("id, status, driver_id, pickup_address, created_at, completed_at")
      .eq("id", orderId)
      .maybeSingle();

    if (orderError) {
      return NextResponse.json(
        { error: orderError.message },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    if (!order.driver_id) {
      return NextResponse.json(
        {
          orderId: order.id,
          status: order.status,
          pickup_address: order.pickup_address,
          driver: null,
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    const { data: driver, error: driverError } = await supabase
      .from("drivers")
      .select(
        "id, full_name, phone_number, vehicle_type, current_lat, current_lng, last_seen_at, status, location_source"
      )
      .eq("id", order.driver_id)
      .maybeSingle();

    if (driverError) {
      return NextResponse.json(
        { error: driverError.message },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    const locationClient = normalizeDriverLocationClient(driver?.location_source);
    const trackingAvailable = isDriverLiveTrackingAvailable(
      locationClient,
      driver?.current_lat,
      driver?.current_lng
    );

    return NextResponse.json(
      {
        orderId: order.id,
        status: order.status,
        pickup_address: order.pickup_address,
        created_at: order.created_at,
        updated_at: order.completed_at ?? order.created_at,
        live: LIVE_STATUSES.has(order.status),
        tracking_available: trackingAvailable,
        tracking_unavailable_reason:
          driver && locationClient === "web"
            ? "Проследяването не е налично при избрания шофьор."
            : null,
        driver: driver
          ? {
              ...driver,
              location_source: locationClient,
            }
          : null,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
