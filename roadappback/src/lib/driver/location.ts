export type DriverLocationClient = "app" | "web";

export function normalizeDriverLocationClient(
  value: unknown
): DriverLocationClient | null {
  if (value === "app" || value === "mobile") {
    return "app";
  }

  if (value === "web" || value === "desktop") {
    return "web";
  }

  return null;
}

export function inferDriverLocationClientFromUserAgent(
  userAgent: string | null | undefined
): DriverLocationClient | null {
  if (!userAgent) {
    return null;
  }

  const agent = userAgent.toLowerCase();
  if (/okhttp|dart|flutter/i.test(agent)) {
    return "app";
  }

  if (/mozilla|chrome|safari|firefox|edg\//i.test(agent)) {
    return "web";
  }

  return null;
}

export function isDriverLiveTrackingAvailable(
  client: DriverLocationClient | null | undefined,
  lat: number | null | undefined,
  lng: number | null | undefined
) {
  if (lat == null || lng == null) {
    return false;
  }

  return client === "app";
}
