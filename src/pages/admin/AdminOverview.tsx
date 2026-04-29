import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  KeyRound,
  LayoutDashboard,
  Mail,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { appApi } from "@/lib/appApi";
import { DEMO_MODE } from "@/lib/adminDemo";
import { demoStore } from "@/lib/demoStore";

interface InboxMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
}

interface SiteNotification {
  id: string;
  title: string;
  message: string;
  date: string;
}

interface OverviewSnapshot {
  teamCount: number;
  therapistCount: number;
  notificationCount: number;
  messageCount: number | null;
  adminCount: number | null;
  pendingAdminCount: number | null;
  recentMessages: InboxMessage[];
  recentNotifications: SiteNotification[];
  messageAccessLocked: boolean;
  accessManagerLocked: boolean;
}

const emptySnapshot: OverviewSnapshot = {
  teamCount: 0,
  therapistCount: 0,
  notificationCount: 0,
  messageCount: null,
  adminCount: null,
  pendingAdminCount: null,
  recentMessages: [],
  recentNotifications: [],
  messageAccessLocked: false,
  accessManagerLocked: false,
};

export const AdminOverview = () => {
  const { user, isAdmin } = useAuth();
  const [snapshot, setSnapshot] = useState<OverviewSnapshot>(emptySnapshot);
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);

    const [teamResult, therapistResult, messageResult, notificationResult, accessResult] = await Promise.allSettled([
      appApi.getTeam(),
      appApi.getTherapists(),
      appApi.getMessages(),
      appApi.getNotifications(),
      appApi.getAdminUsers(),
    ]);

    const teamItems = teamResult.status === "fulfilled" ? teamResult.value : [];
    const therapistItems = therapistResult.status === "fulfilled" ? therapistResult.value : [];
    const notificationItems = notificationResult.status === "fulfilled" ? notificationResult.value : [];
    const messageItems = messageResult.status === "fulfilled" ? messageResult.value : [];
    const accessItems = accessResult.status === "fulfilled" ? accessResult.value : [];

    setSnapshot({
      teamCount: teamItems.length,
      therapistCount: therapistItems.length,
      notificationCount: notificationItems.length,
      messageCount: messageResult.status === "fulfilled" ? messageItems.length : null,
      adminCount: accessResult.status === "fulfilled"
        ? accessItems.filter((item) => item.is_admin).length
        : null,
      pendingAdminCount: accessResult.status === "fulfilled"
        ? accessItems.filter((item) => !item.is_admin).length
        : null,
      recentMessages: messageItems.slice(0, 3),
      recentNotifications: notificationItems.slice(0, 3),
      messageAccessLocked: messageResult.status === "rejected",
      accessManagerLocked: accessResult.status === "rejected",
    });

    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useRealtimeRefresh({
    channelName: "admin-overview",
    tables: ["team", "therapists", "notifications", "messages", "profiles", "user_roles"],
    onChange: load,
  });

  const onResetDemo = async () => {
    setResetting(true);
    try {
      await demoStore.resetDemoData();
      toast.success("Demo data reset", {
        description: "The local browser data has been restored to the seeded Scholarfy demo state.",
      });
      void load();
    } catch (error: unknown) {
      toast.error("Could not reset demo data", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setResetting(false);
    }
  };

  const stats = [
    {
      label: "Team members",
      value: snapshot.teamCount,
      icon: Users,
      to: "/admin/team",
      tone: "text-secondary",
    },
    {
      label: "Therapists",
      value: snapshot.therapistCount,
      icon: Stethoscope,
      to: "/admin/therapists",
      tone: "text-accent",
    },
    {
      label: "Notifications",
      value: snapshot.notificationCount,
      icon: Bell,
      to: "/admin/notifications",
      tone: "text-primary",
    },
    {
      label: "Messages",
      value: snapshot.messageCount ?? "Locked",
      icon: Mail,
      to: "/admin/messages",
      tone: "text-secondary",
    },
  ];

  const quickLinks = [
    {
      title: "Manage team profiles",
      description: "Add or reorder About page members without touching the layout.",
      to: "/admin/team",
      icon: Users,
    },
    {
      title: "Refresh the newsletter banner",
      description: "Swap the homepage visual and keep the public section current.",
      to: "/admin/newsletter",
      icon: Sparkles,
    },
    {
      title: "Approve admin accounts",
      description: "Review pending users and promote them quietly or with a public notice.",
      to: "/admin/access",
      icon: KeyRound,
    },
  ];

  return (
    <div className="space-y-8">
      <header className="relative overflow-hidden rounded-[28px] bg-navy-grad px-6 py-8 text-primary-foreground shadow-elevated md:px-8">
        <div className="absolute inset-0 opacity-50">
          <div className="absolute -left-20 top-0 size-48 rounded-full bg-secondary/20 blur-3xl" />
          <div className="absolute -right-20 bottom-0 size-56 rounded-full bg-accent/20 blur-3xl" />
        </div>
        <div className="relative flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/15 bg-primary-foreground/5 px-3 py-1 text-xs uppercase tracking-[0.24em] text-secondary">
              <LayoutDashboard className="size-3.5" />
              Admin control room
            </div>
            <h1 className="mt-4 font-display text-4xl text-primary-foreground md:text-5xl">
              Monitor the site, test the flows, and manage content from one place.
            </h1>
            <p className="mt-3 max-w-2xl text-primary-foreground/72">
              This dashboard is tuned for teacher demos and local testing. Open any content manager, review the latest messages, or reset the seeded demo data when you want a clean pass.
            </p>
          </div>
          <div className="rounded-[24px] border border-primary-foreground/12 bg-primary-foreground/6 p-5 text-sm text-primary-foreground/78 backdrop-blur-sm">
            <div className="text-xs uppercase tracking-[0.22em] text-secondary">Current session</div>
            <div className="mt-3 text-base text-primary-foreground">
              {user ? user.email ?? user.id : "Guest browsing mode"}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge variant={isAdmin ? "secondary" : "outline"}>{isAdmin ? "Approved admin" : "Browsing only"}</Badge>
              {DEMO_MODE && <Badge variant="outline">Demo mode</Badge>}
            </div>
          </div>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} to={stat.to} className="group">
            <Card className="h-full border-border/80 shadow-soft transition-smooth group-hover:-translate-y-1 group-hover:shadow-elevated">
              <CardContent className="flex items-center justify-between p-6">
                <div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                  <div className="mt-2 font-display text-4xl text-primary">
                    {loading ? "..." : stat.value}
                  </div>
                </div>
                <div className={`grid size-14 place-items-center rounded-2xl bg-muted ${stat.tone}`}>
                  <stat.icon className="size-6" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.25fr_0.95fr]">
        <Card className="border-border/80 shadow-soft">
          <CardHeader>
            <CardTitle className="font-display text-3xl text-primary">Quick actions</CardTitle>
            <CardDescription>
              The core admin tools most likely to be shown during testing or a teacher walkthrough.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3">
            {quickLinks.map((link) => (
              <Link
                key={link.title}
                to={link.to}
                className="group rounded-[24px] border border-border/80 bg-muted/25 p-5 transition-smooth hover:-translate-y-0.5 hover:border-secondary/40 hover:bg-background hover:shadow-soft"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="grid size-12 place-items-center rounded-2xl bg-secondary/12 text-secondary">
                    <link.icon className="size-5" />
                  </div>
                  <ArrowRight className="size-4 text-muted-foreground transition-smooth group-hover:translate-x-1 group-hover:text-primary" />
                </div>
                <h2 className="mt-5 font-display text-2xl text-primary">{link.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{link.description}</p>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border/80 shadow-soft">
          <CardHeader>
            <CardTitle className="font-display text-3xl text-primary">Status panel</CardTitle>
            <CardDescription>
              Visibility into protected areas and local demo controls.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-[24px] border border-border/80 bg-muted/25 p-5">
              <div className="flex items-center gap-3">
                <ShieldCheck className="size-5 text-secondary" />
                <div className="font-medium text-primary">Admin approvals</div>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {snapshot.accessManagerLocked
                  ? "Admin Access is still protected until you sign in with an approved account."
                  : `${snapshot.pendingAdminCount ?? 0} pending account(s), ${snapshot.adminCount ?? 0} approved admin(s).`}
              </p>
            </div>

            <div className="rounded-[24px] border border-border/80 bg-muted/25 p-5">
              <div className="flex items-center gap-3">
                <Mail className="size-5 text-accent" />
                <div className="font-medium text-primary">Inbox access</div>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {snapshot.messageAccessLocked
                  ? "Messages are still backend-protected in this environment."
                  : `${snapshot.messageCount ?? 0} message(s) currently available for review.`}
              </p>
            </div>

            {DEMO_MODE && (
              <div className="rounded-[24px] border border-secondary/20 bg-secondary/10 p-5">
                <div className="text-xs uppercase tracking-[0.22em] text-secondary">Demo workspace</div>
                <p className="mt-3 text-sm leading-relaxed text-foreground">
                  Seeded credentials: <span className="font-mono">admin@scholarfy.demo</span> / <span className="font-mono">demo123</span>.
                  All changes are stored in this browser only.
                </p>
                <Button
                  onClick={() => void onResetDemo()}
                  disabled={resetting}
                  variant="outline"
                  className="mt-4 rounded-full border-secondary/25 bg-background/70"
                >
                  <RefreshCcw className="size-4" />
                  {resetting ? "Resetting..." : "Reset demo data"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <Card className="border-border/80 shadow-soft">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="font-display text-3xl text-primary">Recent messages</CardTitle>
              <CardDescription>Latest contact submissions or the current access state.</CardDescription>
            </div>
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/admin/messages">Open inbox</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {snapshot.messageAccessLocked ? (
              <div className="rounded-[24px] border border-dashed border-border px-5 py-8 text-sm text-muted-foreground">
                Sign in with an approved admin account to inspect the protected inbox.
              </div>
            ) : snapshot.recentMessages.length === 0 ? (
              <div className="rounded-[24px] border border-dashed border-border px-5 py-8 text-sm text-muted-foreground">
                No messages yet.
              </div>
            ) : (
              snapshot.recentMessages.map((message) => (
                <article key={message.id} className="rounded-[24px] border border-border/80 bg-muted/25 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-medium text-primary">{message.name}</h2>
                      <a href={`mailto:${message.email}`} className="text-sm text-muted-foreground hover:text-primary">
                        {message.email}
                      </a>
                    </div>
                    <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      {new Date(message.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-foreground">{message.message}</p>
                </article>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-border/80 shadow-soft">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="font-display text-3xl text-primary">Latest notices</CardTitle>
              <CardDescription>The public announcements currently nearest the top of the site.</CardDescription>
            </div>
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/admin/notifications">Manage notices</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {snapshot.recentNotifications.length === 0 ? (
              <div className="rounded-[24px] border border-dashed border-border px-5 py-8 text-sm text-muted-foreground">
                No public notifications yet.
              </div>
            ) : (
              snapshot.recentNotifications.map((notification) => (
                <article key={notification.id} className="rounded-[24px] border border-border/80 bg-muted/25 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-medium text-primary">{notification.title}</h2>
                    <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      {new Date(notification.date).toLocaleDateString()}
                    </div>
                  </div>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {notification.message}
                  </p>
                </article>
              ))
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
};
