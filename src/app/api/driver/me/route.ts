import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const auth = await supabase.auth.getUser();

  if (!auth.data.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: driver, error } = await supabase
    .from("drivers")
    .select("*")
    .eq("user_id", auth.data.user.id)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!driver) {
    return NextResponse.json({ error: "Driver not found" }, { status: 404 });
  }

  return NextResponse.json(driver);
}

export async function PATCH(request: Request) {
  const supabase = await createServerSupabaseClient();
  const auth = await supabase.auth.getUser();

  if (!auth.data.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as { status?: string };
  const allowed = ["available", "offline", "busy"];

  if (!body.status || !allowed.includes(body.status)) {
    return NextResponse.json(
      { error: `status is required and must be one of: ${allowed.join(", ")}` },
      { status: 400 }
    );
  }

  const { data: updated, error } = await supabase
    .from("drivers")
    .update({ status: body.status })
    .eq("user_id", auth.data.user.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(updated);
}
