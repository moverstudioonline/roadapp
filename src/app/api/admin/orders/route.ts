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
    const supabase = await createServerSupabaseAdminClient();
    const body = (await request.json()) as {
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

    // Вземи текущата поръчка
    const { data: existingOrder } = await supabase
      .from("orders")
      .select("driver_id, status")
      .eq("id", orderId)
      .single();

    if (!existingOrder) {
      return NextResponse.json(
        { error: "Поръчката не е намерена" },
        { status: 404 }
      );
    }

    // Не позволявай промяна на вече завършени/анулирани
    if (["completed", "cancelled"].includes(existingOrder.status)) {
      return NextResponse.json(
        { error: "Поръчката е приключена" },
        { status: 400 }
      );
    }

    const updateData: any = {};
    if (status !== undefined) updateData.status = status;
    if (driverId !== undefined) updateData.driver_id = driverId;

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "No fields to update" },
        { status: 400 }
      );
    }

    const { data: updatedOrder, error } = await supabase
      .from("orders")
      .update(updateData)
      .eq("id", orderId)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // При анулиране/завършване — освободи шофьора
    if (["cancelled", "completed"].includes(String(status)) && existingOrder.driver_id) {
      await supabase
        .from("drivers")
        .update({ status: "online" })
        .eq("id", existingOrder.driver_id);
    }

    // При смяна на шофьор — стария става online, новия busy
    if (driverId && driverId !== existingOrder.driver_id) {
      if (existingOrder.driver_id) {
        await supabase
          .from("drivers")
          .update({ status: "online" })
          .eq("id", existingOrder.driver_id);
      }
      await supabase
        .from("drivers")
        .update({ status: "busy" })
        .eq("id", driverId);
    }

    return NextResponse.json({ ok: true, order: updatedOrder });
  } catch (err) {
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}
