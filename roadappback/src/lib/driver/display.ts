export type DriverPresence = "online" | "busy" | "offline";

export const DRIVER_STATUS_OPTIONS: {
  value: DriverPresence;
  label: string;
  hint: string;
}[] = [
  { value: "online", label: "Онлайн", hint: "Готов за нова поръчка" },
  { value: "busy", label: "Зает", hint: "Работите по активна поръчка" },
  { value: "offline", label: "Офлайн", hint: "Не получавате нови заявки" },
];

export function normalizeDriverPresence(status: string | null | undefined): DriverPresence {
  if (status === "online" || status === "busy" || status === "offline") {
    return status;
  }

  return "offline";
}

export function resolveDriverPresenceWithActiveOrder(
  status: string | null | undefined,
  hasActiveOrder: boolean
): DriverPresence {
  const normalized = normalizeDriverPresence(status);
  if (hasActiveOrder && normalized === "online") {
    return "busy";
  }

  return normalized;
}

export function driverPresenceTone(status: DriverPresence) {
  switch (status) {
    case "online":
      return {
        ring: "ring-[#06d001]/50",
        glow: "shadow-[0_0_32px_rgba(6,208,1,0.28)]",
        chip: "bg-[#06d001]/25 text-[#d6ffb4] border-[#06d001] border-2 shadow-[0_0_20px_rgba(6,208,1,0.2)]",
        dot: "bg-[#06d001]",
      };
    case "busy":
      return {
        ring: "ring-[#f7a000]/50",
        glow: "shadow-[0_0_32px_rgba(247,160,0,0.24)]",
        chip: "bg-[#f7a000]/25 text-[#ffe2a3] border-[#f7a000] border-2 shadow-[0_0_20px_rgba(247,160,0,0.18)]",
        dot: "bg-[#f7a000]",
      };
    default:
      return {
        ring: "ring-slate-400/40",
        glow: "shadow-none",
        chip: "bg-slate-500/20 text-slate-100 border-slate-400 border-2",
        dot: "bg-slate-400",
      };
  }
}

export function orderStatusLabel(status: string) {
  switch (status) {
    case "assigned":
      return "Нова заявка";
    case "in_progress":
      return "Приета";
    case "on_route":
      return "В движение";
    case "arrived":
      return "На място";
    case "completed":
      return "Завършена";
    case "cancelled":
      return "Отказана";
    default:
      return status;
  }
}

export function orderStatusTone(status: string) {
  switch (status) {
    case "assigned":
      return "bg-sky-500/15 text-sky-200 border-sky-400/30";
    case "in_progress":
    case "on_route":
      return "bg-[#06d001]/15 text-[#7dff6a] border-[#06d001]/30";
    case "arrived":
      return "bg-[#f7a000]/15 text-[#ffd27a] border-[#f7a000]/30";
    case "completed":
      return "bg-emerald-500/15 text-emerald-200 border-emerald-400/30";
    case "cancelled":
      return "bg-red-500/15 text-red-200 border-red-400/30";
    default:
      return "bg-white/5 text-slate-300 border-white/10";
  }
}
