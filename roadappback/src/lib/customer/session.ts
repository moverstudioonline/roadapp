import type { Session } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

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
  if (error || !data.session) {
    throw new Error(
      error?.message ||
        "Неуспешен вход за клиентска заявка. Опреснете страницата и опитайте отново."
    );
  }

  return data.session;
}

export function customerAuthHeaders(session: Session) {
  return {
    Authorization: `Bearer ${session.access_token}`,
  };
}
