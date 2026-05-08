import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { suggestDrivers } from "@/lib/dispatch/suggest";

type CreateOrderInput = {
  pickupAddress?: string;
};

export async function POST(req: Request) {
  console.log("STEP 1 start")

  try {
    const body = await req.json()

    console.log("BODY:", body)

    // Extract fields
    const {
      lat,
      lng,
      address,
      description,
      photo_url,
      phone,
      auto_detected_lat,
      auto_detected_lng,
      location_manually_adjusted,
      vehicle_weight_tons,
    } = body as any;

    const pickupLatNum = lat != null ? Number(lat) : null;
    const pickupLngNum = lng != null ? Number(lng) : null;

    if (pickupLatNum == null || isNaN(pickupLatNum) || pickupLngNum == null || isNaN(pickupLngNum)) {
      console.error('VALIDATION ERROR: invalid coords', { lat, lng });
      return Response.json({ error: 'pickupLat and pickupLng are required and must be numbers' }, { status: 400 });
    }

    const supabase = await createServerSupabaseClient();

    // Get auth user if present
    const auth = await supabase.auth.getUser();

    // Create order
    const insertPayload = {
      customer_id: auth.data.user?.id ?? null,
      pickup_address: address ?? null,
      pickup_lat: pickupLatNum,
      pickup_lng: pickupLngNum,
      notes: description ?? "",
      photo_url: photo_url ?? null,
      phone: phone ?? null,
      auto_detected_lat: auto_detected_lat != null ? Number(auto_detected_lat) : null,
      auto_detected_lng: auto_detected_lng != null ? Number(auto_detected_lng) : null,
      location_manually_adjusted: location_manually_adjusted === true,
      vehicle_weight_tons: vehicle_weight_tons != null ? Number(vehicle_weight_tons) : null,
      status: 'new',
    };

    console.log('INSERT PAYLOAD', insertPayload);

    const { data: createdOrder, error: insertError } = await supabase
      .from('orders')
      .insert(insertPayload)
      .select('*')
      .single();

    console.log('ORDER INSERT RESULT', { createdOrder, insertError });

    if (insertError) {
      console.error('SUPABASE INSERT ERROR', insertError);
      return Response.json({ error: insertError.message, details: insertError }, { status: 500 });
    }

    // Call matching engine directly (do not call the protected route)
    let assignedDriver: any = null;
    try {
      const candidates = await suggestDrivers({ pickupLat: pickupLatNum, pickupLng: pickupLngNum, limit: 5 });
      console.log('SUGGEST CANDIDATES', candidates?.length);

      if (candidates && candidates.length > 0) {
        const selected = candidates[0];
        console.log('SELECTED CANDIDATE', selected);

        // Race condition check: verify driver is still online and has no active orders
        const { data: driverCheck, error: driverCheckError } = await supabase
          .from('drivers')
          .select('status, orders!inner(id, status)')
          .eq('id', selected.driverId)
          .eq('status', 'online')
          .single();

        console.log('DRIVER CHECK RESULT', { driverCheck, driverCheckError });

        // Check if driver has active orders (assigned or on_route)
        const activeOrders = driverCheck?.orders?.filter(
          (o: any) => o.status === 'assigned' || o.status === 'on_route'
        ) || [];

        if (driverCheck && activeOrders.length === 0) {
          // Driver is available, assign them and mark driver as busy
          const { data: updatedOrder, error: updateError } = await supabase
            .from('orders')
            .update({ driver_id: selected.driverId, status: 'assigned' })
            .eq('id', createdOrder.id)
            .eq('status', 'new') // Only assign if order is still new (another safety check)
            .select('*')
            .single();

          console.log('ORDER UPDATE RESULT', { updatedOrder, updateError });

          if (updateError) {
            console.error('ORDER UPDATE ERROR', updateError);
          } else {
            // Mark driver as busy to prevent double booking
            const { error: driverUpdateError } = await supabase
              .from('drivers')
              .update({ status: 'busy' })
              .eq('id', selected.driverId);

            if (driverUpdateError) {
              console.error('DRIVER STATUS UPDATE ERROR', driverUpdateError);
            } else {
              console.log('DRIVER MARKED AS BUSY', selected.driverId);
            }
            assignedDriver = selected;
          }
        } else {
          console.warn('DRIVER NO LONGER AVAILABLE', { driverId: selected.driverId, activeOrders: activeOrders.length });
        }
      }
    } catch (err) {
      console.error('SUGGEST DRIVERS ERROR', err);
    }

    // Optionally insert an order event for created/assigned
    try {
      await supabase.from('order_events').insert({
        order_id: createdOrder.id,
        event_type: assignedDriver ? 'order_assigned' : 'order_created',
        payload: assignedDriver ? { driver: assignedDriver } : {},
        created_by: auth.data.user?.id ?? null,
      });
    } catch (e) {
      console.warn('Failed to insert order_event', e);
    }

    // Return the created order (or updated order if assigned)
    const { data: finalOrder } = await supabase.from('orders').select('*').eq('id', createdOrder.id).single();

    return Response.json({ ok: true, order: finalOrder, assignedDriver });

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

export async function GET(request: Request) {
  console.log("GET ORDERS START")

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  const supabase = await createServerSupabaseClient();

  // If id is provided, fetch single order (for polling)
  if (id) {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      return Response.json({ error: error.message }, { status: 500 });
    }

    return Response.json(data);
  }

  // Otherwise fetch all orders (for dashboard)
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
