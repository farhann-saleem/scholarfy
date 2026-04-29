import { MessageCircle } from "lucide-react";
import { siteConfig } from "@/lib/siteConfig";

export const WhatsAppFab = () => (
  <a
    href={`https://wa.me/${siteConfig.whatsappNumber}`}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Chat on WhatsApp"
    className="fixed bottom-6 right-6 z-40 grid place-items-center size-14 rounded-full bg-[#25D366] text-white shadow-elevated hover:scale-110 transition-smooth animate-float"
  >
    <MessageCircle className="size-7" />
  </a>
);
