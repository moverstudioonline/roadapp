import { NextResponse } from "next/server";
import { suggestDrivers } from "@/lib/dispatch/suggest";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let body: any;
  
  try {
    console.log('CONTENT TYPE:', request.headers.get('content-type'));
    
    body = await request.json();
    console.log('ORDER BODY:', JSON.stringify(body, null, 2));
  } catch (e) {
    console.error('BODY PARSE ERROR:', e);
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }

  const { pickupLat, pickupLng, orderId, serviceAreaId, limit } = body;

  if (pickupLat == null || pickupLng == null) {
    return NextResponse.json(
      { error: "pickupLat and pickupLng are required" },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const auth = await supabase.auth.getUser();

  if (!auth.data.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Verify user has dispatcher or admin role
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.data.user.id)
    .single();

  if (!profile || !["dispatcher", "admin"].includes(profile.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // If orderId provided, verify order exists and is in 'new' status
  if (orderId) {
    const { data: order } = await supabase
      .from("orders")
      .select("status")
      .eq("id", orderId)
      .single();

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.status !== "new") {
      return NextResponse.json(
        { error: "Order is not in 'new' status" },
        { status: 400 }
      );
    }
  }

  try {
    const candidates = await suggestDrivers({
      pickupLat,
      pickupLng,
      serviceAreaId: body.serviceAreaId,
      limit: body.limit ?? 3,
    });

    return NextResponse.json({
      ok: true,
      candidates,
      count: candidates.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
