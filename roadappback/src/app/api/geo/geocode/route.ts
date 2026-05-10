import { NextResponse } from "next/server";
import { geocodeAddress, reverseGeocode } from "@/lib/geo/nominatim";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    address?: string;
    lat?: number;
    lng?: number;
  };

  // Reverse geocode (coordinates -> address)
  if (body.lat != null && body.lng != null) {
    const result = await reverseGeocode(body.lat, body.lng);
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }
    return NextResponse.json({ ok: true, result });
  }

  // Forward geocode (address -> coordinates)
  if (body.address) {
    const result = await geocodeAddress(body.address);
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }
    return NextResponse.json({ ok: true, result });
  }

  return NextResponse.json(
    { error: "Provide either address or lat+lng" },
    { status: 400 }
  );
}
