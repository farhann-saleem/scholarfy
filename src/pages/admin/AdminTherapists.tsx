import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Upload, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { uploadToPublicAssets } from "@/lib/storage";
import { toast } from "sonner";
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import { appApi } from "@/lib/appApi";

interface Therapist { id: string; name: string; bio: string; image_url: string | null; sort_order: number; }

const empty = { name: "", bio: "", image_url: "", sort_order: 0 };

export const AdminTherapists = () => {
  const [items, setItems] = useState<Therapist[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<Therapist> | null>(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await appApi.getTherapists();
      setItems(data ?? []);
    } catch (error: unknown) {
      toast.error("Could not load therapists", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useRealtimeRefresh({
    channelName: "admin-therapists",
    tables: ["therapists"],
    onChange: load,
  });

  const onSave = async () => {
    if (!editing?.name || !editing?.bio) { toast.error("Name and bio required"); return; }
    const payload = { name: editing.name, bio: editing.bio, image_url: editing.image_url || null, sort_order: editing.sort_order ?? 0 };
    try {
      await appApi.saveTherapist({ ...payload, id: editing.id });
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Could not save therapist");
      return;
    }
    toast.success("Saved"); setOpen(false); setEditing(null); void load();
  };

  const onDelete = async (id: string) => {
    if (!confirm("Delete?")) return;
    try {
      await appApi.deleteTherapist(id);
      toast.success("Deleted");
      void load();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Could not delete therapist");
    }
  };

  const onUpload = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadToPublicAssets(file, "therapists");
      setEditing((p) => ({ ...(p ?? empty), image_url: url }));
      toast.success("Uploaded");
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : "Upload failed"); }
    finally { setUploading(false); }
  };

  return (
    <div>
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl">Therapists</h1>
          <p className="text-muted-foreground mt-1">Manage therapist profiles.</p>
        </div>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}>
          <DialogTrigger asChild><Button onClick={() => setEditing(empty)} className="rounded-full"><Plus className="size-4" /> Add</Button></DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle>{editing?.id ? "Edit" : "Add"} therapist</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><Label>Name</Label><Input value={editing?.name ?? ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
              <div><Label>Biography</Label><Textarea rows={10} value={editing?.bio ?? ""} onChange={(e) => setEditing({ ...editing, bio: e.target.value })} /></div>
              <div><Label>Sort order</Label><Input type="number" value={editing?.sort_order ?? 0} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} /></div>
              <div>
                <Label>Photo</Label>
                <div className="mt-2 flex items-center gap-3">
                  <div className="size-16 rounded-lg bg-muted overflow-hidden grid place-items-center">
                    {editing?.image_url ? <img src={editing.image_url} alt="" className="size-full object-cover" /> : <User className="size-6 text-muted-foreground" />}
                  </div>
                  <label className="cursor-pointer">
                    <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])} />
                    <Button asChild variant="outline" size="sm" disabled={uploading}><span><Upload className="size-4" /> {uploading ? "Uploading..." : "Upload"}</span></Button>
                  </label>
                </div>
              </div>
            </div>
            <DialogFooter><Button onClick={onSave}>Save</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </header>

      <div className="space-y-4">
        {items.map((t) => (
          <div key={t.id} className="bg-card border border-border rounded-2xl p-5 flex gap-5 shadow-soft">
            <div className="size-24 rounded-xl bg-muted overflow-hidden shrink-0">
              {t.image_url ? <img src={t.image_url} alt={t.name} className="size-full object-cover" /> : <div className="size-full grid place-items-center text-muted-foreground"><User /></div>}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-display text-xl">{t.name}</h3>
              <p className="text-muted-foreground text-sm mt-1 line-clamp-2">{t.bio}</p>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => { setEditing(t); setOpen(true); }}><Pencil className="size-3.5" /> Edit</Button>
                <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => onDelete(t.id)}><Trash2 className="size-3.5" /></Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
