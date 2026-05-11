"use client";

import { orderStatusLabel, orderStatusTone } from "@/lib/driver/display";
import { buildDriverNavigationLinks, normalizePhoneForDial } from "@/lib/driver/navigation";

export type DriverOrderView = {
  id: string;
  status: string;
  pickup_address: string | null;
  pickup_lat?: number | null;
  pickup_lng?: number | null;
  phone: string | null;
  vehicle_weight_kg?: number | null;
  vehicle_weight_tons?: number | null;
  photo_url?: string | null;
  notes: string | null;
};

type ActiveOrderPanelProps = {
  order: DriverOrderView | null;
  actionLoading?: boolean;
  onAccept?: () => void;
  onReject?: () => void;
  onStartRoute?: () => void;
  onArrive?: () => void;
  onComplete?: () => void;
};

export function ActiveOrderPanel({
  order,
  actionLoading,
  onAccept,
  onReject,
  onStartRoute,
  onArrive,
  onComplete,
}: ActiveOrderPanelProps) {
  if (!order) {
    return (
      <section className="rounded-3xl border border-dashed border-white/10 bg-[#111111] px-6 py-10 text-center">
        <div className="text-lg font-semibold text-white">Чакаме нова поръчка</div>
        <div className="mt-2 text-sm text-slate-400">Останете онлайн, за да получите следващата заявка.</div>
        <motionCardEmptyPulse />
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-white/10 bg-[#111111] p-5 shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
      <motionCardHeader order={order} />
      <motionCardDetails order={order} />
      <OrderQuickActions order={order} />
      <motionCardActions
        actionLoading={actionLoading}
        onAccept={onAccept}
        onArrive={onArrive}
        onComplete={onComplete}
        onReject={onReject}
        onStartRoute={onStartRoute}
        order={order}
      />
    </section>
  );
}

function motionCardEmptyPulse() {
  return <div className="mx-auto mt-6 h-2 w-24 animate-pulse rounded-full bg-[#06d001]/30" />;
}

function motionCardHeader({ order }: { order: DriverOrderView }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Поръчка</div>
        <div className="mt-1 text-xl font-semibold text-white">Активна поръчка</div>
      </div>
      <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${orderStatusTone(order.status)}`}>
        {orderStatusLabel(order.status)}
      </span>
    </div>
  );
}

function motionCardDetails({ order }: { order: DriverOrderView }) {
  return (
    <div className="mt-5 space-y-3 text-sm text-slate-300">
      <InfoRow icon="📍" label="Адрес" value={order.pickup_address || "Без адрес"} />
      <InfoRow icon="📞" label="Клиент" value={order.phone || "—"} />
      <InfoRow icon="⚖️" label="Тегло" value={formatOrderWeight(order)} />
      {order.notes ? <InfoRow icon="📝" label="Бележка" value={order.notes} /> : null}
    </div>
  );
}

function formatOrderWeight(order: DriverOrderView) {
  if (order.vehicle_weight_kg != null) {
    return `${order.vehicle_weight_kg} кг`;
  }

  if (order.vehicle_weight_tons != null) {
    return `${order.vehicle_weight_tons} т`;
  }

  return "—";
}

function OrderQuickActions({ order }: { order: DriverOrderView }) {
  const dialPhone = normalizePhoneForDial(order.phone);
  const hasCoordinates = order.pickup_lat != null && order.pickup_lng != null;
  const navigation = hasCoordinates
    ? buildDriverNavigationLinks(order.pickup_lat as number, order.pickup_lng as number)
    : null;

  return (
    <div className="mt-5 space-y-3">
      <div className="grid grid-cols-2 gap-3">
        {dialPhone ? (
          <a
            href={`tel:${dialPhone}`}
            className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-center text-sm font-semibold text-white transition hover:border-[#06d001]/30"
          >
            Обади се
          </a>
        ) : (
          <div className="rounded-2xl border border-white/5 bg-black/10 px-4 py-3 text-center text-sm text-slate-500">
            Няма телефон
          </div>
        )}

        {navigation ? (
          <>
            <a
              href={navigation.googleMaps}
              target="_blank"
              rel="noreferrer"
              className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-center text-sm font-semibold text-white transition hover:border-[#06d001]/30"
            >
              Google Maps
            </a>
            <a
              href={navigation.waze}
              target="_blank"
              rel="noreferrer"
              className="col-span-2 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-center text-sm font-semibold text-white transition hover:border-[#06d001]/30"
            >
              Waze
            </a>
          </>
        ) : (
          <div className="rounded-2xl border border-white/5 bg-black/10 px-4 py-3 text-center text-sm text-slate-500">
            Няма координати
          </div>
        )}
      </div>

      {order.photo_url ? (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/20">
          <div className="px-4 py-3 text-xs uppercase tracking-[0.16em] text-slate-500">
            Снимка от клиента
          </div>
          <img src={order.photo_url} alt="Снимка от клиента" className="max-h-64 w-full object-cover" />
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/10 px-4 py-3 text-sm text-slate-500">
          Клиентът все още не е качил снимка.
        </div>
      )}
    </div>
  );
}

function motionCardActions({
  actionLoading,
  onAccept,
  onArrive,
  onComplete,
  onReject,
  onStartRoute,
  order,
}: {
  actionLoading?: boolean;
  onAccept?: () => void;
  onArrive?: () => void;
  onComplete?: () => void;
  onReject?: () => void;
  onStartRoute?: () => void;
  order: DriverOrderView;
}) {
  return (
    <div className="mt-6 flex flex-wrap gap-3">
      {order.status === "assigned" ? (
        <>
          <ActionButton tone="primary" disabled={actionLoading} onClick={onAccept}>
            Приеми
          </ActionButton>
          <ActionButton tone="danger" disabled={actionLoading} onClick={onReject}>
            Откажи
          </ActionButton>
        </>
      ) : null}

      {order.status === "in_progress" ? (
        <ActionButton tone="primary" disabled={actionLoading} onClick={onStartRoute}>
          В движение
        </ActionButton>
      ) : null}

      {order.status === "on_route" || order.status === "in_progress" ? (
        <ActionButton tone="warning" disabled={actionLoading} onClick={onArrive}>
          Пристигнах
        </ActionButton>
      ) : null}

      {order.status !== "completed" && order.status !== "cancelled" ? (
        <ActionButton tone="success" disabled={actionLoading} onClick={onComplete}>
          Завърши
        </ActionButton>
      ) : null}
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/5 bg-black/20 px-4 py-3">
      <div className="text-xs uppercase tracking-[0.16em] text-slate-500">{label}</div>
      <div className="mt-1 text-base text-white">
        {icon} {value}
      </div>
    </div>
  );
}

function ActionButton({
  children,
  disabled,
  onClick,
  tone,
}: {
  children: React.ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  tone: "primary" | "danger" | "warning" | "success";
}) {
  const classes = {
    primary: "bg-[#06d001] text-[#0a0a0a] hover:bg-[#08f001]",
    danger: "bg-red-500 text-white hover:bg-red-400",
    warning: "bg-[#f7a000] text-[#0a0a0a] hover:bg-[#ffb31a]",
    success: "bg-emerald-500 text-white hover:bg-emerald-400",
  }[tone];

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex-1 rounded-2xl px-4 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${classes}`}
    >
      {children}
    </button>
  );
}
