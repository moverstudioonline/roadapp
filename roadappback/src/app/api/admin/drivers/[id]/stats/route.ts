import { NextResponse } from "next/server";
import { createServerSupabaseAdminClient } from "@/lib/supabase/server";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const driverId = params.id;

    const supabase = await createServerSupabaseAdminClient();

    // Query for completed orders in current month
    const { data, error } = await supabase
      .from("orders")
      .select("id", { count: "exact" })
      .eq("driver_id", driverId)
      .eq("status", "completed")
      .gte("created_at", new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString());

    if (error) {
      return NextResponse.json(
        { error: `Failed to fetch driver stats: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      monthly_completed: data?.length ?? 0,
    });
  } catch (err) {
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}
