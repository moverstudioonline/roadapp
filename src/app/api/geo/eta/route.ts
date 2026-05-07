import { NextResponse } from "next/server";
import { getRoute, formatDuration } from "@/lib/geo/osrm";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    fromLat?: number;
    fromLng?: number;
    toLat?: number;
    toLng?: number;
  };

  const { fromLat, fromLng, toLat, toLng } = body;

  if (
    fromLat == null ||
    fromLng == null ||
    toLat == null ||
    toLng == null
  ) {
    return NextResponse.json(
      { error: "fromLat, fromLng, toLat, toLng are required" },
      { status: 400 }
    );
  }

  const route = await getRoute(fromLat, fromLng, toLat, toLng);

  if ("error" in route) {
    return NextResponse.json({ error: route.error }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    eta: {
      durationSeconds: route.durationSeconds,
      durationText: formatDuration(route.durationSeconds),
      distanceMeters: route.distanceMeters,
    },
  });
}
