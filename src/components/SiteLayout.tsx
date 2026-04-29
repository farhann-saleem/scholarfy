import { Outlet } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { NotificationBar } from "@/components/NotificationBar";
import { WhatsAppFab } from "@/components/WhatsAppFab";

export const SiteLayout = () => (
  <div className="min-h-screen flex flex-col">
    <Navbar />
    <main className="flex-1 pt-16 lg:pt-20">
      <NotificationBar />
      <Outlet />
    </main>
    <Footer />
    <WhatsAppFab />
  </div>
);
