import { NextResponse } from "next/server";
import { createServerSupabaseAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
  Pragma: "no-cache",
};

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

    return NextResponse.json(drivers, { headers: NO_STORE_HEADERS });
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
      email: string;
    };

    const { full_name, phone_number, vehicle_type, max_load_capacity, email } = body;

    // Validate required fields
    if (!full_name || !phone_number || !vehicle_type || !email) {
      return NextResponse.json(
        { error: "full_name, phone_number, vehicle_type, email are required" },
        { status: 400 }
      );
    }

    // Generate random 8-char password
    const generatedPassword = Math.random().toString(36).slice(-8);

    const supabase = await createServerSupabaseAdminClient();

    // Step 1: Create Supabase auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password: generatedPassword,
      email_confirm: true,
    });

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: `Auth user creation failed: ${authError?.message}` },
        { status: 500 }
      );
    }

    const userId = authData.user.id;

    // Step 2: Insert driver with user_id
    const { data: driver, error: driverError } = await supabase
      .from("drivers")
      .insert({
        user_id: userId,
        full_name,
        phone_number,
        vehicle_type,
        max_load_capacity: max_load_capacity ?? null,
        status: "offline",
        current_lat: null,
        current_lng: null,
      })
      .select("*")
      .single();

    if (driverError) {
      // Rollback: delete auth user if driver insert fails
      await supabase.auth.admin.deleteUser(userId);
      return NextResponse.json(
        { error: `Driver insert failed: ${driverError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      driver,
      generatedPassword,
      email,
    });
  } catch (err) {
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}
