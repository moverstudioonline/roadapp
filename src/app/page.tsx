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
    <main className="min-h-screen bg-white text-gray-900 antialiased">
      <header className="bg-white border-b">
        <div className="max-w-5xl mx-auto px-6 py-6 flex items-center gap-4">
          <img src="/images/appblogo.ico" alt="App logo" className="w-12 h-12 object-contain" />
          <div>
            <h1 className="text-2xl font-extrabold">Асоциация ПЪТНА ПОМОЩ - България</h1>
            <p className="text-sm text-gray-500">Страница · Спешна пътна помощ</p>
          </div>
        </div>
      </header>

      <section className="max-w-5xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="space-y-6">
          <h2 className="text-3xl md:text-4xl font-bold">Денонощна Пътна Помощ</h2>
          <p className="text-lg text-gray-700">Бърза и надеждна помощ на пътя — аварии, спукани гуми, репатриране и аварийни услуги.</p>

          <a
            href="https://bapp-pi.vercel.app/request"
            className="inline-block bg-blue-600 text-white text-lg font-semibold px-6 py-4 rounded-lg shadow hover:bg-blue-700"
          >
            Денонощна Пътна Помощ
          </a>

          <div className="mt-6 text-sm text-gray-700 space-y-2">
            <div className="flex items-center gap-2">
              <span className="font-medium">Телефон:</span>
              <a href="tel:+359888080992" className="text-blue-600">088 808 0992</a>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-medium">Email:</span>
              <a href="mailto:office.appbg@gmail.com" className="text-blue-600">office.appbg@gmail.com</a>
            </div>
            <div className="text-gray-500">© Асоциация ПЪТНА ПОМОЩ - България</div>
          </div>
        </div>

        <div className="flex items-center justify-center">
          <img src="/images/appb_1_11zon.jpg" alt="Road assistance" className="w-full h-auto rounded-lg shadow-lg object-cover" />
        </div>
      </section>

      <footer className="border-t mt-12">
        <div className="max-w-5xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-sm text-gray-600">Асоциация ПЪТНА ПОМОЩ - България</div>
          <div className="flex gap-4">
            <a href="https://bapp-pi.vercel.app/dashboard" className="text-sm text-gray-700 hover:underline">Административен панел</a>
            <a href="/request" className="text-sm text-gray-700 hover:underline">Нова заявка</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
