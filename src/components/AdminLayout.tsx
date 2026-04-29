import { useCallback } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Bell,
  GraduationCap,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Mail,
  Stethoscope,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ADMIN_AUTH_DISABLED, DEMO_MODE } from "@/lib/adminDemo";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const navItems = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/team", label: "Team", icon: Users },
  { to: "/admin/therapists", label: "Therapists", icon: Stethoscope },
  { to: "/admin/newsletter", label: "Newsletter", icon: ImageIcon },
  { to: "/admin/notifications", label: "Notifications", icon: Bell },
  { to: "/admin/messages", label: "Messages", icon: Mail },
  { to: "/admin/access", label: "Admin Access", icon: KeyRound },
];

export const AdminLayout = () => {
  const { user, isAdmin, loading, signOut } = useAuth();
  const navigate = useNavigate();

  const onSignOut = useCallback(async () => {
    try {
      await signOut();
      toast.success("Signed out");
      navigate("/admin", { replace: true });
    } catch (error: unknown) {
      toast.error("Could not sign out", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }, [navigate, signOut]);

  return (
    <div className="min-h-screen grid lg:grid-cols-[260px_1fr] bg-muted/30">
      <aside className="bg-primary text-primary-foreground lg:min-h-screen flex lg:flex-col lg:sticky lg:top-0">
        <div className="container-x lg:px-6 py-5 lg:py-7 flex lg:flex-col gap-2 lg:gap-0 items-center lg:items-stretch flex-1">
          <Link to="/" className="flex items-center gap-2 lg:mb-10">
            <span className="grid place-items-center size-9 rounded-lg bg-secondary text-primary"><GraduationCap className="size-5" /></span>
            <span className="font-display text-xl text-primary-foreground hidden sm:inline">Scholarfy</span>
          </Link>
          <nav className="flex lg:flex-col gap-1 ml-auto lg:ml-0 lg:flex-1 overflow-x-auto">
            {navItems.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 px-3 lg:px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-smooth",
                    isActive
                      ? "bg-secondary text-primary shadow-glow"
                      : "text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground",
                  )
                }
              >
                <n.icon className="size-4" />
                <span className="hidden lg:inline">{n.label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="hidden lg:block mt-6 rounded-2xl border border-primary-foreground/12 bg-primary-foreground/6 p-4 text-sm text-primary-foreground/78">
            <div className="text-xs uppercase tracking-[0.2em] text-secondary">Session</div>
            <div className="mt-2 text-primary-foreground">{user ? user.email ?? user.id : "Guest browsing mode"}</div>
            <div className="mt-2 text-xs">
              {user ? (isAdmin ? "Approved admin account" : "Signed in without admin approval") : "Open /auth for protected actions"}
            </div>
            {DEMO_MODE && (
              <div className="mt-3 text-xs text-secondary">
                Demo credentials: admin@scholarfy.demo / demo123
              </div>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2 lg:flex-col">
            {user ? (
              <Button
                variant="outline"
                onClick={() => void onSignOut()}
                className="border-primary-foreground/15 bg-primary-foreground/6 text-primary-foreground hover:bg-primary-foreground/12 hover:text-primary-foreground lg:justify-start"
              >
                <LogOut className="size-4" />
                Sign out
              </Button>
            ) : (
              <Button
                asChild
                variant="outline"
                className="border-primary-foreground/15 bg-primary-foreground/6 text-primary-foreground hover:bg-primary-foreground/12 hover:text-primary-foreground lg:justify-start"
              >
                <Link to="/auth">Open auth</Link>
              </Button>
            )}
          </div>
          <Link
            to="/"
            className="flex items-center gap-3 px-3 lg:px-4 py-2.5 rounded-lg text-sm text-primary-foreground/70 hover:bg-primary-foreground/10 mt-4"
          >
            <GraduationCap className="size-4" />
            <span className="hidden sm:inline">Back to site</span>
          </Link>
        </div>
      </aside>
      <main className="p-6 md:p-10">
        {ADMIN_AUTH_DISABLED && (
          <div className="mb-6 rounded-2xl border border-accent/20 bg-accent/10 px-5 py-4 text-sm text-foreground">
            Admin browsing is open for local testing, so you can open the panel directly.
            {" "}
            {loading ? (
              <span>Checking session…</span>
            ) : user ? (
              <span>
                Signed in as <span className="font-medium">{user.email ?? user.id}</span>
                {isAdmin ? " with admin rights." : ", but this account is not an approved admin yet."}
              </span>
            ) : (
              <span>
                Protected actions still need a real account.
                {" "}
                <Link to="/auth" className="font-medium underline underline-offset-4">
                  Open auth
                </Link>
                {" "}
                to sign in or create one.
                {DEMO_MODE && (
                  <>
                    {" "}
                    Use <span className="font-mono text-foreground">admin@scholarfy.demo</span> / <span className="font-mono text-foreground">demo123</span> for the seeded local admin.
                  </>
                )}
              </span>
            )}
          </div>
        )}
        <Outlet />
      </main>
    </div>
  );
};
