import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Brain, GraduationCap, Sparkles, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import { useCallback, useEffect, useState } from "react";
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import { appApi } from "@/lib/appApi";
import { hasGoogleFormUrl, siteConfig } from "@/lib/siteConfig";
import heroImg from "@/assets/hero.jpg";

const Index = () => {
  const [newsletterUrl, setNewsletterUrl] = useState<string | null>(null);

  const loadNewsletter = useCallback(async () => {
    try {
      const data = await appApi.getNewsletter();
      if (!data?.image_path) {
        setNewsletterUrl(null);
        return;
      }

      setNewsletterUrl(appApi.getNewsletterPublicUrl(data.image_path));
    } catch {
      setNewsletterUrl(null);
    }
  }, []);

  useEffect(() => {
    void loadNewsletter();
  }, [loadNewsletter]);

  useRealtimeRefresh({
    channelName: "site-newsletter",
    tables: ["newsletter"],
    onChange: loadNewsletter,
  });

  return (
    <>
      <SEO
        title="Scholarfy — Modern Education, Research & Therapy"
        description="Tutoring, scholarships, research support and therapy for ambitious learners. Premium guidance, real outcomes."
        canonical="/"
      />

      {/* HERO */}
      <section className="relative overflow-hidden bg-hero text-primary-foreground grain">
        <img
          src={heroImg}
          alt=""
          aria-hidden
          width={1920}
          height={1280}
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/30 to-primary" />
        <div className="container-x relative py-28 md:py-40 max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-7"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-secondary/30 bg-secondary/10 px-4 py-1.5 text-sm text-secondary">
              <Sparkles className="size-4" /> A new chapter in learning
            </span>
            <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-semibold leading-[1.02] tracking-tight text-balance text-primary-foreground">
              Where ambitious minds <span className="text-secondary italic">come alive.</span>
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/75 max-w-2xl leading-relaxed">
              Scholarfy is a premium educational platform combining world-class tutoring, research mentorship,
              scholarship guidance and therapy — all designed around how today's learners actually grow.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild size="lg" className="rounded-full bg-secondary text-primary hover:bg-secondary/90 shadow-glow">
                <Link to="/services">Explore services <ArrowRight className="size-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                <Link to="/contact">Talk to us</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATS */}
      <section className="container-x -mt-12 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px rounded-2xl overflow-hidden bg-border shadow-elevated">
          {[
            { k: "12+", v: "Years guiding learners" },
            { k: "5,000+", v: "Students mentored" },
            { k: "200+", v: "Scholarships secured" },
            { k: "40+", v: "Universities partnered" },
          ].map((s) => (
            <div key={s.v} className="bg-background p-6 md:p-8 text-center">
              <div className="font-display text-3xl md:text-4xl text-primary">{s.k}</div>
              <div className="mt-1 text-sm text-muted-foreground">{s.v}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT PREVIEW */}
      <section className="container-x py-24 md:py-32 grid lg:grid-cols-2 gap-16 items-center">
        <div>
          <span className="text-sm tracking-widest uppercase text-accent font-semibold">About Scholarfy</span>
          <h2 className="font-display text-4xl md:text-5xl mt-4 text-balance">
            Education built around the learner — not the curriculum.
          </h2>
          <div className="mt-6 space-y-4 text-muted-foreground leading-relaxed">
            <p>
              Scholarfy was founded on a simple belief: every student deserves teachers who notice them, mentors
              who challenge them, and a system that grows with them. We blend academic rigour with emotional
              wellbeing because the best learning happens when both are tended to.
            </p>
            <p>
              From one-to-one tutoring and research supervision to scholarship strategy and therapy, our
              programmes are designed by educators and clinicians who have walked the same paths our students
              are walking now.
            </p>
            <p>
              Whether you are sitting your first major exam, preparing a postgraduate application, or rebuilding
              confidence after a tough year, you will find a thoughtful, structured plan and people who genuinely
              care about your outcome.
            </p>
          </div>
          <Button asChild variant="link" className="mt-6 px-0 text-primary text-base">
            <Link to="/about">Read our story <ArrowRight className="size-4" /></Link>
          </Button>
        </div>
        <div className="relative">
          <div className="aspect-square rounded-3xl bg-navy-grad p-10 text-primary-foreground shadow-elevated relative overflow-hidden grain">
            <div className="absolute -top-20 -right-20 size-64 rounded-full bg-secondary/20 blur-3xl" />
            <div className="absolute -bottom-20 -left-20 size-64 rounded-full bg-accent/20 blur-3xl" />
            <div className="relative h-full flex flex-col justify-between">
              <GraduationCap className="size-12 text-secondary" />
              <div>
                <p className="font-display text-2xl md:text-3xl leading-snug">
                  "Scholarfy helped me see studying not as pressure, but as a craft I could actually love."
                </p>
                <p className="mt-4 text-secondary">— Hina, Scholarship recipient 2024</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES PREVIEW */}
      <section className="bg-muted/40 py-24 md:py-32">
        <div className="container-x">
          <div className="max-w-2xl">
            <span className="text-sm tracking-widest uppercase text-accent font-semibold">What we offer</span>
            <h2 className="font-display text-4xl md:text-5xl mt-4 text-balance">
              Six programmes. One coherent experience.
            </h2>
          </div>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: BookOpen, title: "Tutoring", desc: "Personalised academic mentoring across STEM and humanities." },
              { icon: Brain, title: "Research Solutions", desc: "Idea to publication — supervision that actually delivers." },
              { icon: GraduationCap, title: "Scholarships", desc: "Strategy, applications and interview prep for global awards." },
              { icon: Users, title: "Therapies", desc: "Confidential clinical support for students and families." },
              { icon: Sparkles, title: "Trainings & Workshops", desc: "Cohort-based programmes for schools and teams." },
              { icon: ArrowRight, title: "Skill Enhancement", desc: "Communication, leadership and self-management." },
            ].map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                className="group bg-card border border-border rounded-2xl p-7 hover:border-primary hover:-translate-y-1 transition-smooth shadow-soft hover:shadow-elevated"
              >
                <div className="size-12 rounded-xl bg-primary text-secondary grid place-items-center group-hover:shadow-glow transition-smooth">
                  <s.icon className="size-6" />
                </div>
                <h3 className="font-display text-2xl mt-5">{s.title}</h3>
                <p className="mt-2 text-muted-foreground">{s.desc}</p>
              </motion.div>
            ))}
          </div>
          <div className="mt-10">
            <Button asChild size="lg" className="rounded-full">
              <Link to="/services">See all services <ArrowRight className="size-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="container-x py-24 md:py-32">
        <div className="rounded-3xl overflow-hidden bg-navy-grad text-primary-foreground shadow-elevated">
          <div className="grid md:grid-cols-2 items-center">
            <div className="p-10 md:p-14">
              <span className="text-sm tracking-widest uppercase text-secondary font-semibold">Newsletter</span>
              <h2 className="font-display text-4xl md:text-5xl mt-4 text-primary-foreground text-balance">
                Stories, insights & opportunities — monthly.
              </h2>
              <p className="mt-4 text-primary-foreground/75">
                Be first to hear about scholarship cycles, free workshops, and new programmes from Scholarfy.
              </p>
              {hasGoogleFormUrl ? (
                <Button asChild size="lg" className="mt-6 rounded-full bg-accent text-accent-foreground hover:bg-accent/90 shadow-gold">
                  <a href={siteConfig.googleFormUrl} target="_blank" rel="noopener noreferrer">
                    Subscribe via form <ArrowRight className="size-4" />
                  </a>
                </Button>
              ) : (
                <Button size="lg" className="mt-6 rounded-full bg-accent text-accent-foreground shadow-gold" disabled>
                  Add Google Form URL
                </Button>
              )}
            </div>
            <div className="relative aspect-[4/3] md:aspect-auto md:h-full bg-primary-glow grid place-items-center">
              {newsletterUrl ? (
                <img src={newsletterUrl} alt="Latest newsletter" className="w-full h-full object-cover" loading="lazy" />
              ) : (
                <div className="text-center p-10">
                  <Sparkles className="size-12 text-secondary mx-auto animate-pulse" />
                  <p className="font-display text-3xl mt-4 text-primary-foreground">Coming Soon</p>
                  <p className="mt-2 text-primary-foreground/60">Our next issue is in the works.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="container-x pb-24">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="font-display text-4xl md:text-5xl text-balance">Ready to begin?</h2>
          <p className="mt-4 text-muted-foreground text-lg">
            Tell us where you are, where you want to go, and we'll map a thoughtful path to get you there.
          </p>
          <Button asChild size="lg" className="rounded-full mt-8">
            <Link to="/contact">Start a conversation <ArrowRight className="size-4" /></Link>
          </Button>
        </div>
      </section>
    </>
  );
};

export default Index;
