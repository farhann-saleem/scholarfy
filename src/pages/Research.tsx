import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { SEO } from "@/components/SEO";

const Research = () => (
  <>
    <SEO title="Research Journal — Coming Soon | Scholarfy" description="The Scholarfy Research Journal is launching soon. A space for student-led, peer-reviewed research." canonical="/research" />
    <section className="min-h-[80vh] bg-hero text-primary-foreground grain relative overflow-hidden grid place-items-center">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 size-72 rounded-full bg-secondary/20 blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 size-72 rounded-full bg-accent/20 blur-3xl animate-pulse" />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center container-x relative"
      >
        <Sparkles className="size-12 text-secondary mx-auto animate-float" />
        <p className="mt-6 text-sm tracking-widest uppercase text-secondary font-semibold">Research Journal</p>
        <h1 className="font-display text-6xl md:text-8xl lg:text-9xl mt-6 text-primary-foreground text-balance">
          Coming Soon
        </h1>
        <p className="mt-8 max-w-xl mx-auto text-lg text-primary-foreground/70">
          A peer-reviewed home for student research, mentored end-to-end by Scholarfy. Launching in 2026.
        </p>
      </motion.div>
    </section>
  </>
);

export default Research;
