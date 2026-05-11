"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function DriverSecurityPanel() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);
    setError(null);

    if (password.length < 8) {
      setError("Паролата трябва да е поне 8 символа.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Паролите не съвпадат.");
      return;
    }

    setLoading(true);

    const supabase = createClient();
    const { error: updateError } = await supabase.auth.updateUser({ password });

    if (updateError) {
      setError(updateError.message);
      setLoading(false);
      return;
    }

    setPassword("");
    setConfirmPassword("");
    setMessage("Паролата е сменена успешно.");
    setLoading(false);
  };

  return (
    <section className="rounded-3xl border border-white/10 bg-[#111111] p-5">
      <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Сигурност</div>
      <h2 className="mt-1 text-lg font-semibold text-white">Смяна на парола</h2>
      <p className="mt-2 text-sm text-slate-400">
        Промени паролата си само когато е необходимо.
      </p>

      <button
        type="button"
        onClick={() => {
          setShowForm((current) => !current);
          setError(null);
          setMessage(null);
        }}
        className="mt-4 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm font-semibold text-white transition hover:border-[#06d001]/30"
      >
        {showForm ? "Скрий формата" : "Смени паролата"}
      </button>

      {showForm ? (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <label className="block text-sm text-slate-300">
            Нова парола
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-[#06d001]/40"
              autoComplete="new-password"
            />
          </label>
          <label className="block text-sm text-slate-300">
            Потвърди паролата
            <input
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-[#06d001]/40"
              autoComplete="new-password"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-[#06d001] px-4 py-3 text-sm font-semibold text-[#0a0a0a] transition hover:bg-[#08f001] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Запазване..." : "Запази новата парола"}
          </button>
        </form>
      ) : null}

      {message ? <div className="mt-3 text-sm text-[#7dff6a]">{message}</div> : null}
      {error ? <div className="mt-3 text-sm text-red-300">{error}</div> : null}
    </section>
  );
}
