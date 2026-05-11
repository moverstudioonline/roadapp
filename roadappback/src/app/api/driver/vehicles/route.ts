import { NextResponse } from "next/server";
import { getDriverForUser, requireLinkedDriver } from "@/lib/driver/access";
import { normalizeVehicle } from "@/lib/driver/vehicles";
import { createServerSupabaseAdminClient, createServerSupabaseClient } from "@/lib/supabase/server";
import type { SupabaseClient } from "@supabase/supabase-js";

function isRlsError(message: string) {
  return /row-level security|permission denied/i.test(message);
}

function getAdminClient() {
  try {
    return createServerSupabaseAdminClient();
  } catch {
    return null;
  }
}

async function readFleet(client: SupabaseClient, driverId: string) {
  const [{ data: vehicles, error: vehiclesError }, { data: driverRow, error: driverError }] =
    await Promise.all([
      client
        .from("vehicles")
        .select("id, driver_id, brand, plate, capacity_kg, type, capacity, created_at")
        .eq("driver_id", driverId)
        .order("created_at", { ascending: true }),
      client.from("drivers").select("active_vehicle_id").eq("id", driverId).maybeSingle(),
    ]);

  return { vehicles, vehiclesError, driverRow, driverError };
}

async function getFleet(supabase: SupabaseClient, driverId: string) {
  let fleet = await readFleet(supabase, driverId);

  if (
    (fleet.vehiclesError && isRlsError(fleet.vehiclesError.message)) ||
    (fleet.driverError && isRlsError(fleet.driverError.message))
  ) {
    const admin = getAdminClient();
    if (admin) {
      fleet = await readFleet(admin, driverId);
    }
  }

  if (fleet.vehiclesError) {
    return { error: fleet.vehiclesError.message, status: 500 as const };
  }

  if (fleet.driverError) {
    return { error: fleet.driverError.message, status: 500 as const };
  }

  const vehicles = (fleet.vehicles ?? []).map((row) => normalizeVehicle(row));
  const activeVehicleId =
    fleet.driverRow?.active_vehicle_id == null
      ? null
      : String(fleet.driverRow.active_vehicle_id);
  const activeVehicleMatches =
    activeVehicleId != null && vehicles.some((vehicle) => vehicle.id === activeVehicleId);

  return {
    vehicles,
    active_vehicle_id: activeVehicleMatches ? activeVehicleId : null,
  };
}

async function withAdminFallback<T>(
  supabase: SupabaseClient,
  operation: (client: SupabaseClient) => Promise<{ data: T | null; error: { message: string; code?: string } | null }>
) {
  const result = await operation(supabase);

  if (!result.error) {
    return result;
  }

  if (!isRlsError(result.error.message)) {
    return result;
  }

  const admin = getAdminClient();
  if (!admin) {
    return result;
  }

  return operation(admin);
}

async function vehicleBelongsToDriver(
  supabase: SupabaseClient,
  driverId: string,
  vehicleId: string
) {
  const lookup = async (client: SupabaseClient) =>
    client
      .from("vehicles")
      .select("id")
      .eq("id", vehicleId)
      .eq("driver_id", driverId)
      .maybeSingle();

  const { data, error } = await lookup(supabase);
  if (data) {
    return { ok: true as const };
  }

  if (error && !isRlsError(error.message)) {
    return { ok: false as const, error: error.message, status: 500 as const };
  }

  const admin = getAdminClient();
  if (!admin) {
    return { ok: false as const, error: "Автомобилът не е намерен в автопарка.", status: 404 as const };
  }

  const adminLookup = await lookup(admin);
  if (adminLookup.error) {
    return { ok: false as const, error: adminLookup.error.message, status: 500 as const };
  }

  if (!adminLookup.data) {
    return { ok: false as const, error: "Автомобилът не е намерен в автопарка.", status: 404 as const };
  }

  return { ok: true as const };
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

  const access = await requireLinkedDriver(supabase, auth.data.user.id);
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
    const insertPayload = {
      driver_id: access.driver.id,
      brand,
      plate,
      type: brand,
      capacity: String(capacityValue),
      capacity_kg: capacityValue,
    };

    const { data: created, error } = await withAdminFallback(supabase, (client) =>
      client
        .from("vehicles")
        .insert(insertPayload)
        .select("id, driver_id, brand, plate, capacity_kg, type, capacity, created_at")
        .single()
    );

    if (error || !created) {
      const message =
        error?.code === "23505"
          ? "Този регистрационен номер вече съществува."
          : error?.message || "Възникна грешка при добавяне на автомобил.";
      return NextResponse.json({ error: message }, { status: 400 });
    }

    if (body.select !== false) {
      const { error: updateError } = await withAdminFallback(supabase, (client) =>
        client
          .from("drivers")
          .update({ active_vehicle_id: created.id })
          .eq("id", access.driver.id)
          .select("id")
          .maybeSingle()
      );

      if (updateError) {
        return NextResponse.json({ error: updateError.message }, { status: 500 });
      }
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

  const access = await requireLinkedDriver(supabase, auth.data.user.id);
  if ("error" in access) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  const body = (await request.json()) as { vehicle_id?: string };
  const vehicleId = body.vehicle_id?.trim();

  if (!vehicleId) {
    return NextResponse.json({ error: "vehicle_id е задължителен." }, { status: 400 });
  }

  try {
    const ownership = await vehicleBelongsToDriver(supabase, access.driver.id, vehicleId);
    if (!ownership.ok) {
      return NextResponse.json({ error: ownership.error }, { status: ownership.status });
    }

    const { data: updatedDriver, error: updateError } = await withAdminFallback(supabase, (client) =>
      client
        .from("drivers")
        .update({ active_vehicle_id: vehicleId })
        .eq("id", access.driver.id)
        .select("id, active_vehicle_id")
        .maybeSingle()
    );

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    if (!updatedDriver) {
      return NextResponse.json(
        { error: "Неуспешно запазване на активния автомобил." },
        { status: 500 }
      );
    }

    const fleet = await getFleet(supabase, access.driver.id);
    if ("error" in fleet) {
      return NextResponse.json({
        vehicles: [],
        active_vehicle_id: updatedDriver.active_vehicle_id as string | null,
        warning: fleet.error,
      });
    }

    return NextResponse.json({
      ...fleet,
      active_vehicle_id: fleet.active_vehicle_id ?? (updatedDriver.active_vehicle_id as string | null),
    });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
