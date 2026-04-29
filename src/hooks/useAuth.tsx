import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { DEMO_MODE } from "@/lib/adminDemo";
import { demoStore, DEMO_AUTH_EVENT } from "@/lib/demoStore";

interface AuthUser {
  id: string;
  email: string | null;
}

export const useAuth = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshAdminStatus = useCallback(async (userId: string | null | undefined = user?.id) => {
    if (!userId) {
      setIsAdmin(false);
      return false;
    }

    if (DEMO_MODE) {
      const nextIsAdmin = await demoStore.isAdmin(userId);
      setIsAdmin(nextIsAdmin);
      return nextIsAdmin;
    }

    const { data, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();

    const nextIsAdmin = !error && !!data;
    setIsAdmin(nextIsAdmin);
    return nextIsAdmin;
  }, [user?.id]);

  const signOut = useCallback(async () => {
    if (DEMO_MODE) {
      await demoStore.signOut();
      setSession(null);
      setUser(null);
      setIsAdmin(false);
      return;
    }

    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setSession(null);
    setUser(null);
    setIsAdmin(false);
  }, []);

  useEffect(() => {
    if (DEMO_MODE) {
      const syncDemoAuth = async () => {
        const currentUser = demoStore.getSessionUser();
        setSession(null);
        setUser(currentUser ? { id: currentUser.id, email: currentUser.email } : null);
        if (currentUser) {
          await refreshAdminStatus(currentUser.id);
        } else {
          setIsAdmin(false);
        }
        setLoading(false);
      };

      void syncDemoAuth();
      window.addEventListener(DEMO_AUTH_EVENT, syncDemoAuth);
      return () => window.removeEventListener(DEMO_AUTH_EVENT, syncDemoAuth);
    }

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ? { id: nextSession.user.id, email: nextSession.user.email ?? null } : null);
      if (nextSession?.user) {
        setTimeout(async () => {
          await refreshAdminStatus(nextSession.user.id);
          setLoading(false);
        }, 0);
      } else {
        setIsAdmin(false);
        setLoading(false);
      }
    });

    supabase.auth.getSession().then(async ({ data: { session: nextSession } }) => {
      setSession(nextSession);
      setUser(nextSession?.user ? { id: nextSession.user.id, email: nextSession.user.email ?? null } : null);
      if (nextSession?.user) {
        await refreshAdminStatus(nextSession.user.id);
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => sub.subscription.unsubscribe();
  }, [refreshAdminStatus]);

  return { session, user, isAdmin, loading, refreshAdminStatus, signOut };
};
