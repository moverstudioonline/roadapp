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
    console.log('STEP 1 start');

    let body: any;

    try {
      body = await request.json();
      console.log('STEP 2 parsed body', body);
    } catch (e) {
      console.error('JSON PARSE ERROR', e);

      return NextResponse.json(
        { error: 'json parse failed' },
        { status: 400 }
      );
    }

    console.log('STEP 3 before destructure');

    const {
      lat,
      lng,
      address,
      auto_detected_lat,
      auto_detected_lng,
      location_manually_adjusted,
      vehicle_weight_tons,
      description,
      photo_url,
      phone,
    } = body;

    console.log('STEP 4 destructure ok');

    // Normalize frontend payload variations to our expected shape
    const normalizedBody = {
      pickupAddress: body.pickupAddress ?? address ?? body.address_text ?? body.addressString ?? null,
      pickupLat: body.pickupLat ?? lat ?? auto_detected_lat ?? null,
      pickupLng: body.pickupLng ?? lng ?? auto_detected_lng ?? null,
      notes: body.notes ?? description ?? body.note ?? "",
      photo_url: photo_url ?? body.photoUrl ?? null,
      phone: phone ?? body.phone ?? null,
      location_manually_adjusted,
      vehicle_weight_tons,
    } as {
      pickupAddress?: string | null;
      pickupLat?: number | string | null;
      pickupLng?: number | string | null;
      notes?: string | null;
      photo_url?: string | null;
      phone?: string | null;
    };

    console.log('NORMALIZED BODY:', normalizedBody);
    console.log('NORMALIZED TYPES:', {
      pickupAddress: typeof normalizedBody.pickupAddress,
      pickupLat: typeof normalizedBody.pickupLat,
      pickupLng: typeof normalizedBody.pickupLng,
      notes: typeof normalizedBody.notes,
      photo_url: typeof normalizedBody.photo_url,
    });

    // Convert lat/lng to numbers if they are strings
    const pickupLatNum = normalizedBody.pickupLat == null ? null : Number(normalizedBody.pickupLat);
    const pickupLngNum = normalizedBody.pickupLng == null ? null : Number(normalizedBody.pickupLng);

    if (pickupLatNum == null || isNaN(pickupLatNum) || pickupLngNum == null || isNaN(pickupLngNum)) {
      console.error('VALIDATION ERROR: pickupLat/pickupLng missing or invalid', { pickupLat: normalizedBody.pickupLat, pickupLng: normalizedBody.pickupLng });
      console.error('PARSED BODY BEFORE VALIDATION ERROR:', { body, normalizedBody });
      return NextResponse.json({ error: 'pickupLat and pickupLng are required and must be numbers' }, { status: 400 });
    }

    const supabase = await createServerSupabaseClient();
    console.log('STEP 5 before auth');

    const auth = await supabase.auth.getUser();

    console.log('STEP 6 auth result', {
      hasUser: !!auth.data.user,
      userId: auth.data.user?.id ?? null,
    });

    if (!auth.data.user) {
      console.warn('Unauthenticated order submission — proceeding as anonymous', { body, normalizedBody });
    }

    // Allow empty notes/description; store null if explicitly null
    const notesToInsert = normalizedBody.notes === null ? null : (normalizedBody.notes ?? "");

    const insertPayload = {
      customer_id: auth.data.user?.id ?? null,
      pickup_address: normalizedBody.pickupAddress ?? null,
      pickup_lat: pickupLatNum,
      pickup_lng: pickupLngNum,
      notes: notesToInsert,
      photo_url: normalizedBody.photo_url ?? null,
      phone: normalizedBody.phone ?? null,
      status: 'new',
    };

    console.log('STEP 7 before order insert', insertPayload);
    console.log('INSERTING ORDER:', insertPayload);

    const insert = await supabase
      .from('orders')
      .insert(insertPayload)
      .select('id,status,created_at')
      .single();

    console.log('STEP 8 order insert result', insert);

    if (insert.error) {
      console.error('SUPABASE INSERT ERROR:', insert.error);
      console.error('PARSED BODY AT SUPABASE ERROR:', { rawBody, body: insertPayload });
      return NextResponse.json({ error: insert.error.message }, { status: 400 });
    }

    console.log('ORDER CREATED:', insert.data);

    console.log('STEP 9 before event insert');

    const orderEventInsert = await supabase.from('order_events').insert({
      order_id: insert.data.id,
      event_type: 'order_created',
      payload: { source: 'customer_api' },
      created_by: auth.data.user?.id ?? null,
    });

    console.log('STEP 10 event insert result', orderEventInsert);
    console.log('STEP 11 returning success');

    return NextResponse.json({ ok: true, order: insert.data }, { status: 201 });
  } catch (err) {
    console.error('FATAL POST ERROR', err);
    console.error('ERROR DETAILS:', {
      message: err instanceof Error ? err.message : String(err),
      stack: err instanceof Error ? err.stack : null,
      full: err,
    });

    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : 'unknown',
      },
      { status: 500 }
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
