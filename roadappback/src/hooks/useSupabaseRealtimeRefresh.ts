"use client";

import { useEffect } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type RealtimeTable = {
  table: "orders" | "drivers";
  filter?: string;
};

export function useSupabaseRealtimeRefresh(
  onRefresh: () => void,
  tables: RealtimeTable[],
  enabled = true
) {
  const signature = tables
    .map((entry) => `${entry.table}:${entry.filter ?? ""}`)
    .join("|");

  useEffect(() => {
    if (!enabled || !isSupabaseConfigured() || tables.length === 0) {
      return;
    }

    const supabase = createClient();
    const channel = supabase.channel(`refresh:${signature}`);

    for (const entry of tables) {
      channel.on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: entry.table,
          filter: entry.filter,
        },
        () => {
          onRefresh();
        }
      );
    }

    channel.subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [enabled, onRefresh, signature]);
}
