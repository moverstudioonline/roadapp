export function buildDriverNavigationLinks(lat: number, lng: number) {
  const destination = `${lat},${lng}`;

  return {
    googleMaps: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`,
    waze: `https://waze.com/ul?ll=${encodeURIComponent(destination)}&navigate=yes`,
  };
}

export function normalizePhoneForDial(phone: string | null | undefined) {
  if (!phone) return null;

  const digits = phone.replace(/[^\d+]/g, "");
  return digits.length > 0 ? digits : null;
}
