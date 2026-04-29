import { useCallback, useEffect, useState } from "react";
import { Upload, Trash2, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import { appApi } from "@/lib/appApi";
import { uploadFixedPath } from "@/lib/storage";

export const AdminNewsletter = () => {
  const [path, setPath] = useState<string | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [rowId, setRowId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await appApi.getNewsletter();
      if (!data) {
        setRowId(null);
        setPath(null);
        setUrl(null);
        return;
      }

      setRowId(data.id);
      setPath(data.image_path);
      setUrl(data.image_path ? appApi.getNewsletterPublicUrl(data.image_path) : null);
    } catch (error: unknown) {
      toast.error("Could not load newsletter banner", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
      setRowId(null);
      setPath(null);
      setUrl(null);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useRealtimeRefresh({
    channelName: "admin-newsletter",
    tables: ["newsletter"],
    onChange: load,
  });

  const onUpload = async (file: File) => {
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const imagePath = await uploadFixedPath(file, `newsletter/banner-${crypto.randomUUID()}.${ext}`);
      await appApi.saveNewsletterImage(imagePath, rowId);
      toast.success("Newsletter banner updated");
      void load();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const onClear = async () => {
    if (!rowId) return;
    if (!confirm("Remove the current banner?")) return;
    try {
      await appApi.clearNewsletter(rowId);
      toast.success("Removed");
      void load();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Could not clear newsletter banner");
    }
  };

  return (
    <div>
      <header className="mb-8">
        <h1 className="font-display text-3xl">Newsletter banner</h1>
        <p className="text-muted-foreground mt-1">Upload an image to feature on the home page newsletter section. Leave empty to show "Coming Soon".</p>
      </header>

      <div className="bg-card border border-border rounded-2xl p-6 max-w-2xl shadow-soft">
        <div className="aspect-[4/3] rounded-xl bg-muted overflow-hidden">
          {url ? <img src={url} alt="Newsletter" className="size-full object-cover" /> :
            <div className="size-full grid place-items-center text-muted-foreground"><ImageIcon className="size-10" /></div>}
        </div>
        <div className="mt-4 flex gap-3">
          <label className="cursor-pointer">
            <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])} />
            <Button asChild disabled={uploading}><span><Upload className="size-4" /> {uploading ? "Uploading..." : url ? "Replace" : "Upload"}</span></Button>
          </label>
          {url && <Button variant="ghost" className="text-destructive" onClick={onClear}><Trash2 className="size-4" /> Remove</Button>}
        </div>
        {path && (
          <p className="mt-3 break-all text-xs text-muted-foreground font-mono">
            {path.startsWith("data:") ? "Stored locally in browser demo storage." : path}
          </p>
        )}
      </div>
    </div>
  );
};
