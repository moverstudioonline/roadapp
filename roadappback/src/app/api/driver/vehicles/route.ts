import { NextResponse } from "next/server";
import { getDriverForUser, requireDriverAccess } from "@/lib/driver/access";
import { normalizeVehicle } from "@/lib/driver/vehicles";
import { createServerSupabaseClient } from "@/lib/supabase/server";

async function getFleet(supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>, driverId: string) {
  const [{ data: vehicles, error: vehiclesError }, { data: driverRow, error: driverError }] =
    await Promise.all([
      supabase
        .from("vehicles")
        .select("id, driver_id, brand, plate, capacity_kg, type, capacity, created_at")
        .eq("driver_id", driverId)
        .order("created_at", { ascending: true }),
      supabase.from("drivers").select("active_vehicle_id").eq("id", driverId).single(),
    ]);

  if (vehiclesError) {
    return { error: vehiclesError.message, status: 500 as const };
  }

  if (driverError) {
    return { error: driverError.message, status: 500 as const };
  }

  return {
    vehicles: (vehicles ?? []).map((row) => normalizeVehicle(row)),
    active_vehicle_id: (driverRow?.active_vehicle_id as string | null) ?? null,
  };
}

export async function GET(request: Request) {
  const supabase = await createServerSupabaseClient(request);
  const auth = await supabase.auth.getUser();

  if (!auth.data.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const driver = await getDriverForUser(supabase, auth.data.user.id);
    if (!driver) {
      return NextResponse.json({ error: "Driver not found" }, { status: 404 });
    }

    const fleet = await getFleet(supabase, driver.id);
    if ("error" in fleet) {
      return NextResponse.json({ error: fleet.error }, { status: fleet.status });
    }

    return NextResponse.json(fleet);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient(request);
  const auth = await supabase.auth.getUser();

  if (!auth.data.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const access = await requireDriverAccess(supabase, auth.data.user.id);
  if ("error" in access) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  const body = (await request.json()) as {
    brand?: string;
    plate?: string;
    capacity_kg?: number | string;
    select?: boolean;
  };

  const brand = body.brand?.trim();
  const plate = body.plate?.trim().toUpperCase();
  const capacityValue =
    typeof body.capacity_kg === "number"
      ? body.capacity_kg
      : typeof body.capacity_kg === "string"
        ? Number(body.capacity_kg.replace(",", "."))
        : NaN;

  if (!brand) {
    return NextResponse.json({ error: "Марката е задължителна." }, { status: 400 });
  }

  if (!plate) {
    return NextResponse.json({ error: "Регистрационният номер е задължителен." }, { status: 400 });
  }

  if (!Number.isFinite(capacityValue) || capacityValue <= 0) {
    return NextResponse.json({ error: "Товароносимостта трябва да е положително число." }, { status: 400 });
  }

  try {
    const { data: created, error } = await supabase
      .from("vehicles")
      .insert({
        driver_id: access.driver.id,
        brand,
        plate,
        type: brand,
        capacity: String(capacityValue),
        capacity_kg: capacityValue,
      })
      .select("id, driver_id, brand, plate, capacity_kg, type, capacity, created_at")
      .single();

    if (error) {
      const message = error.code === "23505" ? "Този регистрационен номер вече съществува." : error.message;
      return NextResponse.json({ error: message }, { status: 400 });
    }

    if (body.select !== false) {
      await supabase
        .from("drivers")
        .update({ active_vehicle_id: created.id })
        .eq("id", access.driver.id);
    }

    const fleet = await getFleet(supabase, access.driver.id);
    if ("error" in fleet) {
      return NextResponse.json({ error: fleet.error }, { status: fleet.status });
    }

    return NextResponse.json({
      vehicle: normalizeVehicle(created),
      ...fleet,
    });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const supabase = await createServerSupabaseClient(request);
  const auth = await supabase.auth.getUser();

  if (!auth.data.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const access = await requireDriverAccess(supabase, auth.data.user.id);
  if ("error" in access) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  const body = (await request.json()) as { vehicle_id?: string };
  const vehicleId = body.vehicle_id?.trim();

  if (!vehicleId) {
    return NextResponse.json({ error: "vehicle_id е задължителен." }, { status: 400 });
  }

  try {
    const { data: vehicle, error: vehicleError } = await supabase
      .from("vehicles")
      .select("id")
      .eq("id", vehicleId)
      .eq("driver_id", access.driver.id)
      .maybeSingle();

    if (vehicleError) {
      return NextResponse.json({ error: vehicleError.message }, { status: 500 });
    }

    if (!vehicle) {
      return NextResponse.json({ error: "Автомобилът не е намерен в автопарка." }, { status: 404 });
    }

    const { error: updateError } = await supabase
      .from("drivers")
      .update({ active_vehicle_id: vehicleId })
      .eq("id", access.driver.id);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    const fleet = await getFleet(supabase, access.driver.id);
    if ("error" in fleet) {
      return NextResponse.json({ error: fleet.error }, { status: fleet.status });
    }

    return NextResponse.json(fleet);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
