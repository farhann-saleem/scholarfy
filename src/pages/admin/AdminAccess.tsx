import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  ChevronRight,
  KeyRound,
  Mail,
  Search,
  Shield,
  ShieldAlert,
  ShieldOff,
  UserRound,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import { ADMIN_AUTH_DISABLED, DEMO_MODE } from "@/lib/adminDemo";
import { appApi } from "@/lib/appApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

interface AdminAccessUser {
  user_id: string;
  display_name: string | null;
  email: string | null;
  created_at: string;
  is_admin: boolean;
}

const getDisplayName = (item: AdminAccessUser) => {
  if (item.display_name?.trim()) return item.display_name;
  if (item.email?.trim()) return item.email.split("@")[0];
  return "Unnamed user";
};

export const AdminAccess = () => {
  const { user, isAdmin, loading: authLoading, refreshAdminStatus } = useAuth();
  const [items, setItems] = useState<AdminAccessUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [savingUserId, setSavingUserId] = useState<string | null>(null);
  const [claimingFirstAdmin, setClaimingFirstAdmin] = useState(false);
  const [selectedUser, setSelectedUser] = useState<AdminAccessUser | null>(null);
  const [grantDialogOpen, setGrantDialogOpen] = useState(false);
  const [publishNotice, setPublishNotice] = useState(false);
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeMessage, setNoticeMessage] = useState("");
  const [query, setQuery] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    if (!user || !isAdmin) return;

    setLoadingUsers(true);
    setLoadError(null);

    try {
      const data = await appApi.getAdminUsers();
      setItems(data ?? []);
    } catch (error: unknown) {
      setLoadError(error instanceof Error ? error.message : "Could not load admin access users");
      setItems([]);
    } finally {
      setLoadingUsers(false);
    }
  }, [isAdmin, user]);

  useEffect(() => {
    if (!authLoading && user && isAdmin) {
      void loadUsers();
    }
  }, [authLoading, isAdmin, loadUsers, user]);

  useRealtimeRefresh({
    channelName: "admin-access",
    tables: ["profiles", "user_roles"],
    onChange: loadUsers,
    enabled: !!user && isAdmin,
  });

  const onSetAdminAccess = async (targetUserId: string, grantAdmin: boolean) => {
    setSavingUserId(targetUserId);

    try {
      await appApi.setAdminAccess(targetUserId, grantAdmin);
    } catch (error: unknown) {
      toast.error(grantAdmin ? "Could not grant admin access" : "Could not revoke admin access", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
      setSavingUserId(null);
      return;
    }

    if (user?.id === targetUserId) {
      await refreshAdminStatus(user.id);
    }

    toast.success(grantAdmin ? "Admin access granted" : "Admin access removed");
    await loadUsers();
    setSavingUserId(null);
  };

  const openGrantDialog = (target: AdminAccessUser) => {
    setSelectedUser(target);
    setPublishNotice(false);
    setNoticeTitle("Admin access updated");
    setNoticeMessage(`${getDisplayName(target)} has been approved to help manage Scholarfy.`);
    setGrantDialogOpen(true);
  };

  const onGrantAdmin = async () => {
    if (!selectedUser) return;

    if (publishNotice && (!noticeTitle.trim() || !noticeMessage.trim())) {
      toast.error("Notification title and message are required");
      return;
    }

    setSavingUserId(selectedUser.user_id);

    try {
      await appApi.setAdminAccess(selectedUser.user_id, true);
    } catch (error: unknown) {
      toast.error("Could not grant admin access", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
      setSavingUserId(null);
      return;
    }

    let noticeFailedMessage: string | null = null;
    if (publishNotice) {
      try {
        await appApi.createNotification(noticeTitle.trim(), noticeMessage.trim());
      } catch (error: unknown) {
        noticeFailedMessage = error instanceof Error ? error.message : "Unknown error";
      }
    }

    if (user?.id === selectedUser.user_id) {
      await refreshAdminStatus(user.id);
    }

    await loadUsers();
    setGrantDialogOpen(false);
    setSelectedUser(null);
    setSavingUserId(null);

    if (noticeFailedMessage) {
      toast.success("Admin access granted", {
        description: `Notification was not published: ${noticeFailedMessage}`,
      });
      return;
    }

    toast.success(
      publishNotice ? "Admin access granted and notification published" : "Admin access granted",
    );
  };

  const onClaimFirstAdmin = async () => {
    if (!user) return;

    setClaimingFirstAdmin(true);
    let data = false;

    try {
      data = await appApi.bootstrapFirstAdmin(user.id);
    } catch (error: unknown) {
      toast.error("Could not claim first admin access", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
      setClaimingFirstAdmin(false);
      return;
    }

    if (!data) {
      toast.error("An admin already exists", {
        description: "Ask an existing admin to approve this account from the Admin Access page.",
      });
      setClaimingFirstAdmin(false);
      return;
    }

    const nowAdmin = await refreshAdminStatus(user.id);
    if (nowAdmin) {
      toast.success("First admin access granted");
      await loadUsers();
    }
    setClaimingFirstAdmin(false);
  };

  const normalizedQuery = query.trim().toLowerCase();
  const filteredItems = items.filter((item) => {
    if (!normalizedQuery) return true;

    const haystack = [
      getDisplayName(item),
      item.email ?? "",
      item.user_id,
    ].join(" ").toLowerCase();

    return haystack.includes(normalizedQuery);
  });

  const adminCount = items.filter((item) => item.is_admin).length;
  const pendingCount = items.length - adminCount;
  const pendingItems = filteredItems.filter((item) => !item.is_admin);
  const adminItems = filteredItems.filter((item) => item.is_admin);

  const renderUserCard = (item: AdminAccessUser) => {
    const isSelf = item.user_id === user?.id;
    const disableRevoke = item.is_admin && adminCount === 1;
    const actionBusy = savingUserId === item.user_id;

    return (
      <article
        key={item.user_id}
        className="grid gap-5 rounded-[24px] border border-border/80 bg-background/80 p-5 shadow-soft transition-smooth hover:-translate-y-0.5 hover:shadow-elevated md:grid-cols-[1fr_auto]"
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display text-2xl text-primary">{getDisplayName(item)}</h2>
            <Badge variant={item.is_admin ? "secondary" : "outline"}>
              {item.is_admin ? "Admin" : "Pending"}
            </Badge>
            {isSelf && <Badge variant="default">You</Badge>}
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <Mail className="size-4" />
              {item.email ?? "No email available"}
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="size-4" />
              Joined {new Date(item.created_at).toLocaleDateString()}
            </span>
          </div>

          <div className="rounded-2xl bg-muted/45 px-4 py-3 text-xs text-muted-foreground">
            <div className="uppercase tracking-[0.22em]">User ID</div>
            <div className="mt-1 break-all font-mono text-foreground">{item.user_id}</div>
          </div>
        </div>

        <div className="flex items-center gap-3 md:flex-col md:justify-center">
          {item.is_admin ? (
            <Button
              variant="outline"
              className="rounded-full"
              disabled={actionBusy || disableRevoke}
              onClick={() => void onSetAdminAccess(item.user_id, false)}
            >
              {actionBusy ? "Updating..." : disableRevoke ? "Last admin" : "Revoke admin"}
            </Button>
          ) : (
            <Button
              className="rounded-full"
              disabled={actionBusy}
              onClick={() => openGrantDialog(item)}
            >
              {actionBusy ? "Updating..." : "Review approval"}
            </Button>
          )}
        </div>
      </article>
    );
  };

  if (authLoading) {
    return <div className="min-h-[40vh] grid place-items-center text-muted-foreground">Checking account status…</div>;
  }

  if (!user) {
    return (
      <div className="space-y-6">
        <header>
          <h1 className="font-display text-4xl">Admin Access</h1>
          <p className="mt-2 text-muted-foreground">
            Manage who can use protected admin features such as the message inbox and role approvals.
          </p>
        </header>

        <Card className="border-dashed border-border shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-3xl">
              <ShieldAlert className="size-7 text-accent" />
              Sign in to manage access
            </CardTitle>
            <CardDescription>
              The admin panel is open for local browsing, but this page only works for authenticated admins.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <p className="text-muted-foreground leading-relaxed">
              Open <span className="font-mono text-foreground">/auth</span> and sign in with an admin account. New accounts can sign up there too, then an existing admin can approve them from this screen.
            </p>
            {DEMO_MODE && (
              <div className="rounded-2xl border border-secondary/20 bg-secondary/10 px-4 py-3 text-sm text-foreground">
                Demo credentials: <span className="font-mono">admin@scholarfy.demo</span> / <span className="font-mono">demo123</span>
              </div>
            )}
            <div className="flex flex-wrap gap-3">
              <Button asChild className="rounded-full">
                <Link to="/auth">Open auth</Link>
              </Button>
              {ADMIN_AUTH_DISABLED && (
                <div className="rounded-full border border-accent/25 bg-accent/10 px-4 py-2 text-sm text-foreground">
                  Demo mode is still enabled for the rest of the panel.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <header>
          <h1 className="font-display text-4xl">Admin Access</h1>
          <p className="mt-2 text-muted-foreground">
            This screen is reserved for existing admins who approve and revoke admin privileges.
          </p>
        </header>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-3xl">
              <ShieldOff className="size-7 text-destructive" />
              Signed in, but not approved yet
            </CardTitle>
            <CardDescription>
              Share this account with an existing admin so they can promote it from this page.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl bg-muted/50 px-4 py-3 text-sm">
              <div className="text-muted-foreground">Current user ID</div>
              <div className="mt-1 break-all font-mono text-foreground">{user.id}</div>
            </div>
            <div className="rounded-2xl bg-muted/50 px-4 py-3 text-sm">
              <div className="text-muted-foreground">Signed in as</div>
              <div className="mt-1 text-foreground">{user.email ?? "No email available"}</div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => void onClaimFirstAdmin()} disabled={claimingFirstAdmin} className="rounded-full">
                {claimingFirstAdmin ? "Claiming access..." : "Claim first admin access"}
              </Button>
              <div className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground">
                Only works if no admin exists yet.
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="relative overflow-hidden rounded-[28px] bg-navy-grad px-6 py-8 text-primary-foreground shadow-elevated md:px-8">
        <div className="absolute inset-0 opacity-50">
          <div className="absolute -right-16 top-0 size-40 rounded-full bg-secondary/20 blur-3xl" />
          <div className="absolute -left-16 bottom-0 size-40 rounded-full bg-accent/20 blur-3xl" />
        </div>
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/15 bg-primary-foreground/5 px-3 py-1 text-xs uppercase tracking-[0.24em] text-secondary">
              <Shield className="size-3.5" />
              Access control
            </div>
            <h1 className="mt-4 font-display text-4xl md:text-5xl text-primary-foreground">
              Manage who can run the protected admin tools.
            </h1>
            <p className="mt-3 max-w-xl text-primary-foreground/72">
              Promote trusted users, revoke access when needed, and keep the message inbox and role controls restricted to approved admins.
            </p>
          </div>
          <div className="rounded-3xl border border-primary-foreground/12 bg-primary-foreground/6 px-5 py-4 text-sm text-primary-foreground/78 backdrop-blur-sm">
            Signed in as <span className="font-medium text-primary-foreground">{user.email ?? user.id}</span>
          </div>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          { label: "Approved admins", value: adminCount, icon: Shield, tone: "text-secondary" },
          { label: "Awaiting approval", value: pendingCount, icon: UserRound, tone: "text-accent" },
          { label: "Total accounts", value: items.length, icon: KeyRound, tone: "text-primary" },
        ].map((stat) => (
          <Card key={stat.label} className="border-border/80 shadow-soft">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
                <div className="mt-2 font-display text-4xl text-primary">{stat.value}</div>
              </div>
              <div className={`grid size-14 place-items-center rounded-2xl bg-muted ${stat.tone}`}>
                <stat.icon className="size-6" />
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <Card className="border-border/80 shadow-soft">
        <CardHeader className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <CardTitle className="font-display text-3xl">Approval Queue</CardTitle>
            <CardDescription>
              Search by name, email, or user ID. Approval can optionally publish a public site notification, or you can grant access quietly and stay on this page.
            </CardDescription>
          </div>
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search users"
              className="h-11 rounded-full pl-9"
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {loadingUsers ? (
            <div className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-muted-foreground">
              Loading user accounts…
            </div>
          ) : loadError ? (
            <div className="rounded-2xl border border-destructive/20 bg-destructive/5 px-6 py-8 text-sm text-destructive">
              {loadError}
            </div>
          ) : (
            <Tabs defaultValue="pending" className="space-y-5">
              <TabsList className="h-auto rounded-2xl bg-muted/70 p-1">
                <TabsTrigger value="pending" className="rounded-xl px-4 py-2.5">
                  Pending
                  <span className="ml-2 text-xs text-muted-foreground">({pendingCount})</span>
                </TabsTrigger>
                <TabsTrigger value="admins" className="rounded-xl px-4 py-2.5">
                  Current admins
                  <span className="ml-2 text-xs text-muted-foreground">({adminCount})</span>
                </TabsTrigger>
                <TabsTrigger value="all" className="rounded-xl px-4 py-2.5">
                  All accounts
                  <span className="ml-2 text-xs text-muted-foreground">({items.length})</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="pending" className="space-y-4">
                <div className="rounded-2xl bg-accent/10 px-4 py-3 text-sm text-foreground">
                  Pending users can be approved quietly or approved with a public site notification.
                </div>
                {pendingItems.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-muted-foreground">
                    No pending accounts matched your search.
                  </div>
                ) : (
                  pendingItems.map(renderUserCard)
                )}
              </TabsContent>

              <TabsContent value="admins" className="space-y-4">
                {adminItems.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-muted-foreground">
                    No approved admins matched your search.
                  </div>
                ) : (
                  adminItems.map(renderUserCard)
                )}
              </TabsContent>

              <TabsContent value="all" className="space-y-4">
                {filteredItems.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-muted-foreground">
                    No users matched your search.
                  </div>
                ) : (
                  filteredItems.map(renderUserCard)
                )}
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={grantDialogOpen}
        onOpenChange={(open) => {
          setGrantDialogOpen(open);
          if (!open) {
            setSelectedUser(null);
            setPublishNotice(false);
          }
        }}
      >
        <DialogContent className="max-w-2xl rounded-[28px] border-border/80">
          <DialogHeader>
            <DialogTitle className="font-display text-3xl text-primary">
              Review admin approval
            </DialogTitle>
            <DialogDescription>
              Approve the account below. You can optionally publish a public site notification, or keep the change private and remain on this page.
            </DialogDescription>
          </DialogHeader>

          {selectedUser && (
            <div className="space-y-5">
              <div className="rounded-[24px] border border-border/80 bg-muted/30 p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-display text-2xl text-primary">{getDisplayName(selectedUser)}</h2>
                  <Badge variant="outline">Pending</Badge>
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-2">
                    <Mail className="size-4" />
                    {selectedUser.email ?? "No email available"}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <ChevronRight className="size-4" />
                    Joined {new Date(selectedUser.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="rounded-[24px] border border-border/80 p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="publish-admin-notice"
                    checked={publishNotice}
                    onCheckedChange={(checked) => setPublishNotice(checked === true)}
                    className="mt-1"
                  />
                  <div className="space-y-1">
                    <Label htmlFor="publish-admin-notice" className="text-base text-foreground">
                      Publish a public site notification
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      This uses the existing Scholarfy notifications feed. Leave it off if you only want to approve access quietly.
                    </p>
                  </div>
                </div>

                {publishNotice && (
                  <div className="space-y-4 rounded-2xl bg-muted/35 p-4">
                    <div>
                      <Label htmlFor="notice-title">Notification title</Label>
                      <Input
                        id="notice-title"
                        value={noticeTitle}
                        onChange={(event) => setNoticeTitle(event.target.value)}
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label htmlFor="notice-message">Notification message</Label>
                      <Textarea
                        id="notice-message"
                        rows={4}
                        value={noticeMessage}
                        onChange={(event) => setNoticeMessage(event.target.value)}
                        className="mt-2"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setGrantDialogOpen(false)} className="rounded-full">
              Cancel
            </Button>
            <Button
              onClick={() => void onGrantAdmin()}
              disabled={!selectedUser || savingUserId === selectedUser.user_id}
              className="rounded-full"
            >
              {!selectedUser || savingUserId !== selectedUser.user_id
                ? publishNotice
                  ? "Grant admin + publish notice"
                  : "Grant admin only"
                : "Saving..."}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
