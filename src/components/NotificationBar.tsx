import { useCallback, useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import { appApi } from "@/lib/appApi";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  date: string;
}

export const NotificationBar = () => {
  const [items, setItems] = useState<NotificationItem[]>([]);

  const loadNotifications = useCallback(async () => {
    try {
      const data = await appApi.getNotifications();
      setItems((data ?? []).slice(0, 3));
    } catch {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  useRealtimeRefresh({
    channelName: "site-notifications",
    tables: ["notifications"],
    onChange: loadNotifications,
  });

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="bg-primary text-primary-foreground border-b border-primary-foreground/10">
      <div className="container-x py-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-secondary">
          <Bell className="size-3.5" />
          Live updates
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-primary-foreground/10 bg-primary-foreground/5 px-4 py-3"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-lg text-primary-foreground">{item.title}</h2>
                <span className="shrink-0 text-xs text-primary-foreground/60">
                  {new Date(item.date).toLocaleDateString()}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-primary-foreground/75">{item.message}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
