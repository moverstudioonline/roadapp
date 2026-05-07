import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type CreateOrderInput = {
  pickupAddress?: string;
  pickupLat?: number;
  pickupLng?: number;
  notes?: string;
};

export async function POST(request: Request) {
  let rawBody: any = null;
  let body: any = null;

  try {
    console.log('STEP 1 start');

    rawBody = await request.json();
    console.log('STEP 2 body parsed', rawBody);

    // Normalize frontend payload variations to our expected shape
    body = {
      pickupAddress: rawBody.pickupAddress ?? rawBody.address ?? rawBody.address_text ?? rawBody.addressString ?? null,
      pickupLat: rawBody.pickupLat ?? rawBody.lat ?? rawBody.auto_detected_lat ?? null,
      pickupLng: rawBody.pickupLng ?? rawBody.lng ?? rawBody.auto_detected_lng ?? null,
      notes: rawBody.notes ?? rawBody.description ?? rawBody.note ?? "",
      photo_url: rawBody.photo_url ?? rawBody.photoUrl ?? null,
      phone: rawBody.phone ?? null,
    } as {
      pickupAddress?: string | null;
      pickupLat?: number | string | null;
      pickupLng?: number | string | null;
      notes?: string | null;
      photo_url?: string | null;
      phone?: string | null;
    };

    console.log('NORMALIZED BODY:', body);
    console.log('NORMALIZED TYPES:', {
      pickupAddress: typeof body.pickupAddress,
      pickupLat: typeof body.pickupLat,
      pickupLng: typeof body.pickupLng,
      notes: typeof body.notes,
      photo_url: typeof body.photo_url,
    });

    // Convert lat/lng to numbers if they are strings
    const pickupLatNum = body.pickupLat == null ? null : Number(body.pickupLat);
    const pickupLngNum = body.pickupLng == null ? null : Number(body.pickupLng);

    if (pickupLatNum == null || isNaN(pickupLatNum) || pickupLngNum == null || isNaN(pickupLngNum)) {
      console.error('VALIDATION ERROR: pickupLat/pickupLng missing or invalid', { pickupLat: body.pickupLat, pickupLng: body.pickupLng });
      console.error('PARSED BODY BEFORE VALIDATION ERROR:', { rawBody, body });
      return NextResponse.json({ error: 'pickupLat and pickupLng are required and must be numbers' }, { status: 400 });
    }

    console.log('STEP 2 validation passed');

    const supabase = await createServerSupabaseClient();
    console.log('STEP 3 supabase created');

    const auth = await supabase.auth.getUser();

    console.log('STEP 4 auth result', {
      hasUser: !!auth.data.user,
      userId: auth.data.user?.id ?? null,
    });

    if (!auth.data.user) {
      console.warn('Unauthenticated order submission — proceeding as anonymous', { rawBody });
    }

    // Allow empty notes/description; store null if explicitly null
    const notesToInsert = body.notes === null ? null : (body.notes ?? "");

    const insertPayload = {
      customer_id: auth.data.user?.id ?? null,
      pickup_address: body.pickupAddress ?? null,
      pickup_lat: pickupLatNum,
      pickup_lng: pickupLngNum,
      notes: notesToInsert,
      photo_url: body.photo_url ?? null,
      phone: body.phone ?? null,
      status: 'new',
    };

    console.log('STEP 5 before order insert', insertPayload);
    console.log('INSERTING ORDER:', insertPayload);

    const insert = await supabase
      .from('orders')
      .insert(insertPayload)
      .select('id,status,created_at')
      .single();

    console.log('STEP 6 order insert result', insert);

    if (insert.error) {
      console.error('SUPABASE INSERT ERROR:', insert.error);
      console.error('PARSED BODY AT SUPABASE ERROR:', { rawBody, body: insertPayload });
      return NextResponse.json({ error: insert.error.message }, { status: 400 });
    }

    console.log('ORDER CREATED:', insert.data);

    console.log('STEP 7 before event insert');

    const orderEventInsert = await supabase.from('order_events').insert({
      order_id: insert.data.id,
      event_type: 'order_created',
      payload: { source: 'customer_api' },
      created_by: auth.data.user?.id ?? null,
    });

    console.log('STEP 8 event insert result', orderEventInsert);
    console.log('STEP 9 returning success');

    return NextResponse.json({ ok: true, order: insert.data }, { status: 201 });
  } catch (err) {
    console.error('FATAL POST /api/orders', err);
    console.error('ORDER CREATE ERROR:', err);
    console.error('RAW BODY AT ERROR:', rawBody);
    console.error('NORMALIZED BODY AT ERROR:', body);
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
