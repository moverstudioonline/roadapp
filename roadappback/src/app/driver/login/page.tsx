"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function DriverLoginPage() {
  const router = useRouter();
  const supabaseConfigured = isSupabaseConfigured();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!supabaseConfigured) {
        setError("Липсва локална Supabase конфигурация. Проверете roadappback/.env.local.");
        return;
      }

      const supabase = createClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError || !data.user) {
        setError(signInError?.message || "Грешен имейл или парола");
        return;
      }

      router.refresh();
      router.push("/driver");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Възникна грешка при вход");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-4">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur">
          <div className="mb-8 text-center">
            <div className="mb-4 text-5xl">🚗</div>
            <h1 className="text-3xl font-black tracking-tight text-white">Вход за шофьори</h1>
            <p className="mt-2 text-sm text-slate-300">Влезте с вашия имейл и парола</p>
          </div>

          {!supabaseConfigured ? (
            <div className="mb-4 rounded-lg border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
              Липсва Supabase конфигурация. Стартирайте dev сървъра от `roadappback` с попълнен `.env.local`.
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-200">Имейл</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ivan@gmail.com"
                required
                className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white/10 focus:ring-1 focus:ring-blue-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-200">Парола</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white/10 focus:ring-1 focus:ring-blue-400"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm font-semibold text-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3 font-semibold text-white transition hover:from-blue-500 hover:to-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Влизане..." : "Влезни"}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-400">Забравили сте паролата? Свържете се с диспечера.</div>
        </div>
      </div>
    </main>
  );
}
