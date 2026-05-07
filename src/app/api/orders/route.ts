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
    console.log('STEP 2 raw text', raw);

    let body: any;
    try {
      body = JSON.parse(raw);
      console.log('STEP 3 parsed body', body);
    } catch (e) {
      console.error('JSON.parse failed', e);
      return NextResponse.json(
        { error: 'bad json' },
        { status: 400 }
      );
    }

    console.log('STEP 4 diagnostic test ok');
    return NextResponse.json({ ok: true });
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
