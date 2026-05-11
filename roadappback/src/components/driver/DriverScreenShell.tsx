"use client";

type DriverScreenShellProps = {
  driverName: string;
  preview?: boolean;
  onLogout?: () => void;
  children: React.ReactNode;
};

export function DriverScreenShell({
  driverName,
  preview,
  onLogout,
  children,
}: DriverScreenShellProps) {
  return (
    <main className="min-h-screen bg-[#0a0a0a] px-4 py-6 text-slate-100">
      <DriverScreenContent driverName={driverName} preview={preview} onLogout={onLogout}>
        {children}
      </DriverScreenContent>
    </main>
  );
}

function DriverScreenContent({
  children,
  driverName,
  onLogout,
  preview,
}: {
  children: React.ReactNode;
  driverName: string;
  onLogout?: () => void;
  preview?: boolean;
}) {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-md flex-col">
      <header className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Шофьор</div>
          <h1 className="mt-1 text-3xl font-semibold text-white">{driverName}</h1>
          <p className="mt-2 text-sm text-slate-400">
            Мобилен изглед за бързи действия по активната поръчка.
          </p>
        </div>
        {preview ? (
          <span className="rounded-full border border-[#06d001]/30 bg-[#06d001]/10 px-3 py-1 text-xs font-semibold text-[#7dff6a]">
            Preview
          </span>
        ) : (
          <button
            type="button"
            onClick={onLogout}
            className="rounded-2xl border border-white/10 bg-[#111111] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-white/20"
          >
            Изход
          </button>
        )}
      </header>
      <div className="space-y-6">{children}</div>
    </div>
  );
}
