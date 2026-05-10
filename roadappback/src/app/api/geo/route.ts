import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    endpoints: [
      "POST /api/geo/geocode - Forward/reverse geocoding via Nominatim",
      "POST /api/geo/eta - Route ETA via OSRM",
    ],
  });
}
