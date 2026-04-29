import { supabase } from "@/integrations/supabase/client";
import { DEMO_MODE } from "@/lib/adminDemo";
import { demoStore } from "@/lib/demoStore";

export const appApi = {
  getTeam: async () => {
    if (DEMO_MODE) return demoStore.getTeam();
    const { data, error } = await supabase.from("team").select("*").order("sort_order");
    if (error) throw error;
    return data ?? [];
  },
  saveTeam: async (payload: { id?: string; name: string; role: string; intro: string; image_url?: string | null; sort_order?: number }) => {
    if (DEMO_MODE) return demoStore.saveTeam(payload);
    const { error } = payload.id
      ? await supabase.from("team").update(payload).eq("id", payload.id)
      : await supabase.from("team").insert(payload);
    if (error) throw error;
  },
  deleteTeam: async (id: string) => {
    if (DEMO_MODE) return demoStore.deleteTeam(id);
    const { error } = await supabase.from("team").delete().eq("id", id);
    if (error) throw error;
  },
  getTherapists: async () => {
    if (DEMO_MODE) return demoStore.getTherapists();
    const { data, error } = await supabase.from("therapists").select("*").order("sort_order");
    if (error) throw error;
    return data ?? [];
  },
  saveTherapist: async (payload: { id?: string; name: string; bio: string; image_url?: string | null; sort_order?: number }) => {
    if (DEMO_MODE) return demoStore.saveTherapist(payload);
    const { error } = payload.id
      ? await supabase.from("therapists").update(payload).eq("id", payload.id)
      : await supabase.from("therapists").insert(payload);
    if (error) throw error;
  },
  deleteTherapist: async (id: string) => {
    if (DEMO_MODE) return demoStore.deleteTherapist(id);
    const { error } = await supabase.from("therapists").delete().eq("id", id);
    if (error) throw error;
  },
  getNewsletter: async () => {
    if (DEMO_MODE) return demoStore.getNewsletter();
    const { data, error } = await supabase.from("newsletter").select("*").limit(1).maybeSingle();
    if (error) throw error;
    return data;
  },
  saveNewsletterImage: async (imagePath: string, rowId?: string | null) => {
    if (DEMO_MODE) return demoStore.saveNewsletterImage(imagePath);
    const { error } = rowId
      ? await supabase.from("newsletter").update({ image_path: imagePath }).eq("id", rowId)
      : await supabase.from("newsletter").insert({ image_path: imagePath });
    if (error) throw error;
  },
  clearNewsletter: async (rowId?: string | null) => {
    if (DEMO_MODE) return demoStore.clearNewsletter();
    if (!rowId) return;
    const { error } = await supabase.from("newsletter").update({ image_path: null }).eq("id", rowId);
    if (error) throw error;
  },
  getNewsletterPublicUrl: (imagePath: string) => {
    if (DEMO_MODE) return imagePath;
    const { data } = supabase.storage.from("public-assets").getPublicUrl(imagePath);
    return data.publicUrl;
  },
  getNotifications: async () => {
    if (DEMO_MODE) return demoStore.getNotifications();
    const { data, error } = await supabase.from("notifications").select("*").order("date", { ascending: false });
    if (error) throw error;
    return data ?? [];
  },
  saveNotification: async (payload: { id?: string; title: string; message: string; date: string }) => {
    if (DEMO_MODE) return demoStore.saveNotification(payload);
    const { error } = payload.id
      ? await supabase.from("notifications").update(payload).eq("id", payload.id)
      : await supabase.from("notifications").insert(payload);
    if (error) throw error;
  },
  createNotification: async (title: string, message: string) => {
    if (DEMO_MODE) return demoStore.createNotification(title, message);
    const { error } = await supabase.from("notifications").insert({
      title,
      message,
      date: new Date().toISOString(),
    });
    if (error) throw error;
  },
  deleteNotification: async (id: string) => {
    if (DEMO_MODE) return demoStore.deleteNotification(id);
    const { error } = await supabase.from("notifications").delete().eq("id", id);
    if (error) throw error;
  },
  getMessages: async () => {
    if (DEMO_MODE) return demoStore.getMessages();
    const { data, error } = await supabase.from("messages").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  },
  createMessage: async (payload: { name: string; email: string; message: string }) => {
    if (DEMO_MODE) return demoStore.createMessage(payload);
    const { error } = await supabase.from("messages").insert(payload);
    if (error) throw error;
  },
  deleteMessage: async (id: string) => {
    if (DEMO_MODE) return demoStore.deleteMessage(id);
    const { error } = await supabase.from("messages").delete().eq("id", id);
    if (error) throw error;
  },
  getAdminUsers: async () => {
    if (DEMO_MODE) return demoStore.getAdminUsers();
    const { data, error } = await supabase.rpc("list_admin_access_users");
    if (error) throw error;
    return data ?? [];
  },
  setAdminAccess: async (targetUserId: string, grantAdmin: boolean) => {
    if (DEMO_MODE) return demoStore.setAdminAccess(targetUserId, grantAdmin);
    const { error } = await supabase.rpc("set_admin_access", {
      _grant_admin: grantAdmin,
      _target_user_id: targetUserId,
    });
    if (error) throw error;
  },
  bootstrapFirstAdmin: async (userId: string) => {
    if (DEMO_MODE) return demoStore.bootstrapFirstAdmin(userId);
    const { data, error } = await supabase.rpc("bootstrap_first_admin");
    if (error) throw error;
    return data;
  },
};
