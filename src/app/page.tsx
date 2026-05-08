export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[linear-gradient(135deg,#1e293b_0%,#0f172a_28%,#f8fafc_70%,#eef2ff_100%)] text-slate-900 antialiased">
      <div className="absolute inset-0 bg-[radial-gradient(circle_800px_at_40%_top,rgba(194,65,12,0.08),rgba(30,41,59,0))]" />
      
      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img src="/images/appblogo.ico" alt="Асоциация ПЪТНА ПОМОЩ" className="h-12 w-12 rounded-xl bg-white object-contain p-1 shadow-lg" />
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.24em] text-amber-600">Пътна Помощ</div>
              <h1 className="text-lg font-black tracking-tight text-slate-950">България</h1>
            </div>
          </div>
          <a href="tel:+359888080992" className="rounded-full border border-amber-300 bg-amber-50 px-5 py-2.5 font-semibold text-amber-900 shadow-sm transition hover:bg-amber-100">
            📞 088 808 0992
          </a>
        </header>

        {/* Hero */}
        <section className="grid flex-1 items-center gap-8 py-12 md:grid-cols-2 lg:gap-16 lg:py-20">
          <div className="space-y-8">
            <div className="space-y-3">
              <div className="inline-flex rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-900">
                ✓ 24/7 дежурство, бърза реакция
              </div>
              <h2 className="text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl md:text-6xl">
                Денонощна пътна помощ
              </h2>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row">
              <a
                href="/request"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-orange-600 px-8 py-6 text-lg font-black text-white shadow-[0_20px_50px_rgba(194,65,12,0.32)] transition hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(194,65,12,0.4)]"
              >
                🚗 Нова заявка
              </a>
            </div>

            <div className="space-y-2 text-sm text-white">
              <p>✓ Аварии и спукани гуми</p>
              <p>✓ Репатриране и буксиране</p>
              <p>✓ Пътна помощ със професионален подход</p>
            </div>
          </div>

          <div className="relative hidden md:block">
            <div className="absolute -inset-6 roundwhite bg-gradient-to-br from-amber-400/20 via-white/50 to-sky-400/15 blur-3xl" />
            <div className="relative overflow-hidden rounded-[2.5rem] border-2 border-white/80 bg-white shadow-[0_32px_100px_rgba(15,23,42,0.16)]">
              <img
                src="/images/appb_1_11zon.jpg"
                alt="Пътна помощ"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/30 pt-6 text-center">
          <p className="text-sm font-semibold text-white">Асоциация ПЪТНА ПОМОЩ - България • Денонощна пътна помощ 24/7</p>
          <div className="mt-2 flex items-center justify-center gap-4">
            <a href="https://bapp-pi.vercel.app/dashboard" target="_blank" rel="noopener noreferrer" className="inline-block text-xs font-semibold text-amber-300 transition hover:text-amber-200 hover:underline">
              вход админ →
            </a>
            <a href="/driver/login" className="inline-block text-xs font-semibold text-emerald-300 transition hover:text-emerald-200 hover:underline">
              Вход за шофьори 🚗
            </a>
          </div>
        </footer>
      </div>
    </main>
  );
}
