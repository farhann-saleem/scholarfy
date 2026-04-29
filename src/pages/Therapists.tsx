import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { User } from "lucide-react";
import { SEO } from "@/components/SEO";
import { useRealtimeRefresh } from "@/hooks/useRealtimeRefresh";
import { appApi } from "@/lib/appApi";

interface Therapist {
  id: string;
  name: string;
  bio: string;
  image_url: string | null;
}

const Therapists = () => {
  const [list, setList] = useState<Therapist[]>([]);

  const loadTherapists = useCallback(async () => {
    try {
      const data = await appApi.getTherapists();
      setList(data ?? []);
    } catch {
      setList([]);
    }
  }, []);

  useEffect(() => {
    void loadTherapists();
  }, [loadTherapists]);

  useRealtimeRefresh({
    channelName: "site-therapists",
    tables: ["therapists"],
    onChange: loadTherapists,
  });

  return (
    <>
      <SEO title="Therapists Portal | Scholarfy" description="Meet the licensed psychologists and therapists supporting Scholarfy students and families." canonical="/therapists" />

      <section className="bg-hero text-primary-foreground grain relative">
        <div className="container-x py-24 md:py-32 max-w-4xl">
          <span className="text-sm tracking-widest uppercase text-secondary font-semibold">Therapists Portal</span>
          <h1 className="font-display text-5xl md:text-7xl mt-4 text-primary-foreground text-balance">
            Confidential. Compassionate. Clinically expert.
          </h1>
          <p className="mt-6 text-lg text-primary-foreground/75 max-w-2xl">
            Our therapists hold advanced clinical degrees and years of practice supporting students through the full range of academic and emotional challenges.
          </p>
        </div>
      </section>

      <section className="container-x py-20 md:py-28 space-y-16">
        {list.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border bg-card px-6 py-12 text-center text-muted-foreground shadow-soft">
            Therapist profiles will appear here once they are added in the admin panel.
          </div>
        ) : (
          list.map((t, i) => (
            <motion.article
              key={t.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="grid lg:grid-cols-3 gap-10 items-start"
            >
              <div className={`lg:sticky lg:top-28 ${i % 2 === 1 ? "lg:order-last" : ""}`}>
                <div className="aspect-[4/5] rounded-3xl overflow-hidden bg-navy-grad shadow-elevated relative">
                  {t.image_url ? (
                    <img src={t.image_url} alt={t.name} className="w-full h-full object-cover" loading="lazy" />
                  ) : (
                    <div className="w-full h-full grid place-items-center text-secondary/60">
                      <User className="size-24" />
                    </div>
                  )}
                </div>
              </div>
              <div className="lg:col-span-2">
                <h2 className="font-display text-4xl md:text-5xl text-primary">{t.name}</h2>
                <div className="mt-6 prose prose-lg max-w-none prose-p:text-muted-foreground prose-p:leading-relaxed">
                  {t.bio.split("\n\n").map((p, j) => (
                    <p key={j}>{p}</p>
                  ))}
                </div>
              </div>
            </motion.article>
          ))
        )}
      </section>
    </>
  );
};

export default Therapists;
