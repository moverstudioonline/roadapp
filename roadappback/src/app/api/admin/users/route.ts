import { NextResponse } from "next/server";
import { createServerSupabaseAdminClient } from "@/lib/supabase/server";
import { toProfileRoles } from "@/lib/profiles/role";

export async function GET() {
  try {
    const supabase = await createServerSupabaseAdminClient();

    const { data: users, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(users);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email: string;
      phone: string;
      full_name: string;
      role: "dispatcher" | "admin" | "driver" | "customer";
      password?: string;
    };

    const { email, phone, full_name, role, password } = body;

    if (!email || !phone || !full_name || !role) {
      return NextResponse.json(
        { error: "Email, phone, full_name и role са задължителни" },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseAdminClient();

    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password: password || "TempPassword123!",
      email_confirm: true,
    });

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 500 });
    }

    // Create profile
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .insert({
        id: authData.user.id,
        role: toProfileRoles(role),
        phone,
        full_name,
      })
      .select()
      .single();

    if (profileError) {
      return NextResponse.json({ error: profileError.message }, { status: 500 });
    }

    // If driver, create driver record
    if (role === "driver") {
      const { error: driverError } = await supabase.from("drivers").insert({
        id: authData.user.id,
        status: "offline",
      });

      if (driverError) {
        console.error("Failed to create driver record:", driverError);
      }
    }

    return NextResponse.json({ ok: true, user: profile });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      id: string;
      role?: string;
      phone?: string;
      full_name?: string;
    };

    const { id, role, phone, full_name } = body;

    if (!id) {
      return NextResponse.json({ error: "id е задължителен" }, { status: 400 });
    }

    const supabase = await createServerSupabaseAdminClient();

    const updateData: any = {};
    if (role) updateData.role = role;
    if (phone) updateData.phone = phone;
    if (full_name) updateData.full_name = full_name;

    const { data: profile, error } = await supabase
      .from("profiles")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, user: profile });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
