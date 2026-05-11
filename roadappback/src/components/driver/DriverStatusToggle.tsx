"use client";

import {
  DRIVER_STATUS_OPTIONS,
  type DriverPresence,
  driverPresenceTone,
} from "@/lib/driver/display";

type DriverStatusToggleProps = {
  value: DriverPresence;
  disabled?: boolean;
  onChange: (status: DriverPresence) => void;
};

export function DriverStatusToggle({ value, disabled, onChange }: DriverStatusToggleProps) {
  const activeTone = driverPresenceTone(value);
  const activeOption = DRIVER_STATUS_OPTIONS.find((option) => option.value === value);

  return (
    <section className="space-y-3">
      <div
        className={`rounded-3xl border border-white/10 bg-[#111111] p-4 ring-1 ${activeTone.ring} ${activeTone.glow}`}
      >
        <motionCardHeader activeOption={activeOption} activeTone={activeTone} value={value} />
      </div>

      <div className="grid grid-cols-3 gap-2">
        {DRIVER_STATUS_OPTIONS.map((option) => {
          const selected = option.value === value;
          const tone = driverPresenceTone(option.value);

          return (
            <button
              key={option.value}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              onClick={() => onChange(option.value)}
              className={`rounded-2xl px-3 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                selected
                  ? `${tone.chip} scale-[1.02]`
                  : "border border-white/10 bg-[#111111] text-slate-500 hover:border-white/20 hover:text-slate-300"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function motionCardHeader({
  activeOption,
  activeTone,
  value,
}: {
  activeOption: (typeof DRIVER_STATUS_OPTIONS)[number] | undefined;
  activeTone: ReturnType<typeof driverPresenceTone>;
  value: DriverPresence;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Статус</div>
        <div className="mt-1 text-2xl font-semibold text-white">{activeOption?.label ?? value}</div>
        <div className="mt-1 text-sm text-slate-400">{activeOption?.hint}</div>
      </div>
      <span className={`mt-1 h-2.5 w-2.5 rounded-full ${activeTone.dot}`} />
    </div>
  );
}
