import { NextResponse } from "next/server";
import { createServerSupabaseAdminClient, createServerSupabaseClient } from "@/lib/supabase/server";
import { toProfileRoles } from "@/lib/profiles/role";

export async function POST(request: Request) {
  const body = (await request.json()) as { phone?: string; token?: string };
  if (!body.phone || !body.token) {
    return NextResponse.json({ error: "phone and token are required" }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.verifyOtp({
    phone: body.phone,
    token: body.token,
    type: "sms",
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (data.user?.id) {
    const adminSupabase = await createServerSupabaseAdminClient();
    const { error: profileError } = await adminSupabase
      .from("profiles")
      .upsert(
        {
          id: data.user.id,
          role: toProfileRoles("customer"),
          phone: body.phone,
          full_name: "",
        },
        { onConflict: "id" }
      );

    if (profileError) {
      return NextResponse.json({ error: profileError.message }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true, userId: data.user?.id ?? null });
}
