import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Upload, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { uploadToPublicAssets } from "@/lib/storage";
import { toast } from "sonner";
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import { appApi } from "@/lib/appApi";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  intro: string;
  image_url: string | null;
  sort_order: number;
}

const empty = { name: "", role: "", intro: "", image_url: "", sort_order: 0 };

export const AdminTeam = () => {
  const [items, setItems] = useState<TeamMember[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<TeamMember> | null>(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await appApi.getTeam();
      setItems(data ?? []);
    } catch (error: unknown) {
      toast.error("Could not load team members", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useRealtimeRefresh({
    channelName: "admin-team",
    tables: ["team"],
    onChange: load,
  });

  const onSave = async () => {
    if (!editing?.name || !editing?.role || !editing?.intro) {
      toast.error("Name, role and intro are required");
      return;
    }
    const payload = {
      name: editing.name,
      role: editing.role,
      intro: editing.intro,
      image_url: editing.image_url || null,
      sort_order: editing.sort_order ?? 0,
    };
    try {
      await appApi.saveTeam({ ...payload, id: editing.id });
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Could not save team member");
      return;
    }
    toast.success("Saved");
    setOpen(false); setEditing(null); void load();
  };

  const onDelete = async (id: string) => {
    if (!confirm("Delete this member?")) return;
    try {
      await appApi.deleteTeam(id);
      toast.success("Deleted");
      void load();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Could not delete team member");
    }
  };

  const onUpload = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadToPublicAssets(file, "team");
      setEditing((p) => ({ ...(p ?? empty), image_url: url }));
      toast.success("Image uploaded");
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally { setUploading(false); }
  };

  return (
    <div>
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl">Team</h1>
          <p className="text-muted-foreground mt-1">Manage team members shown on the About page.</p>
        </div>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditing(empty)} className="rounded-full"><Plus className="size-4" /> Add member</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>{editing?.id ? "Edit" : "Add"} team member</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Name</Label><Input value={editing?.name ?? ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
                <div><Label>Role</Label><Input value={editing?.role ?? ""} onChange={(e) => setEditing({ ...editing, role: e.target.value })} /></div>
              </div>
              <div><Label>Intro</Label><Textarea rows={3} value={editing?.intro ?? ""} onChange={(e) => setEditing({ ...editing, intro: e.target.value })} /></div>
              <div><Label>Sort order</Label><Input type="number" value={editing?.sort_order ?? 0} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} /></div>
              <div>
                <Label>Photo</Label>
                <div className="mt-2 flex items-center gap-3">
                  <div className="size-16 rounded-lg bg-muted overflow-hidden grid place-items-center">
                    {editing?.image_url
                      ? <img src={editing.image_url} alt="" className="size-full object-cover" />
                      : <User className="size-6 text-muted-foreground" />}
                  </div>
                  <label className="cursor-pointer">
                    <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])} />
                    <Button asChild variant="outline" size="sm" disabled={uploading}>
                      <span><Upload className="size-4" /> {uploading ? "Uploading..." : "Upload"}</span>
                    </Button>
                  </label>
                </div>
              </div>
            </div>
            <DialogFooter><Button onClick={onSave}>Save</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </header>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((m) => (
          <div key={m.id} className="bg-card border border-border rounded-2xl overflow-hidden shadow-soft">
            <div className="aspect-[4/3] bg-muted">
              {m.image_url
                ? <img src={m.image_url} alt={m.name} className="size-full object-cover" />
                : <div className="size-full grid place-items-center text-muted-foreground"><User className="size-10" /></div>}
            </div>
            <div className="p-4">
              <h3 className="font-display text-lg">{m.name}</h3>
              <p className="text-accent text-sm font-semibold">{m.role}</p>
              <p className="text-muted-foreground text-sm mt-2 line-clamp-2">{m.intro}</p>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => { setEditing(m); setOpen(true); }}><Pencil className="size-3.5" /> Edit</Button>
                <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => onDelete(m.id)}><Trash2 className="size-3.5" /></Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
