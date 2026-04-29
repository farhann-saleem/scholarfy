import { supabase } from "@/integrations/supabase/client";
import { DEMO_MODE } from "@/lib/adminDemo";
import { fileToDataUrl } from "@/lib/demoStore";

export async function uploadToPublicAssets(file: File, folder: string): Promise<string> {
  if (DEMO_MODE) {
    return fileToDataUrl(file);
  }
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("public-assets").upload(path, file, {
    upsert: true,
    contentType: file.type,
  });
  if (error) throw error;
  const { data } = supabase.storage.from("public-assets").getPublicUrl(path);
  return data.publicUrl;
}

export async function uploadFixedPath(file: File, path: string): Promise<string> {
  if (DEMO_MODE) {
    return fileToDataUrl(file);
  }
  const { error } = await supabase.storage.from("public-assets").upload(path, file, {
    upsert: true,
    contentType: file.type,
  });
  if (error) throw error;
  return path;
}
