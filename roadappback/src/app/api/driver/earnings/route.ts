import { NextResponse } from "next/server";
import { getDriverForUser } from "@/lib/driver/access";
import { createServerSupabaseClient } from "@/lib/supabase/server";

function getCalendarMonthWindow(reference = new Date()) {
  const monthStart = new Date(reference.getFullYear(), reference.getMonth(), 1);
  const monthEnd = new Date(reference.getFullYear(), reference.getMonth() + 1, 1);

  return {
    monthStart: monthStart.toISOString(),
    monthEnd: monthEnd.toISOString(),
    monthLabel: monthStart.toLocaleDateString("bg-BG", {
      month: "long",
      year: "numeric",
    }),
  };
}

export async function GET(request: Request) {
  try {
    const supabase = await createServerSupabaseClient(request);
    const auth = await supabase.auth.getUser();

    if (!auth.data.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const driver = await getDriverForUser(supabase, auth.data.user.id);
    if (!driver) {
      return NextResponse.json({ error: "Driver not found" }, { status: 404 });
    }

    const { monthStart, monthEnd, monthLabel } = getCalendarMonthWindow();

    const [
      { count: monthlyCompletedOrders, error: monthlyError },
      { count: totalCompletedOrders, error: totalError },
      { data: earnings, error: earningsError },
    ] = await Promise.all([
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("driver_id", driver.id)
        .eq("status", "completed")
        .gte("completed_at", monthStart)
        .lt("completed_at", monthEnd),
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("driver_id", driver.id)
        .eq("status", "completed"),
      supabase
        .from("driver_earnings")
        .select(
          `
        *,
        order:orders!inner(id, pickup_address, completed_at, price_estimate)
      `
        )
        .eq("driver_id", driver.id)
        .order("completed_at", { ascending: false }),
    ]);

    if (monthlyError) {
      return NextResponse.json({ error: monthlyError.message }, { status: 500 });
    }

    if (totalError) {
      return NextResponse.json({ error: totalError.message }, { status: 500 });
    }

    if (earningsError) {
      console.error("[driver/earnings] fetch error", earningsError);
    }

    return NextResponse.json({
      earnings: earnings || [],
      stats: {
        monthlyCompletedOrders: monthlyCompletedOrders || 0,
        totalCompletedOrders: totalCompletedOrders || 0,
        monthLabel,
      },
    });
  } catch (err) {
    console.error("[driver/earnings] error", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
