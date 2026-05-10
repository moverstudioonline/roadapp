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

  if (!["online", "available"].includes(driver.status)) {
    return NextResponse.json(
      { error: "Driver is not available" },
      { status: 400 }
    );
  }

  // Perform assignment in transaction-like manner
  const now = new Date().toISOString();
  console.log("[dispatch/assign] assign clicked", { orderId, driverId });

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

  // Log assignment event
  await supabase.from("order_events").insert({
    order_id: orderId,
    event_type: "driver_assigned",
    payload: {
      driver_id: driverId,
      dispatcher_id: auth.data.user.id,
      dispatcher_name: profile.full_name,
    },
    created_by: auth.data.user.id,
  });

  // Update driver status to busy
  const driverStatusResult = await supabase
    .from("drivers")
    .update({ status: "busy" })
    .eq("id", driverId);

  console.log("[dispatch/assign] driver status update result", driverStatusResult);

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
