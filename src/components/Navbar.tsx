import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const links = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/research", label: "Research Journal" },
  { to: "/therapists", label: "Therapists" },
  { to: "/contact", label: "Contact" },
];

export const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-smooth",
        scrolled
          ? "bg-background/80 backdrop-blur-xl border-b border-border shadow-soft"
          : "bg-transparent",
      )}
    >
      <div className="container-x flex h-16 lg:h-20 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="grid place-items-center size-9 rounded-lg bg-primary text-secondary shadow-soft group-hover:shadow-glow transition-smooth">
            <GraduationCap className="size-5" />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight text-primary">
            Scholarfy
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                cn(
                  "px-4 py-2 text-sm font-medium rounded-md transition-smooth",
                  isActive
                    ? "text-primary bg-secondary/40"
                    : "text-muted-foreground hover:text-primary hover:bg-muted",
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:block">
          <Button asChild variant="default" size="sm" className="rounded-full px-5">
            <Link to="/admin">Admin</Link>
          </Button>
        </div>

        <button
          className="lg:hidden grid place-items-center size-10 rounded-md text-primary hover:bg-muted"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden bg-background border-t border-border animate-fade-up">
          <nav className="container-x py-4 flex flex-col gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                className={({ isActive }) =>
                  cn(
                    "px-4 py-3 rounded-md text-base font-medium",
                    isActive
                      ? "text-primary bg-secondary/40"
                      : "text-muted-foreground hover:bg-muted",
                  )
                }
              >
                {l.label}
              </NavLink>
            ))}
            <Link
              to="/admin"
              className="mt-2 px-4 py-3 rounded-md bg-primary text-primary-foreground text-center font-medium"
            >
              Admin
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};
