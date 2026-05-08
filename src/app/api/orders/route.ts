import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type CreateOrderInput = {
  pickupAddress?: string;
};

export async function POST(req: Request) {
  console.log("STEP 1 start")

  try {
    const body = await req.json()

    console.log("BODY:", body)

    return Response.json({
      success: true
    })

  } catch (err) {
    console.error("ORDERS API ERROR:", err)

    return Response.json(
      {
        error: String(err),
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  console.log("GET ORDERS START")

  const supabase = await createServerSupabaseClient();

  // Fetch orders from database
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  console.log("ORDERS DATA", data)
  console.log("ORDERS ERROR", error)

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(data);
}
