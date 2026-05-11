export type DriverLocationSource = "desktop" | "mobile";

export function normalizeDriverLocationSource(
  value: unknown
): DriverLocationSource | null {
  if (value === "desktop" || value === "mobile") {
    return value;
  }

  return null;
}

export function inferDriverLocationSourceFromUserAgent(
  userAgent: string | null | undefined
): DriverLocationSource | null {
  if (!userAgent) {
    return null;
  }

  const agent = userAgent.toLowerCase();
  if (/android|iphone|ipad|ipod|mobile|flutter/i.test(agent)) {
    return "mobile";
  }

  if (/windows|macintosh|linux|cros/i.test(agent)) {
    return "desktop";
  }

  return null;
}

export function isDriverLiveTrackingAvailable(
  source: DriverLocationSource | null | undefined,
  lat: number | null | undefined,
  lng: number | null | undefined
) {
  if (lat == null || lng == null) {
    return false;
  }

  return source !== "desktop";
}
