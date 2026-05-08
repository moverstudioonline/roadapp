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

    const raw = await request.text();
    console.log('STEP 2 raw text length', raw.length);

    let body: any;
    try {
      body = JSON.parse(raw);
      console.log('STEP 3 parsed body ok');
    } catch (e) {
      console.error('JSON.parse failed', e);
      return NextResponse.json(
        { error: 'bad json' },
        { status: 400 }
      );
    }

    console.log("ORDER BODY", body);

    // Extract and normalize body fields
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
    console.log('BODY CONTENT:', body);

    // Validate required coordinates
    const pickupLatNum = lat != null ? Number(lat) : null;
    const pickupLngNum = lng != null ? Number(lng) : null;

    if (pickupLatNum == null || isNaN(pickupLatNum) || pickupLngNum == null || isNaN(pickupLngNum)) {
      console.error('VALIDATION ERROR: invalid coords', { lat, lng });
      return NextResponse.json(
        { error: 'pickupLat and pickupLng are required and must be numbers' },
        { status: 400 }
      );
    }

    console.log('STEP 5 validation passed');

    // Get Supabase client and auth
    const supabase = await createServerSupabaseClient();
    console.log('STEP 6 supabase created');

    const auth = await supabase.auth.getUser();
    console.log('STEP 7 auth result', { hasUser: !!auth.data.user });

    // Prepare insert payload
    const insertPayload = {
      customer_id: auth.data.user?.id ?? null,
      pickup_address: address ?? null,
      pickup_lat: pickupLatNum,
      pickup_lng: pickupLngNum,
      notes: description ?? "",
      photo_url: photo_url ?? null,
      phone: phone ?? null,
      status: 'new',
    };

    console.log('STEP 8 insert payload', insertPayload);

    // Insert order
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert(insertPayload)
      .select('id,status,created_at')
      .single();

    console.log('SUPABASE INSERT RESULT', { orderData, orderError, errorMsg: orderError?.message, errorDetails: orderError });

    if (orderError) {
      console.error('SUPABASE INSERT ERROR FULL', orderError);
      return NextResponse.json(
        { error: orderError.message, details: orderError },
        { status: 400 }
      );
    }

    console.log('STEP 9 order inserted', { orderId: orderData?.id });

    // Insert order event
    await supabase.from('order_events').insert({
      order_id: orderData.id,
      event_type: 'order_created',
      payload: { source: 'customer_api' },
      created_by: auth.data.user?.id ?? null,
    });

    console.log('STEP 10 event inserted');
    console.log('STEP 11 returning success');

    return NextResponse.json({ ok: true, order: orderData }, { status: 201 });
  } catch (err) {
    console.error('FATAL POST ERROR', err);
    console.error('ERROR DETAILS', {
      message: err instanceof Error ? err.message : String(err),
      stack: err instanceof Error ? err.stack : null,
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
