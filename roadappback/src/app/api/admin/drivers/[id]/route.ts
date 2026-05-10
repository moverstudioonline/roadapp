import { NextResponse } from "next/server";
import { createServerSupabaseAdminClient } from "@/lib/supabase/server";

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const driverId = params.id;

    const supabase = await createServerSupabaseAdminClient();

    // Step 1: Fetch driver to get user_id
    const { data: driver, error: fetchError } = await supabase
      .from("drivers")
      .select("user_id")
      .eq("id", driverId)
      .single();

    if (fetchError || !driver) {
      return NextResponse.json(
        { error: "Driver not found" },
        { status: 404 }
      );
    }

    // Step 2: Delete from drivers table
    const { error: deleteError } = await supabase
      .from("drivers")
      .delete()
      .eq("id", driverId);

    if (deleteError) {
      return NextResponse.json(
        { error: `Failed to delete driver: ${deleteError.message}` },
        { status: 500 }
      );
    }

    // Step 3: Delete auth user if user_id exists
    if (driver.user_id) {
      await supabase.auth.admin.deleteUser(driver.user_id);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const driverId = params.id;

    const supabase = await createServerSupabaseAdminClient();

    // Step 1: Fetch driver to get user_id
    const { data: driver, error: fetchError } = await supabase
      .from("drivers")
      .select("user_id")
      .eq("id", driverId)
      .single();

    if (fetchError || !driver) {
      return NextResponse.json(
        { error: "Driver not found" },
        { status: 404 }
      );
    }

    // Step 2: Generate new password
    const generatedPassword = Math.random().toString(36).slice(-8);

    // Step 3: Update auth user password
    const { error: updateError } = await supabase.auth.admin.updateUserById(
      driver.user_id,
      { password: generatedPassword }
    );

    if (updateError) {
      return NextResponse.json(
        { error: `Failed to update password: ${updateError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ generatedPassword });
  } catch (err) {
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}
