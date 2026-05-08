import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type CreateOrderInput = {
  pickupAddress?: string;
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
  }
}

export async function GET() {
  const supabase = await createServerSupabaseClient();
  
  // Fetch orders from database
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
