export type DriverLocationPoint = {
  lat: number;
  lng: number;
  captured_at?: string | null;
};

const EARTH_RADIUS_METERS = 6_371_000;

export function distanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
) {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_METERS * c;
}

function toRadians(degrees: number) {
  return (degrees * Math.PI) / 180;
}

export function parseLocationPoints(body: {
  lat?: number;
  lng?: number;
  points?: DriverLocationPoint[];
  p?: unknown;
}) {
  if (Array.isArray(body.points)) {
    return body.points.filter(
      (point) => point?.lat != null && point?.lng != null
    );
  }

  if (Array.isArray(body.p)) {
    return body.p
      .map((entry) => {
        if (!Array.isArray(entry) || entry.length < 2) {
          return null;
        }

        const lat = Number(entry[0]);
        const lng = Number(entry[1]);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
          return null;
        }

        return { lat, lng };
      })
      .filter((point): point is DriverLocationPoint => point != null);
  }

  if (body.lat != null && body.lng != null) {
    return [{ lat: body.lat, lng: body.lng }];
  }

  return [];
}

export function pickLatestLocationPoint(
  points: DriverLocationPoint[] | undefined,
  fallback: { lat?: number; lng?: number }
) {
  if (Array.isArray(points) && points.length > 0) {
    const latest = points[points.length - 1];
    if (latest?.lat != null && latest?.lng != null) {
      return { lat: latest.lat, lng: latest.lng };
    }
  }

  if (fallback.lat != null && fallback.lng != null) {
    return { lat: fallback.lat, lng: fallback.lng };
  }

  return null;
}

export function shouldPersistDriverLocationUpdate(
  previous: {
    current_lat: number | null;
    current_lng: number | null;
    last_seen_at: string | null;
  } | null,
  next: { lat: number; lng: number },
  options?: {
    minDistanceMeters?: number;
    minIntervalMs?: number;
  }
) {
  const minDistanceMeters = options?.minDistanceMeters ?? 15;
  const minIntervalMs = options?.minIntervalMs ?? 20_000;

  if (!previous?.current_lat || !previous.current_lng || !previous.last_seen_at) {
    return true;
  }

  const elapsedMs =
    Date.now() - new Date(previous.last_seen_at).getTime();
  if (!Number.isFinite(elapsedMs) || elapsedMs >= minIntervalMs) {
    return true;
  }

  const movedMeters = distanceMeters(
    previous.current_lat,
    previous.current_lng,
    next.lat,
    next.lng
  );

  return movedMeters >= minDistanceMeters;
}
