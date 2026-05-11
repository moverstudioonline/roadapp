import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();
    const auth = await supabase.auth.getUser();

    if (!auth.data.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get driver's earnings history with order details
    const { data: earnings, error: earningsError } = await supabase
      .from("driver_earnings")
      .select(`
        *,
        order:orders!inner(id, pickup_address, completed_at, price_estimate)
      `)
      .eq("driver_id", auth.data.user.id)
      .order("completed_at", { ascending: false });

    if (earningsError) {
      console.error("[driver/earnings] fetch error", earningsError);
      return NextResponse.json({ error: earningsError.message }, { status: 500 });
    }

    // Get driver balance
    const { data: driver, error: driverError } = await supabase
      .from("drivers")
      .select("id, balance, status")
      .eq("id", auth.data.user.id)
      .single();

    if (driverError) {
      console.error("[driver/earnings] driver fetch error", driverError);
    }

    // Calculate stats
    const totalEarnings = earnings?.reduce((sum, e) => sum + (e.amount || 0), 0) || 0;
    const completedOrders = earnings?.length || 0;

    return NextResponse.json({
      earnings: earnings || [],
      balance: driver?.balance || 0,
      stats: {
        totalEarnings,
        completedOrders,
      },
    });
  } catch (err) {
    console.error("[driver/earnings] error", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
