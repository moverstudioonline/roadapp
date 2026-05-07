export type RouteResult = {
  distanceMeters: number;
  durationSeconds: number;
  geometry?: string;
};

export type RouteError = {
  error: string;
};

const OSRM_BASE = "https://router.project-osrm.org";

export async function getRoute(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number
): Promise<RouteResult | RouteError> {
  const coordinates = `${fromLng},${fromLat};${toLng},${toLat}`;
  const url = `${OSRM_BASE}/route/v1/driving/${coordinates}?overview=false`;

  const response = await fetch(url);

  if (!response.ok) {
    return { error: `OSRM error: ${response.status}` };
  }

  const data = (await response.json()) as {
    code: string;
    routes?: Array<{
      distance: number;
      duration: number;
      geometry?: string;
    }>;
  };

  if (data.code !== "Ok" || !data.routes || data.routes.length === 0) {
    return { error: "No route found" };
  }

  const route = data.routes[0];
  return {
    distanceMeters: route.distance,
    durationSeconds: route.duration,
    geometry: route.geometry,
  };
}

export function formatDuration(seconds: number): string {
  const minutes = Math.ceil(seconds / 60);
  if (minutes < 60) {
    return `${minutes} мин`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) {
    return `${hours} ч`;
  }
  return `${hours} ч ${remainingMinutes} мин`;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} м`;
  }
  const km = (meters / 1000).toFixed(1);
  return `${km} км`;
}
