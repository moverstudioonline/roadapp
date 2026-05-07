const endpoints = [
  "POST /api/auth/request-otp",
  "POST /api/auth/verify-otp",
  "POST /api/orders",
  "POST /api/geo/geocode",
  "POST /api/geo/eta"
];

export default function HomePage() {
  return (
    <main>
      <h1>Road Assistance MVP bootstrap</h1>
      <p>Next.js + Supabase base project is initialized.</p>

      <h2>Available API endpoints</h2>
      <ul>
        {endpoints.map((endpoint) => (
          <li key={endpoint}>
            <code>{endpoint}</code>
          </li>
        ))}
      </ul>

      <p>
        Карта с Leaflet + OpenStreetMap: <code>/request</code>
      </p>
    </main>
  );
}
