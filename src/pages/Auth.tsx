import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { GraduationCap } from "lucide-react";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { ADMIN_AUTH_DISABLED, DEMO_MODE } from "@/lib/adminDemo";
import { demoStore } from "@/lib/demoStore";
import { toast } from "sonner";

const Auth = () => {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (DEMO_MODE) {
      if (demoStore.getSessionUser()) {
        navigate("/admin/access", { replace: true });
      }
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) navigate("/admin/access", { replace: true });
    });
  }, [navigate]);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);

    try {
      if (DEMO_MODE) {
        if (mode === "signin") {
          await demoStore.signIn(email, password);
          toast.success("Signed in", { description: "Demo account loaded from local browser storage." });
        } else {
          await demoStore.signUp(email, password);
          toast.success("Account created", {
            description: "This local demo account is now stored in your browser and can be approved from Admin Access.",
          });
        }
        navigate("/admin/access");
        return;
      }

      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          throw error;
        }
        toast.success("Signed in");
        navigate("/admin/access");
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/admin/access` },
        });

        if (error) {
          throw error;
        }

        if (data.session) {
          toast.success("Account created", {
            description: "You can now open Admin Access and ask an existing admin to approve you.",
          });
          navigate("/admin/access");
        } else {
          toast.success("Account created", {
            description: "Check your email to confirm the account, then sign in.",
          });
          setMode("signin");
        }
      }
    } catch (error: unknown) {
      toast.error(mode === "signin" ? "Sign in failed" : "Sign up failed", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO title="Admin Sign In | Scholarfy" description="Optional sign-in for protected Scholarfy admin actions." />
      <div className="min-h-screen bg-hero text-primary-foreground grain grid place-items-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-card text-foreground rounded-3xl shadow-elevated p-8 md:p-10"
        >
          <Link to="/" className="flex items-center gap-2 mb-8">
            <span className="grid place-items-center size-10 rounded-lg bg-primary text-secondary">
              <GraduationCap className="size-5" />
            </span>
            <span className="font-display text-2xl text-primary">Scholarfy</span>
          </Link>

          <h1 className="font-display text-3xl">
            {mode === "signin" ? (DEMO_MODE ? "Demo sign in" : "Optional admin sign in") : "Create an account"}
          </h1>
          <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
            The admin panel itself is open for browsing.
            {" "}
            {mode === "signin"
              ? DEMO_MODE
                ? "Sign in with a local demo account if you want to test protected actions without Supabase."
                : "Use this page only for protected actions like Messages and Admin Access."
              : "Create an account here, then an existing admin can approve it from the Admin Access screen."}
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-2 h-11"
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 h-11"
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full h-11 rounded-full">
              {loading ? "Please wait..." : mode === "signin" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <div className="mt-6 rounded-2xl border border-border bg-muted/40 p-4 text-left">
            <p className="text-sm font-medium text-foreground">How approval works</p>
            <ol className="mt-2 space-y-2 text-sm text-muted-foreground">
              <li>1. Browse the panel freely at <span className="font-mono text-foreground">/admin</span>.</li>
              <li>2. Sign in here only if you need protected actions.</li>
              <li>3. Existing admins can open <span className="font-mono text-foreground">/admin/access</span> to approve other users.</li>
              <li>4. In demo mode, all accounts and approvals are stored in your browser.</li>
            </ol>
          </div>

          {ADMIN_AUTH_DISABLED && (
            <p className="mt-5 text-xs text-muted-foreground">
              Demo mode is enabled: browsing the panel does not require login.
              {DEMO_MODE && " Try admin@scholarfy.demo / demo123 for the seeded admin account."}
            </p>
          )}

          <button
            onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            className="mt-6 text-sm text-muted-foreground hover:text-primary transition-smooth w-full text-center"
          >
            {mode === "signin" ? "Need an account? Sign up" : "Already have an account? Sign in"}
          </button>
        </motion.div>
      </div>
    </>
  );
};

export default Auth;
