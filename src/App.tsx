import { Suspense, lazy } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SiteLayout } from "@/components/SiteLayout";
import { AdminLayout } from "@/components/AdminLayout";

const queryClient = new QueryClient();
const Index = lazy(() => import("./pages/Index"));
const About = lazy(() => import("./pages/About"));
const Services = lazy(() => import("./pages/Services"));
const Research = lazy(() => import("./pages/Research"));
const Therapists = lazy(() => import("./pages/Therapists"));
const Contact = lazy(() => import("./pages/Contact"));
const Auth = lazy(() => import("./pages/Auth"));
const AdminOverview = lazy(() =>
  import("./pages/admin/AdminOverview").then((module) => ({ default: module.AdminOverview })),
);
const AdminTeam = lazy(() =>
  import("./pages/admin/AdminTeam").then((module) => ({ default: module.AdminTeam })),
);
const AdminTherapists = lazy(() =>
  import("./pages/admin/AdminTherapists").then((module) => ({ default: module.AdminTherapists })),
);
const AdminNewsletter = lazy(() =>
  import("./pages/admin/AdminNewsletter").then((module) => ({ default: module.AdminNewsletter })),
);
const AdminNotifications = lazy(() =>
  import("./pages/admin/AdminNotifications").then((module) => ({ default: module.AdminNotifications })),
);
const AdminMessages = lazy(() =>
  import("./pages/admin/AdminMessages").then((module) => ({ default: module.AdminMessages })),
);
const AdminAccess = lazy(() =>
  import("./pages/admin/AdminAccess").then((module) => ({ default: module.AdminAccess })),
);
const NotFound = lazy(() => import("./pages/NotFound"));

const RouteLoader = () => (
  <div className="grid min-h-[40vh] place-items-center text-sm text-muted-foreground">
    Loading page…
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <HelmetProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route element={<SiteLayout />}>
                <Route path="/" element={<Index />} />
                <Route path="/about" element={<About />} />
                <Route path="/services" element={<Services />} />
                <Route path="/research" element={<Research />} />
                <Route path="/therapists" element={<Therapists />} />
                <Route path="/contact" element={<Contact />} />
              </Route>
              <Route path="/auth" element={<Auth />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminOverview />} />
                <Route path="team" element={<AdminTeam />} />
                <Route path="therapists" element={<AdminTherapists />} />
                <Route path="newsletter" element={<AdminNewsletter />} />
                <Route path="notifications" element={<AdminNotifications />} />
                <Route path="messages" element={<AdminMessages />} />
                <Route path="access" element={<AdminAccess />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </HelmetProvider>
  </QueryClientProvider>
);

export default App;
