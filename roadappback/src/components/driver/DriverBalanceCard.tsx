"use client";

type DriverEarningView = {
  id: string;
  amount: number;
  status: string;
  completed_at: string;
  order: {
    pickup_address: string;
    completed_at: string;
  };
};

type DriverBalanceCardProps = {
  monthlyCompletedOrders: number;
  totalCompletedOrders: number;
  monthLabel: string;
  earnings: DriverEarningView[];
  showHistory: boolean;
  onToggleHistory: () => void;
};

export function DriverBalanceCard({
  monthlyCompletedOrders,
  totalCompletedOrders,
  monthLabel,
  earnings,
  showHistory,
  onToggleHistory,
}: DriverBalanceCardProps) {
  return (
    <section className="space-y-4">
      <div className="rounded-3xl border border-white/10 bg-[#111111] p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Сметка</div>
            <div className="mt-1 text-3xl font-semibold text-[#7dff6a]">{monthlyCompletedOrders}</div>
            <div className="mt-1 text-sm text-slate-400">Изпълнени за {monthLabel}</div>
            <div className="mt-1 text-sm text-slate-400">Общо изпълнени: {totalCompletedOrders}</div>
          </div>
          <button
            type="button"
            onClick={onToggleHistory}
            className="rounded-2xl border border-white/10 bg-black/20 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-white/20"
          >
            {showHistory ? "Скрий" : "История"}
          </button>
        </div>
      </div>

      {showHistory ? <DriverEarningsHistory earnings={earnings} /> : null}
    </section>
  );
}

function DriverEarningsHistory({ earnings }: { earnings: DriverEarningView[] }) {
  if (earnings.length === 0) {
    return (
      <div className="rounded-3xl border border-white/10 bg-[#111111] p-5 text-center text-sm text-slate-400">
        Няма завършени поръчки
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-white/10 bg-[#111111] p-5">
      <div className="mb-4 text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">История</div>
      <div className="max-h-72 space-y-3 overflow-y-auto">
        {earnings.map((earning) => (
          <div
            key={earning.id}
            className="flex items-center justify-between rounded-2xl border border-white/5 bg-black/20 p-4"
          >
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-white">
                📍 {earning.order?.pickup_address || "Без адрес"}
              </div>
              <motionCardEarningDate earning={earning} />
            </div>
            <div className="text-right">
              <div className="text-sm font-bold text-[#7dff6a]">+{earning.amount.toFixed(2)} лв.</div>
              <motionCardEarningStatus earning={earning} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function motionCardEarningDate({ earning }: { earning: DriverEarningView }) {
  return (
    <div className="mt-1 text-xs text-slate-500">
      {new Date(earning.completed_at).toLocaleDateString("bg-BG")}
    </div>
  );
}

function motionCardEarningStatus({ earning }: { earning: DriverEarningView }) {
  return (
    <motionCardEarningStatusText earning={earning} />
  );
}

function motionCardEarningStatusText({ earning }: { earning: DriverEarningView }) {
  return (
    <div className={`text-xs ${earning.status === "paid" ? "text-[#7dff6a]" : "text-[#ffd27a]"}`}>
      {earning.status === "paid" ? "Изплатено" : "Чакащо"}
    </div>
  );
}
