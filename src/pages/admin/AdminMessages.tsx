import { useCallback, useEffect, useState } from "react";
import { Trash2, Mail, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import { ADMIN_AUTH_DISABLED } from "@/lib/adminDemo";
import { appApi } from "@/lib/appApi";

interface Msg { id: string; name: string; email: string; message: string; created_at: string; }

export const AdminMessages = () => {
  const [items, setItems] = useState<Msg[]>([]);
  const [blocked, setBlocked] = useState(false);
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await appApi.getMessages();
      setBlocked(false);
      setItems(data ?? []);
    } catch (error: unknown) {
      setBlocked(true);
      if (!ADMIN_AUTH_DISABLED) {
        toast.error("Could not load messages", {
          description: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useRealtimeRefresh({
    channelName: "admin-messages",
    tables: ["messages"],
    onChange: load,
  });

  const onDelete = async (id: string) => {
    if (!confirm("Delete?")) return;
    try {
      await appApi.deleteMessage(id);
      toast.success("Deleted");
      void load();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Could not delete message");
    }
  };

  const normalizedQuery = query.trim().toLowerCase();
  const filteredItems = items.filter((item) => {
    if (!normalizedQuery) return true;
    return [item.name, item.email, item.message].join(" ").toLowerCase().includes(normalizedQuery);
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-3xl">Messages</h1>
          <p className="text-muted-foreground mt-1">Submissions from the contact form.</p>
        </div>
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search messages"
            className="h-11 rounded-full pl-9"
          />
        </div>
      </header>

      {blocked ? (
        <div className="bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground">
          <Mail className="size-10 mx-auto mb-3 opacity-50" />
          Message inbox is still protected by Supabase admin policies.
        </div>
      ) : items.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-12 text-center text-muted-foreground">
          <Mail className="size-10 mx-auto mb-3 opacity-50" />
          No messages yet.
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-12 text-center text-muted-foreground">
          <Search className="size-10 mx-auto mb-3 opacity-50" />
          No messages matched your search.
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-2xl border border-border bg-card/70 px-4 py-3 text-sm text-muted-foreground">
            Showing {filteredItems.length} of {items.length} message(s).
          </div>
          {filteredItems.map((m) => (
            <div key={m.id} className="bg-card border border-border rounded-xl p-5 shadow-soft">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-medium">{m.name} · <a href={`mailto:${m.email}`} className="text-primary hover:underline">{m.email}</a></h3>
                  <p className="text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString()}</p>
                </div>
                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => onDelete(m.id)}><Trash2 className="size-3.5" /></Button>
              </div>
              <p className="mt-3 text-foreground whitespace-pre-wrap">{m.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
