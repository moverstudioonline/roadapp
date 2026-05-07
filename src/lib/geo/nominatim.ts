export type GeocodeResult = {
  lat: number;
  lng: number;
  displayName: string;
  address?: Record<string, string>;
};

export type GeocodeError = {
  error: string;
};

const NOMINATIM_BASE = "https://nominatim.openstreetmap.org";

export async function geocodeAddress(address: string): Promise<GeocodeResult | GeocodeError> {
  const url = new URL(`${NOMINATIM_BASE}/search`);
  url.searchParams.set("q", address);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "1");
  url.searchParams.set("addressdetails", "1");

  const response = await fetch(url.toString(), {
    headers: {
      "User-Agent": "RoadAssistanceApp/1.0 (admin@moverstudio.online)",
    },
  });

  if (!response.ok) {
    return { error: `Nominatim error: ${response.status}` };
  }

  const data = (await response.json()) as Array<{
    lat: string;
    lon: string;
    display_name: string;
    address?: Record<string, string>;
  }>;

  if (!data || data.length === 0) {
    return { error: "Address not found" };
  }

  const first = data[0];
  return {
    lat: parseFloat(first.lat),
    lng: parseFloat(first.lon),
    displayName: first.display_name,
    address: first.address,
  };
}

export async function reverseGeocode(lat: number, lng: number): Promise<GeocodeResult | GeocodeError> {
  const url = new URL(`${NOMINATIM_BASE}/reverse`);
  url.searchParams.set("lat", lat.toString());
  url.searchParams.set("lon", lng.toString());
  url.searchParams.set("format", "json");
  url.searchParams.set("addressdetails", "1");

  const response = await fetch(url.toString(), {
    headers: {
      "User-Agent": "RoadAssistanceApp/1.0 (admin@moverstudio.online)",
    },
  });

  if (!response.ok) {
    return { error: `Nominatim error: ${response.status}` };
  }

  const data = (await response.json()) as {
    lat: string;
    lon: string;
    display_name: string;
    address?: Record<string, string>;
  };

  if (!data || !data.display_name) {
    return { error: "Coordinates not found" };
  }

  return {
    lat: parseFloat(data.lat),
    lng: parseFloat(data.lon),
    displayName: data.display_name,
    address: data.address,
  };
}
