const endpoints = [
  // Auth
  "POST /api/auth/request-otp",
  "POST /api/auth/verify-otp",
  // Orders
  "POST /api/orders",
  "GET  /api/orders?status=",
  // Driver
  "GET  /api/driver/orders",
  "POST /api/driver/orders/:id/accept",
  "POST /api/driver/orders/:id/reject",
  "POST /api/driver/orders/:id/status",
  "POST /api/driver/location",
  // Dispatch
  "POST /api/dispatch/suggest-driver",
  "POST /api/dispatch/assign",
  // Geo
  "POST /api/geo/geocode",
  "POST /api/geo/eta",
];

const links = [
  { href: "/request", label: "Клиент - нова заявка (карта)" },
  { href: "/dashboard", label: "Диспечърско табло" },
];

export default function HomePage() {
  return (
    <main style={{ padding: 24, maxWidth: 800, margin: "0 auto" }}>
      <h1>Road Assistance MVP</h1>
      <p>Next.js + Supabase + Leaflet + Twilio/Viber</p>

      <h2>Страници</h2>
      <ul>
        {links.map((link) => (
          <li key={link.href}>
            <a href={link.href} style={{ color: "#2563eb" }}>
              {link.label}
            </a>
          </li>
        ))}
      </ul>

      <h2>API Endpoints</h2>
      <ul style={{ fontSize: 14, lineHeight: 1.8 }}>
        {endpoints.map((endpoint) => (
          <li key={endpoint}>
            <code>{endpoint}</code>
          </li>
        ))}
      </ul>
    </main>
  );
}
