import { NextResponse } from "next/server";
import { createServerSupabaseAdminClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createServerSupabaseAdminClient();

    const { data: orders, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Вземи driver данните отделно за поръчките с driver_id
    const driverIds = [...new Set(orders
      .map((o: any) => o.driver_id)
      .filter(Boolean))];

    let driversMap: Record<string, any> = {};

    if (driverIds.length > 0) {
      const { data: drivers } = await supabase
        .from("drivers")
        .select("id, full_name, phone_number, vehicle_type")
        .in("id", driverIds);

      driversMap = Object.fromEntries(
        (drivers || []).map((d: any) => [d.id, d])
      );
    }

    const ordersWithDrivers = orders.map((o: any) => ({
      ...o,
      driver: o.driver_id ? driversMap[o.driver_id] ?? null : null,
    }));

    return NextResponse.json(ordersWithDrivers);
  } catch (err) {
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json() as {
      orderId: string;
      driverId?: string | null;
      status?: string;
    };

    const { orderId, driverId, status } = body;

    if (!orderId) {
      return NextResponse.json(
        { error: "orderId is required" },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseAdminClient();

    // Build update payload
    const updatePayload: any = {};
    if (driverId !== undefined) {
      updatePayload.driver_id = driverId;
    }
    if (status !== undefined) {
      updatePayload.status = status;
    }

    if (Object.keys(updatePayload).length === 0) {
      return NextResponse.json(
        { error: "No fields to update" },
        { status: 400 }
      );
    }

    const { data: updatedOrder, error } = await supabase
      .from("orders")
      .update(updatePayload)
      .eq("id", orderId)
      .select("*, driver:driver_id(full_name, phone_number, vehicle_type)")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(updatedOrder);
  } catch (err) {
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}
