import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type CreateOrderInput = {
  pickupAddress?: string;
  pickupLat?: number;
  pickupLng?: number;
  notes?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateOrderInput;
    
    console.log('BODY:', body);
    console.log('BODY TYPES:', {
      pickupAddress: typeof body.pickupAddress,
      pickupLat: typeof body.pickupLat,
      pickupLng: typeof body.pickupLng,
      notes: typeof body.notes,
    });

    if (!body.pickupAddress || body.pickupLat == null || body.pickupLng == null) {
      return NextResponse.json({ error: "pickupAddress, pickupLat and pickupLng are required" }, { status: 400 });
    }

    const supabase = await createServerSupabaseClient();
    const auth = await supabase.auth.getUser();

    if (!auth.data.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log('INSERTING ORDER:', {
      customer_id: auth.data.user.id,
      pickup_address: body.pickupAddress,
      pickup_lat: body.pickupLat,
      pickup_lng: body.pickupLng,
      notes: body.notes ?? null,
      status: "new",
    });

    const insert = await supabase
      .from("orders")
      .insert({
        customer_id: auth.data.user.id,
        pickup_address: body.pickupAddress,
        pickup_lat: body.pickupLat,
        pickup_lng: body.pickupLng,
        notes: body.notes ?? null,
        status: "new",
      })
      .select("id,status,created_at")
      .single();

    if (insert.error) {
      console.error('SUPABASE INSERT ERROR:', insert.error);
      return NextResponse.json({ error: insert.error.message }, { status: 400 });
    }

    console.log('ORDER CREATED:', insert.data);

    await supabase.from("order_events").insert({
      order_id: insert.data.id,
      event_type: "order_created",
      payload: { source: "customer_api" },
      created_by: auth.data.user.id,
    });

    return NextResponse.json({ ok: true, order: insert.data }, { status: 201 });
  } catch (err) {
    console.error('ORDER CREATE ERROR:', err);
    console.error('ERROR DETAILS:', {
      message: err instanceof Error ? err.message : String(err),
      stack: err instanceof Error ? err.stack : null,
      full: err,
    });

    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : String(err),
        full: String(err),
      },
      { status: 400 }
    );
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
