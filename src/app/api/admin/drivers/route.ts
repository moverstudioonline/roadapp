import { NextResponse } from "next/server";
import { createServerSupabaseAdminClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createServerSupabaseAdminClient();

    const { data: drivers, error } = await supabase
      .from("drivers")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(drivers);
  } catch (err) {
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as {
      full_name: string;
      phone_number: string;
      vehicle_type: string;
      max_load_capacity: number;
    };

    const { full_name, phone_number, vehicle_type, max_load_capacity } = body;

    // Validate required fields
    if (!full_name || !phone_number || !vehicle_type) {
      return NextResponse.json(
        { error: "full_name, phone_number, vehicle_type are required" },
        { status: 400 }
      );
    }

    // Generate password
    const generatedPassword = Math.random().toString(36).slice(-8);

    const supabase = await createServerSupabaseAdminClient();

    // Insert driver directly (no auth needed)
    const { data: driver, error } = await supabase
      .from("drivers")
      .insert({
        full_name,
        phone_number,
        vehicle_type,
        max_load_capacity: max_load_capacity ?? null,
        status: "offline", // Default status
        current_lat: null,
        current_lng: null,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      driver,
      generatedPassword,
    });
  } catch (err) {
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}
