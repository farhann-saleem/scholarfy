import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { DEMO_MODE } from "@/lib/adminDemo";
import { DEMO_DATA_EVENT } from "@/lib/demoStore";

type PublicTable = keyof Database["public"]["Tables"];

interface UseRealtimeRefreshOptions {
  channelName: string;
  tables: PublicTable[];
  onChange: () => void | Promise<void>;
  enabled?: boolean;
}

export const useRealtimeRefresh = ({
  channelName,
  tables,
  onChange,
  enabled = true,
}: UseRealtimeRefreshOptions) => {
  const onChangeRef = useRef(onChange);
  const tablesKey = tables.join(",");

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!enabled || !tablesKey) return;

    if (DEMO_MODE) {
      const tablesSet = new Set(tablesKey.split(","));
      const handler = (event: Event) => {
        const table = (event as CustomEvent<{ table?: string }>).detail?.table;
        if (!table || tablesSet.has(table)) {
          void onChangeRef.current();
        }
      };

      window.addEventListener(DEMO_DATA_EVENT, handler);
      return () => window.removeEventListener(DEMO_DATA_EVENT, handler);
    }

    const channel = supabase.channel(channelName);

    for (const table of tablesKey.split(",") as PublicTable[]) {
      channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table },
        () => {
          void onChangeRef.current();
        },
      );
    }

    channel.subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [channelName, enabled, tablesKey]);
};
