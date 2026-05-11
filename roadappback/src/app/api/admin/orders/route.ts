import { NextResponse } from "next/server";
import { createServerSupabaseAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
  Pragma: "no-cache",
};

function jsonResponse(body: unknown, init?: ResponseInit) {
  return NextResponse.json(body, {
    ...init,
    headers: {
      ...NO_STORE_HEADERS,
      ...(init?.headers ?? {}),
    },
  });
}

type OrderRow = {
  id: string;
  driver_id: string | null;
  status: string;
  pickup_lat: number | null;
  pickup_lng: number | null;
  vehicle_weight_kg: number | null;
  vehicle_weight_tons: number | null;
  completed_at: string | null;
};

type DriverRow = {
  id: string;
  full_name?: string | null;
  phone_number?: string | null;
  vehicle_type?: string | null;
  current_lat?: number | null;
  current_lng?: number | null;
  max_load_capacity?: number | null;
  status?: string;
};

function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export async function GET() {
  try {
    const supabase = await createServerSupabaseAdminClient();

    const { data: orders, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return jsonResponse({ error: error.message }, { status: 500 });
    }

    // Вземи driver данните отделно за поръчките с driver_id
    const driverIds = [...new Set(orders
      .map((o: OrderRow) => o.driver_id)
      .filter(Boolean))];

    let driversMap: Record<string, DriverRow> = {};

    if (driverIds.length > 0) {
      const { data: drivers } = await supabase
        .from("drivers")
        .select("id, full_name, phone_number, vehicle_type")
        .in("id", driverIds);

      driversMap = Object.fromEntries(
        (drivers || []).map((d: DriverRow) => [d.id, d])
      );
    }

    const ordersWithDrivers = orders.map((o: OrderRow) => ({
      ...o,
      driver: o.driver_id ? driversMap[o.driver_id] ?? null : null,
    }));

    return jsonResponse(ordersWithDrivers, { headers: NO_STORE_HEADERS });
  } catch (err) {
    return jsonResponse(
      { error: String(err) },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createServerSupabaseAdminClient();
    const body = (await request.json()) as {
      orderId: string;
      driverId?: string | null;
      status?: string;
      transferToNextNearest?: boolean;
    };

    const { orderId, driverId, status, transferToNextNearest } = body;

    if (!orderId) {
      return jsonResponse(
        { error: "orderId is required" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const { data: existingOrder, error: existingOrderError } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .maybeSingle();

    if (existingOrderError) {
      console.error("[admin/orders] fetch existing order error", existingOrderError);
      return jsonResponse({ error: existingOrderError.message }, { status: 500 });
    }

    if (!existingOrder) {
      return jsonResponse(
        { error: "Поръчката не е намерена" },
        { status: 404 }
      );
    }

    const currentStatus = String(existingOrder.status ?? "").toLowerCase();
    const requestedStatus = status ? String(status).toLowerCase() : undefined;

    if (currentStatus === "completed" || currentStatus === "cancelled") {
      if (requestedStatus === currentStatus) {
        return jsonResponse({ ok: true, order: existingOrder, noop: true });
      }

      console.error("[admin/orders] rejected closed order patch", {
        orderId,
        currentStatus,
        requestedStatus,
        transferToNextNearest,
      });

      return jsonResponse(
        { error: "Поръчката е приключена" },
        { status: 400 }
      );
    }

    if (transferToNextNearest) {
      console.log("ACTION START", {
        action: "transfer",
        orderId,
        existingDriverId: existingOrder.driver_id,
      });

      if (!existingOrder.driver_id) {
        return jsonResponse(
          { error: "Поръчката не е зачислена към шофьор" },
          { status: 400 }
        );
      }

      const pickupLat = Number(existingOrder.pickup_lat);
      const pickupLng = Number(existingOrder.pickup_lng);

      if (isNaN(pickupLat) || isNaN(pickupLng)) {
        return jsonResponse(
          { error: "Липсват валидни координати за поръчката" },
          { status: 400 }
        );
      }

      const orderWeightKg =
        existingOrder.vehicle_weight_kg != null
          ? Number(existingOrder.vehicle_weight_kg)
          : existingOrder.vehicle_weight_tons != null
            ? Number(existingOrder.vehicle_weight_tons) * 1000
            : null;

      const { data: onlineDrivers, error: driversError } = await supabase
        .from("drivers")
        .select("id, current_lat, current_lng, max_load_capacity")
        .eq("status", "online");

      if (driversError) {
        return jsonResponse({ error: driversError.message }, { status: 500 });
      }

      const candidates = (onlineDrivers || [])
        .filter((driver: DriverRow) => {
          if (driver.id === existingOrder.driver_id) return false;
          if (driver.current_lat == null || driver.current_lng == null) return false;

          if (orderWeightKg != null && driver.max_load_capacity != null) {
              return Number(driver.max_load_capacity) * 1000 >= orderWeightKg;
          }

          return true;
        })
        .map((driver: DriverRow) => ({
          ...driver,
          distanceKm: haversineDistanceKm(
            pickupLat,
            pickupLng,
            Number(driver.current_lat),
            Number(driver.current_lng)
          ),
        }))
        .sort((a, b) => a.distanceKm - b.distanceKm);

      if (candidates.length === 0) {
        return jsonResponse(
          { error: "Няма подходящ наличен шофьор за прехвърляне" },
          { status: 404 }
        );
      }

      const nextDriver = candidates[0];

      const { data: updatedOrder, error: transferError } = await supabase
        .from("orders")
        .update({ driver_id: nextDriver.id })
        .eq("id", orderId)
        .select()
        .single();

      if (transferError) {
        console.error("[admin/orders] transfer order update error", transferError);
        return jsonResponse({ error: transferError.message }, { status: 500 });
      }

      console.log("ORDER UPDATED", updatedOrder);

      const { data: oldDriverResult, error: oldDriverError } = await supabase
        .from("drivers")
        .update({ status: "online" })
        .eq("id", existingOrder.driver_id)
        .select()
        .single();

      if (oldDriverError) {
        console.error("[admin/orders] old driver release error", oldDriverError);
        return jsonResponse({ error: oldDriverError.message }, { status: 500 });
      }

      console.log("DRIVER UPDATED", oldDriverResult);

      const { data: newDriverResult, error: newDriverError } = await supabase
        .from("drivers")
        .update({ status: "busy" })
        .eq("id", nextDriver.id)
        .select()
        .single();

      if (newDriverError) {
        console.error("[admin/orders] new driver busy error", newDriverError);
        return jsonResponse({ error: newDriverError.message }, { status: 500 });
      }

      console.log("DRIVER UPDATED", newDriverResult);

      const { data: finalOrderState, error: finalOrderStateError } = await supabase
        .from("orders")
        .select("id, status, driver_id, completed_at")
        .eq("id", orderId)
        .single();

      if (finalOrderStateError) {
        console.error("[admin/orders] final transfer order state error", finalOrderStateError);
        return jsonResponse({ error: finalOrderStateError.message }, { status: 500 });
      }

      const { data: finalOldDriverState, error: finalOldDriverStateError } = await supabase
        .from("drivers")
        .select("id, status")
        .eq("id", existingOrder.driver_id)
        .single();

      if (finalOldDriverStateError) {
        console.error("[admin/orders] final old driver state error", finalOldDriverStateError);
        return jsonResponse({ error: finalOldDriverStateError.message }, { status: 500 });
      }

      const { data: finalNewDriverState, error: finalNewDriverStateError } = await supabase
        .from("drivers")
        .select("id, status")
        .eq("id", nextDriver.id)
        .single();

      if (finalNewDriverStateError) {
        console.error("[admin/orders] final new driver state error", finalNewDriverStateError);
        return jsonResponse({ error: finalNewDriverStateError.message }, { status: 500 });
      }

      console.log("FINAL DB STATE", {
        order: finalOrderState,
        oldDriver: finalOldDriverState,
        newDriver: finalNewDriverState,
      });

      return jsonResponse({
        ok: true,
        order: updatedOrder,
        transferredToDriverId: nextDriver.id,
      });
    }

    const updateData: {
      status?: string;
      driver_id?: string | null;
      completed_at?: string;
    } = {};
    if (requestedStatus !== undefined) updateData.status = requestedStatus;
    if (driverId !== undefined) updateData.driver_id = driverId;

    if (
      driverId &&
      driverId !== existingOrder.driver_id &&
      currentStatus === "new" &&
      updateData.status === undefined
    ) {
      updateData.status = "assigned";
    }

    // Set completed_at when marking as completed
    if (requestedStatus === "completed") {
      updateData.completed_at = new Date().toISOString();
    }

    if (Object.keys(updateData).length === 0) {
      return jsonResponse(
        { error: "No fields to update" },
        { status: 400 }
      );
    }

    const { data: updatedOrder, error } = await supabase
      .from("orders")
      .update(updateData)
      .eq("id", orderId)
      .select()
      .single();

    if (error) {
      console.error("[admin/orders] update order error", error);
      return jsonResponse({ error: error.message }, { status: 500 });
    }

    console.log("ORDER UPDATED", updatedOrder);

    if (["cancelled", "completed"].includes(String(requestedStatus)) && existingOrder.driver_id) {
      // STEP 1: Release driver FIRST — always
      const { error: releaseError } = await supabase
        .from("drivers")
        .update({ status: "online" })
        .eq("id", existingOrder.driver_id);

      if (releaseError) {
        console.error("[admin/orders] release driver error", releaseError);
        return jsonResponse({ error: releaseError.message }, { status: 500 });
      }

      // STEP 2: Earnings — optional, never blocks
      if (requestedStatus === "completed") {
        try {
          const earningAmount = existingOrder.price_estimate || 0;
          await supabase.from("driver_earnings").upsert({
            driver_id: existingOrder.driver_id,
            order_id: existingOrder.id,
            amount: earningAmount,
            status: "pending",
            completed_at: new Date().toISOString(),
          }, { onConflict: "order_id" });
        } catch (e) {
          console.error("[admin/orders] earnings insert failed (non-blocking)", e);
        }
      }
    }

    // При смяна на шофьор — стария става online, новия busy
    if (driverId && driverId !== existingOrder.driver_id) {
      if (existingOrder.driver_id) {
        const { data: oldDriverResult, error: oldDriverError } = await supabase
          .from("drivers")
          .update({ status: "online" })
          .eq("id", existingOrder.driver_id)
          .select()
          .single();

        if (oldDriverError) {
          console.error("[admin/orders] old driver release error", oldDriverError);
          return jsonResponse({ error: oldDriverError.message }, { status: 500 });
        }

        console.log("DRIVER UPDATED", oldDriverResult);
      }
      const { data: newDriverResult, error: newDriverError } = await supabase
        .from("drivers")
        .update({ status: "busy" })
        .eq("id", driverId)
        .select()
        .maybeSingle();

      if (newDriverError) {
        console.error("[admin/orders] new driver busy error", newDriverError);
      } else {
        console.log("DRIVER UPDATED", newDriverResult);
      }
    }

    const { data: finalOrderState, error: finalOrderStateError } = await supabase
      .from("orders")
      .select("id, status, driver_id, completed_at")
      .eq("id", orderId)
      .single();

    if (finalOrderStateError) {
      console.error("[admin/orders] final order state error", finalOrderStateError);
      return jsonResponse({ error: finalOrderStateError.message }, { status: 500 });
    }

    const { data: finalDriverState, error: finalDriverStateError } = existingOrder.driver_id
      ? await supabase
          .from("drivers")
          .select("id, status")
          .eq("id", existingOrder.driver_id)
          .single()
      : { data: null, error: null };

    if (finalDriverStateError) {
      console.error("[admin/orders] final driver state error", finalDriverStateError);
      return jsonResponse({ error: finalDriverStateError.message }, { status: 500 });
    }

    console.log("FINAL DB STATE", {
      order: finalOrderState,
      driver: finalDriverState,
    });

    return jsonResponse({ ok: true, order: updatedOrder });
  } catch (err) {
    return jsonResponse(
      { error: String(err) },
      { status: 500 }
    );
  }
}
