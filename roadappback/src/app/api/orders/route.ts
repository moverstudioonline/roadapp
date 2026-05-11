import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { suggestDrivers } from "@/lib/dispatch/suggest";

type CreateOrderBody = {
  lat?: number | string;
  lng?: number | string;
  address?: string;
  description?: string;
  photo_url?: string | null;
  phone?: string | null;
  auto_detected_lat?: number | string | null;
  auto_detected_lng?: number | string | null;
  location_manually_adjusted?: boolean;
  vehicle_weight_tons?: number | string | null;
  vehicle_weight_kg?: number | string | null;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as CreateOrderBody;
    console.log('[orders] POST request body', body);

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
    } = body;

    const pickupLatNum = lat != null ? Number(lat) : null;
    const pickupLngNum = lng != null ? Number(lng) : null;

    if (pickupLatNum == null || isNaN(pickupLatNum) || pickupLngNum == null || isNaN(pickupLngNum)) {
      return NextResponse.json({ error: 'pickupLat and pickupLng are required and must be numbers' }, { status: 400 });
    }

    const supabase = await createServerSupabaseClient();

    // Get auth user if present
    const auth = await supabase.auth.getUser();

    if (auth.error || !auth.data.user?.id) {
      return NextResponse.json(
        { error: "Authentication required to create an order" },
        { status: 401 }
      );
    }

    const { data: customerProfile, error: profileError } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", auth.data.user.id)
      .maybeSingle();

    if (profileError) {
      return NextResponse.json({ error: profileError.message }, { status: 500 });
    }

    if (!customerProfile) {
      return NextResponse.json(
        { error: "Customer profile is missing. Please sign in again." },
        { status: 400 }
      );
    }

    // Create order
    const insertPayload = {
      customer_id: auth.data.user.id,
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

    const { data: createdOrder, error: insertError } = await supabase
      .from('orders')
      .insert(insertPayload)
      .select('*')
      .single();

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    // Call matching engine directly (do not call the protected route)
    let assignedDriver:
      | {
          driverId: string;
          fullName: string;
          phone: string;
          currentLat: number | null;
          currentLng: number | null;
          status: string;
          activeOrdersCount: number;
          lastAssignmentAt: string | null;
          distanceKm: number | null;
          vehiclePlate: string | null;
          vehicleType: string | null;
          score: number;
        }
      | null = null;
    try {
      console.log('[orders] Calling suggestDrivers with', {
        pickupLat: pickupLatNum,
        pickupLng: pickupLngNum,
        vehicleWeightKg: body.vehicle_weight_kg ?? null,
      });
      const candidates = await suggestDrivers({
        pickupLat: pickupLatNum,
        pickupLng: pickupLngNum,
        vehicleWeightKg: body.vehicle_weight_kg ?? null,
        limit: 5
      });
      console.log('[orders] suggestDrivers returned', candidates?.length, 'candidates');

      if (candidates && candidates.length > 0) {
        const selected = candidates[0];

        // Race condition check: verify driver is still online and has no active orders
        const { data: driverCheck } = await supabase
          .from('drivers')
          .select('status')
          .eq('id', selected.driverId)
          .single();

        // If driver is online, fetch their active orders separately (no join)
        let activeOrders: Array<{ id: string; status: string }> = [];
        if (driverCheck && driverCheck.status === 'online') {
            const { data: driverOrders } = await supabase
            .from('orders')
            .select('id, status')
            .eq('driver_id', selected.driverId)
            .in('status', ['assigned', 'in_progress']);
          activeOrders = driverOrders || [];
        }

        if (driverCheck && activeOrders.length === 0) {
          // Driver is online, assign them and mark driver as busy
          const { data: updatedOrder, error: updateError } = await supabase
            .from('orders')
            .update({ driver_id: selected.driverId, status: 'assigned' })
            .eq('id', createdOrder.id)
            .eq('status', 'new') // Only assign if order is still new (another safety check)
            .select('*')
            .single();

          if (updateError || !updatedOrder) {
            console.error('[orders] auto-assign order update error', updateError);
            return NextResponse.json(
              { error: updateError?.message || 'Failed to persist auto-assigned order' },
              { status: 500 }
            );
          }

          console.log('ORDER DB UPDATED', updatedOrder);

          // Mark driver as busy to prevent double booking
          const { data: busyDriver, error: driverBusyError } = await supabase
            .from('drivers')
            .update({ status: 'busy' })
            .eq('id', selected.driverId)
            .select('id, status')
            .single();

          if (driverBusyError || !busyDriver) {
            console.error('[orders] auto-assign driver busy update error', driverBusyError);

            // Attempt to roll back the order so we do not leave a half-assigned state.
            const { error: rollbackError } = await supabase
              .from('orders')
              .update({ driver_id: null, status: 'new' })
              .eq('id', createdOrder.id)
              .select('*')
              .single();

            if (rollbackError) {
              console.error('[orders] auto-assign rollback error', rollbackError);
            }

            return NextResponse.json(
              { error: driverBusyError?.message || 'Failed to persist assigned driver status' },
              { status: 500 }
            );
          }

          console.log('DRIVER DB UPDATED', busyDriver);
          assignedDriver = selected;
        }
      }
    } catch (err) {
      // Silent fail - driver assignment is optional
    }

    // Return the created order (or updated order if assigned)
    const { data: finalOrder } = await supabase.from('orders').select('*').eq('id', createdOrder.id).single();

    return NextResponse.json({ ok: true, order: finalOrder, assignedDriver });

  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  const supabase = await createServerSupabaseClient();

  // If id is provided, fetch single order (for polling)
  if (id) {
    const { data, error } = await supabase
      .from('orders')
      .select('*, driver:driver_id(full_name, phone_number, vehicle_type, current_lat, current_lng)')
      .eq('id', id)
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  }

  // Otherwise fetch all orders (for dashboard)
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
