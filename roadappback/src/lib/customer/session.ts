import type { Session } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

type GuestSessionResponse = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
  error?: string;
};

function isAnonymousSignInDisabled(message: string) {
  const normalized = message.toLowerCase();
  return normalized.includes("anonymous") && normalized.includes("disabled");
}

async function createGuestSession(): Promise<Session> {
  const response = await fetch("/api/customer/session", {
    method: "POST",
    credentials: "include",
  });

  const payload = (await response.json().catch(() => null)) as
    | GuestSessionResponse
    | null;

  if (!response.ok || !payload?.access_token || !payload.refresh_token) {
    throw new Error(
      payload?.error ||
        "Неуспешно създаване на клиентска сесия. Опреснете страницата и опитайте отново."
    );
  }

  const supabase = createClient();
  const { data, error } = await supabase.auth.setSession({
    access_token: payload.access_token,
    refresh_token: payload.refresh_token,
  });

  if (error || !data.session) {
    throw new Error(
      error?.message ||
        "Неуспешно запазване на клиентската сесия. Опреснете страницата и опитайте отново."
    );
  }

  return data.session;
}

export async function ensureCustomerSession(): Promise<Session> {
  const supabase = createClient();
  const { data: existing, error: sessionError } = await supabase.auth.getSession();

  if (sessionError) {
    throw new Error(sessionError.message);
  }

  if (existing.session) {
    return existing.session;
  }

  const { data, error } = await supabase.auth.signInAnonymously();
  if (!error && data.session) {
    return data.session;
  }

  if (error && !isAnonymousSignInDisabled(error.message)) {
    throw new Error(error.message);
  }

  return createGuestSession();
}

export function customerAuthHeaders(session: Session) {
  return {
    Authorization: `Bearer ${session.access_token}`,
  };
}
