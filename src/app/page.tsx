export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,#f8fafc_0%,#eef2ff_52%,#e2e8f0_100%)] text-slate-900 antialiased">
      <div className="absolute inset-x-0 top-0 h-80 bg-[linear-gradient(135deg,rgba(30,41,59,0.96),rgba(15,23,42,0.82))]" />
      <div className="absolute left-[-6rem] top-24 h-64 w-64 rounded-full bg-amber-400/20 blur-3xl" />
      <div className="absolute right-[-4rem] top-44 h-72 w-72 rounded-full bg-sky-500/15 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-4 sm:px-6 lg:px-8">
        <header className="rounded-3xl border border-white/20 bg-slate-950/75 px-5 py-4 text-white shadow-2xl shadow-slate-950/20 backdrop-blur">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <img src="/images/appblogo.ico" alt="Асоциация ПЪТНА ПОМОЩ - България" className="h-14 w-14 rounded-2xl bg-white object-contain p-1 shadow-lg shadow-black/20" />
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-amber-200/80">Асоциация Пътна Помощ</p>
                <h1 className="text-xl font-semibold sm:text-2xl">България</h1>
              </div>
            </div>

            <div className="flex items-center gap-3 text-sm text-slate-200">
              <span className="hidden rounded-full border border-white/15 bg-white/5 px-3 py-1.5 sm:inline-flex">24/7 дежурство</span>
              <a href="tel:+359888080992" className="rounded-full border border-amber-300/40 bg-amber-400/15 px-4 py-2 font-semibold text-amber-100 transition hover:bg-amber-400/25">
                088 808 0992
              </a>
            </div>
          </div>
        </header>

        <section className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/80 px-4 py-2 text-sm text-slate-700 shadow-sm backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Бърза реакция, ясна комуникация, професионално обслужване
            </div>

            <div className="space-y-4">
              <h2 className="max-w-2xl text-4xl font-black leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                Денонощна пътна помощ на един клик разстояние
              </h2>
              <p className="max-w-xl text-lg leading-8 text-slate-600 sm:text-xl">
                Аварии, спукани гуми, репатриране и помощ на пътя с приоритет към бърза реакция и подреден процес.
              </p>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <a
                href="/request"
                className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 px-8 py-5 text-xl font-bold text-white shadow-[0_18px_40px_rgba(194,65,12,0.28)] transition hover:-translate-y-0.5 hover:from-amber-400 hover:to-orange-500"
              >
                Денонощна Пътна Помощ
              </a>

              <a
                href="tel:+359888080992"
                className="inline-flex items-center justify-center rounded-2xl border border-slate-300 bg-white px-7 py-5 text-base font-semibold text-slate-800 shadow-sm transition hover:border-slate-400 hover:bg-slate-50"
              >
                Обади се: 088 808 0992
              </a>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/70 bg-white/85 p-4 shadow-sm backdrop-blur">
                <div className="text-sm font-semibold text-slate-500">Дежурство</div>
                <div className="mt-1 text-lg font-bold text-slate-900">24/7</div>
              </div>
              <div className="rounded-2xl border border-white/70 bg-white/85 p-4 shadow-sm backdrop-blur">
                <div className="text-sm font-semibold text-slate-500">Оперативност</div>
                <div className="mt-1 text-lg font-bold text-slate-900">Бърза реакция</div>
              </div>
              <div className="rounded-2xl border border-white/70 bg-white/85 p-4 shadow-sm backdrop-blur">
                <div className="text-sm font-semibold text-slate-500">Контакт</div>
                <div className="mt-1 text-lg font-bold text-slate-900">Един ясен номер</div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-amber-500/15 via-white/50 to-sky-500/10 blur-2xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.14)]">
              <div className="border-b border-slate-100 px-6 py-4">
                <div className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Пътна помощ</div>
                <div className="mt-1 text-2xl font-extrabold text-slate-900">Готови за реакция по всяко време</div>
              </div>
              <img
                src="/images/appb_1_11zon.jpg"
                alt="Асоциация ПЪТНА ПОМОЩ - България"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </section>

        <footer className="pb-2 pt-6 text-center text-sm text-slate-500">
          Асоциация ПЪТНА ПОМОЩ - България
        </footer>
      </div>
    </main>
  );
}
