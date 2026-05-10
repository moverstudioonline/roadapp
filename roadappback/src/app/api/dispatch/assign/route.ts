import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { sendOrderNotification } from "@/lib/notifications/orchestrator";

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const body = (await request.json()) as {
    orderId?: string;
    driverId?: string;
    notifyDriver?: boolean;
  };

  const { orderId, driverId } = body;

  if (!orderId || !driverId) {
    return NextResponse.json(
      { error: "orderId and driverId are required" },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const auth = await supabase.auth.getUser();

  if (!auth.data.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Verify dispatcher/admin role
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", auth.data.user.id)
    .single();

  if (!profile || !["dispatcher", "admin"].includes(profile.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Fetch order details
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("*, customer:profiles!customer_id(full_name, phone)")
    .eq("id", orderId)
    .single();

  if (orderError || !order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (order.status !== "new") {
    return NextResponse.json(
      { error: `Order is ${order.status}, cannot assign` },
      { status: 400 }
    );
  }

  // Fetch driver details
  const { data: driver, error: driverError } = await supabase
    .from("drivers")
    .select("*, profile:profiles!id(full_name, phone)")
    .eq("id", driverId)
    .single();

  if (driverError || !driver) {
    return NextResponse.json({ error: "Driver not found" }, { status: 404 });
  }

  if (driver.status !== "online") {
    return NextResponse.json(
      { error: "Driver is not online" },
      { status: 400 }
    );
  }

  // Perform assignment in transaction-like manner
  console.log("ACTION START", { action: "assign", orderId, driverId });

  const { data: updatedOrder, error: updateError } = await supabase
    .from("orders")
    .update({
      driver_id: driverId,
      dispatcher_id: auth.data.user.id,
      status: "assigned",
    })
    .eq("id", orderId)
    .eq("status", "new") // ensure still new
    .select("*")
    .single();

  if (updateError || !updatedOrder) {
    console.error("[dispatch/assign] order update error", updateError);
    return NextResponse.json(
      { error: "Failed to assign order. It may have been assigned already." },
      { status: 409 }
    );
  }

  console.log("ORDER UPDATED", updatedOrder);

  // Log assignment event
  const { error: orderEventError } = await supabase.from("order_events").insert({
    order_id: orderId,
    event_type: "driver_assigned",
    payload: {
      driver_id: driverId,
      dispatcher_id: auth.data.user.id,
      dispatcher_name: profile.full_name,
    },
    created_by: auth.data.user.id,
  });

  if (orderEventError) {
    console.error("[dispatch/assign] order event insert error", orderEventError);
    return NextResponse.json({ error: orderEventError.message }, { status: 500 });
  }

  // Update driver status to busy
  const { data: driverStatusResult, error: driverStatusError } = await supabase
    .from("drivers")
    .update({ status: "busy" })
    .eq("id", driverId)
    .select("id, status")
    .single();

  if (driverStatusError) {
    console.error("[dispatch/assign] driver status update error", driverStatusError);
    return NextResponse.json({ error: driverStatusError.message }, { status: 500 });
  }

  console.log("DRIVER UPDATED", driverStatusResult);

  const { data: finalOrderState, error: finalOrderStateError } = await supabase
    .from("orders")
    .select("id, status, driver_id, completed_at")
    .eq("id", orderId)
    .single();

  if (finalOrderStateError) {
    console.error("[dispatch/assign] final order state error", finalOrderStateError);
    return NextResponse.json({ error: finalOrderStateError.message }, { status: 500 });
  }

  const { data: finalDriverState, error: finalDriverStateError } = await supabase
    .from("drivers")
    .select("id, status")
    .eq("id", driverId)
    .single();

  if (finalDriverStateError) {
    console.error("[dispatch/assign] final driver state error", finalDriverStateError);
    return NextResponse.json({ error: finalDriverStateError.message }, { status: 500 });
  }

  console.log("FINAL DB STATE", {
    order: finalOrderState,
    driver: finalDriverState,
  });

  // Send notification to driver if requested
  let notificationResult = null;
  if (body.notifyDriver !== false) {
    const driverPhone = driver.profile?.phone;
    if (driverPhone) {
      const messageText = `Нова поръчка: ${order.pickup_address}. Тел.: ${order.customer?.phone || "N/A"}`;
      notificationResult = await sendOrderNotification({
        orderId,
        recipientId: driverId,
        recipientPhone: driverPhone,
        templateKey: "driver_new_assignment",
        messageText,
      });
    }
  }

  return NextResponse.json({
    ok: true,
    order: updatedOrder,
    notification: notificationResult,
  });
}
