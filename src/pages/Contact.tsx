import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, MapPin, Phone, ExternalLink } from "lucide-react";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { appApi } from "@/lib/appApi";
import { hasGoogleFormUrl, siteConfig } from "@/lib/siteConfig";

const Contact = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLoading(false);
    try {
      await appApi.createMessage(form);
      toast.success("Thank you!", { description: "We'll get back to you within 24 hours." });
      setForm({ name: "", email: "", message: "" });
    } catch (error: unknown) {
      toast.error("Could not send message", { description: error instanceof Error ? error.message : "Unknown error" });
    }
  };

  return (
    <>
      <SEO title="Contact Scholarfy" description="Get in touch with the Scholarfy team. We respond to every message within one working day." canonical="/contact" />

      <section className="bg-hero text-primary-foreground grain">
        <div className="container-x py-24 md:py-32 max-w-4xl">
          <span className="text-sm tracking-widest uppercase text-secondary font-semibold">Get in touch</span>
          <h1 className="font-display text-5xl md:text-7xl mt-4 text-primary-foreground text-balance">
            Let's start a conversation.
          </h1>
        </div>
      </section>

      <section className="container-x py-20 md:py-28 grid lg:grid-cols-5 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <p className="text-muted-foreground text-lg leading-relaxed">
            Whether you're exploring tutoring for your child, planning a scholarship application, or considering
            therapy for the first time, we'd love to hear from you. Tell us a little about your situation and
            we'll respond personally within one working day. There's no obligation, no upsell — just a real
            conversation about whether we're the right fit for what you need. You can also book a free
            fifteen-minute call through the form linked below, or reach us directly using the details on this
            page.
          </p>

          <div className="space-y-4">
            <div className="flex items-center gap-3 text-foreground">
              <div className="size-10 rounded-lg bg-primary text-secondary grid place-items-center"><Mail className="size-5" /></div>
              <div>
                <div className="text-sm text-muted-foreground">Email</div>
                <a href={`mailto:${siteConfig.email}`} className="font-medium hover:text-primary transition-smooth">
                  {siteConfig.email}
                </a>
              </div>
            </div>
            <div className="flex items-center gap-3 text-foreground">
              <div className="size-10 rounded-lg bg-primary text-secondary grid place-items-center"><Phone className="size-5" /></div>
              <div>
                <div className="text-sm text-muted-foreground">Phone</div>
                <a href={siteConfig.phoneLink} className="font-medium hover:text-primary transition-smooth">
                  {siteConfig.phoneDisplay}
                </a>
              </div>
            </div>
            <div className="flex items-center gap-3 text-foreground">
              <div className="size-10 rounded-lg bg-primary text-secondary grid place-items-center"><MapPin className="size-5" /></div>
              <div>
                <div className="text-sm text-muted-foreground">Office</div>
                <div className="font-medium">{siteConfig.location}</div>
              </div>
            </div>
          </div>

          {hasGoogleFormUrl ? (
            <Button asChild variant="outline" className="rounded-full">
              <a href={siteConfig.googleFormUrl} target="_blank" rel="noopener noreferrer">
                Book a free call <ExternalLink className="size-4" />
              </a>
            </Button>
          ) : (
            <Button variant="outline" className="rounded-full" disabled>
              Add Google Form URL in site config
            </Button>
          )}
        </div>

        <motion.form
          onSubmit={onSubmit}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-3 bg-card border border-border rounded-3xl p-8 md:p-10 shadow-elevated space-y-5"
        >
          <div>
            <Label htmlFor="name">Name</Label>
            <Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-2 h-12" />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-2 h-12" />
          </div>
          <div>
            <Label htmlFor="message">Message</Label>
            <Textarea id="message" required rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="mt-2" />
          </div>
          <Button type="submit" disabled={loading} size="lg" className="w-full rounded-full">
            {loading ? "Sending..." : "Send message"}
          </Button>
        </motion.form>
      </section>
    </>
  );
};

export default Contact;
