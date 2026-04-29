import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { SEO } from "@/components/SEO";
import { User } from "lucide-react";
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import { appApi } from "@/lib/appApi";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  intro: string;
  image_url: string | null;
}

const About = () => {
  const [team, setTeam] = useState<TeamMember[]>([]);

  const loadTeam = useCallback(async () => {
    try {
      const data = await appApi.getTeam();
      setTeam(data ?? []);
    } catch {
      setTeam([]);
    }
  }, []);

  useEffect(() => {
    void loadTeam();
  }, [loadTeam]);

  useRealtimeRefresh({
    channelName: "site-team",
    tables: ["team"],
    onChange: loadTeam,
  });

  return (
    <>
      <SEO title="About Scholarfy — Who We Are" description="Meet the team behind Scholarfy and learn about our mission, values and approach to modern education." canonical="/about" />

      <section className="bg-hero text-primary-foreground grain relative overflow-hidden">
        <div className="container-x py-24 md:py-32 max-w-4xl relative">
          <span className="text-sm tracking-widest uppercase text-secondary font-semibold">Who we are</span>
          <h1 className="font-display text-5xl md:text-7xl mt-4 text-primary-foreground text-balance">
            A team of educators, clinicians and builders.
          </h1>
        </div>
      </section>

      <section className="container-x py-20 md:py-28 max-w-3xl">
        <div className="prose prose-lg max-w-none prose-headings:font-display prose-headings:text-primary prose-p:text-muted-foreground prose-p:leading-relaxed">
          <p>
            Scholarfy began as a quiet conversation between three friends — a teacher, a researcher and a
            therapist — who kept noticing the same pattern. Brilliant students were burning out. Hard-working
            families were spending fortunes on tuition that didn't connect. Talented young people were missing
            scholarships not because they weren't qualified, but because no one had walked them through the door.
            We thought education could be designed differently, and we set out to prove it.
          </p>
          <p>
            Today Scholarfy is a small but growing team of educators, clinicians, researchers and product
            builders working together under one roof. Our tutors come from top universities and have years of
            classroom experience. Our therapists are licensed professionals with deep training in adolescent and
            young-adult care. Our research mentors have published in their fields and know exactly how to
            shepherd a first paper from rough idea to peer-reviewed reality. And our operations team makes sure
            every student feels seen, scheduled and supported from day one.
          </p>
          <p>
            What unites us is a belief that learning is personal. There is no template that works for every
            student because no two students learn, struggle or grow in the same way. So we build personalised
            plans, we measure progress honestly, and we change course when something isn't working. Our role is
            not to push students through a system — it's to help them build a life they're proud of, one
            milestone at a time.
          </p>
          <p>
            We work across three main pillars. The first is academic excellence: tutoring, research mentorship,
            and scholarship strategy that opens doors to the world's best institutions. The second is wellbeing:
            therapy, coaching and community support that protect mental health while ambition runs high. The
            third is lifelong skills: communication, leadership, creative thinking and the soft skills that
            decide who actually thrives once the certificates are framed.
          </p>
          <p>
            We are deeply local — most of us are based in Pakistan, and we are proud of the talent in our
            region — and unapologetically global. Our students apply to universities across Europe, North
            America and Asia. Our scholarship advisors track funding cycles in dozens of countries. Our therapy
            sessions happen as easily over video as they do in person. Wherever a student wants to go, we want
            to help them get there.
          </p>
          <p>
            Above all, Scholarfy is built on trust. We are slow to make promises and quick to keep them. We are
            transparent about pricing, methods and results. We say no to families when we genuinely cannot help,
            and we refer them to people who can. We invest in our team because the people who work with you
            should be supported, well-trained and proud of what they do. And we listen — to students, to
            parents, to teachers, and to the data — because the best educational organisations are always
            learning themselves.
          </p>
          <p>
            If any of this resonates with you, we'd love to hear your story. Whether you're a parent searching
            for a better path for your child, a student dreaming about a future you're not sure how to reach, or
            an educator who wants to join our team, the door is open. Welcome to Scholarfy.
          </p>
        </div>
      </section>

      <section className="bg-muted/40 py-24 md:py-32">
        <div className="container-x">
          <div className="max-w-2xl">
            <span className="text-sm tracking-widest uppercase text-accent font-semibold">The team</span>
            <h2 className="font-display text-4xl md:text-5xl mt-4 text-balance">People who'll know your name.</h2>
          </div>

          {team.length === 0 ? (
            <div className="mt-12 rounded-3xl border border-dashed border-border bg-card px-6 py-12 text-center text-muted-foreground shadow-soft">
              Team profiles will appear here once they are added in the admin panel.
            </div>
          ) : (
            <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {team.map((m, i) => (
                <motion.article
                  key={m.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: (i % 4) * 0.05 }}
                  className="bg-card rounded-2xl border border-border overflow-hidden shadow-soft hover:shadow-elevated hover:-translate-y-1 transition-smooth"
                >
                  <div className="aspect-[4/5] bg-navy-grad relative overflow-hidden">
                    {m.image_url ? (
                      <img src={m.image_url} alt={m.name} className="w-full h-full object-cover" loading="lazy" />
                    ) : (
                      <div className="w-full h-full grid place-items-center text-secondary/60">
                        <User className="size-16" />
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-xl text-primary">{m.name}</h3>
                    <p className="text-accent text-sm font-semibold mt-1">{m.role}</p>
                    <p className="text-muted-foreground text-sm mt-3 leading-relaxed">{m.intro}</p>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default About;
