import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import { appApi } from "@/lib/appApi";

interface Note { id: string; title: string; message: string; date: string; }
const empty = { title: "", message: "", date: new Date().toISOString().slice(0, 16) };

export const AdminNotifications = () => {
  const [items, setItems] = useState<Note[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<Note> | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await appApi.getNotifications();
      setItems(data ?? []);
    } catch (error: unknown) {
      toast.error("Could not load notifications", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useRealtimeRefresh({
    channelName: "admin-notifications",
    tables: ["notifications"],
    onChange: load,
  });

  const onSave = async () => {
    if (!editing?.title || !editing?.message) { toast.error("Title and message required"); return; }
    const payload = { title: editing.title, message: editing.message, date: new Date(editing.date ?? Date.now()).toISOString() };
    try {
      await appApi.saveNotification({ ...payload, id: editing.id });
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Could not save notification");
      return;
    }
    toast.success("Saved"); setOpen(false); setEditing(null); void load();
  };

  const onDelete = async (id: string) => {
    if (!confirm("Delete?")) return;
    try {
      await appApi.deleteNotification(id);
      toast.success("Deleted");
      void load();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Could not delete notification");
    }
  };

  return (
    <div>
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl">Notifications</h1>
          <p className="text-muted-foreground mt-1">Announcements stored in the database.</p>
        </div>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}>
          <DialogTrigger asChild><Button onClick={() => setEditing(empty)} className="rounded-full"><Plus className="size-4" /> Add</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editing?.id ? "Edit" : "Add"} notification</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><Label>Title</Label><Input value={editing?.title ?? ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></div>
              <div><Label>Message</Label><Textarea rows={4} value={editing?.message ?? ""} onChange={(e) => setEditing({ ...editing, message: e.target.value })} /></div>
              <div><Label>Date</Label><Input type="datetime-local" value={editing?.date ? String(editing.date).slice(0,16) : ""} onChange={(e) => setEditing({ ...editing, date: e.target.value })} /></div>
            </div>
            <DialogFooter><Button onClick={onSave}>Save</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </header>

      <div className="space-y-3">
        {items.map((n) => (
          <div key={n.id} className="bg-card border border-border rounded-xl p-5 flex items-start justify-between gap-4 shadow-soft">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h3 className="font-display text-lg">{n.title}</h3>
                <span className="text-xs text-muted-foreground">{new Date(n.date).toLocaleDateString()}</span>
              </div>
              <p className="text-muted-foreground text-sm mt-1">{n.message}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button size="sm" variant="outline" onClick={() => { setEditing({ ...n, date: n.date.slice(0,16) }); setOpen(true); }}><Pencil className="size-3.5" /></Button>
              <Button size="sm" variant="ghost" className="text-destructive" onClick={() => onDelete(n.id)}><Trash2 className="size-3.5" /></Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
