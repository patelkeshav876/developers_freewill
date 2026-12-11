import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Sparkles } from 'lucide-react';

export default function CommunityHeroSection() {
  return (
    <section
      id="join-freewill-community"
      className="relative z-10 px-4 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-[2rem] glass-panel-strong p-8 sm:p-14 lg:p-16"
        >
          {/* Atmospheric edge lighting */}
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-auracyan/15 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-auraviolet/15 blur-[100px]" />

          <div className="relative z-10 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-auracyan/30 bg-auracyan/10 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.22em] text-auracyan">
              <Sparkles className="h-3.5 w-3.5" />
              Join the FreeWill Community
            </span>

            <h2 className="mt-6 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Your Creativity Deserves to Be Seen.
            </h2>

            <p className="mt-5 text-base leading-relaxed text-silvermist sm:text-lg">
              Built something unusual? Created something beautiful? Share your free-will projects
              with developers who appreciate creativity without boundaries.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/explore"
                className="group inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-obsidian shadow-[0_0_32px_rgba(255,255,255,0.22)] transition hover:scale-[1.02] hover:bg-ivory"
              >
                <Compass className="h-4 w-4" />
                <span>Explore Community</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                to="/submit"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white transition hover:border-auracyan/60 hover:bg-white/10"
              >
                <span>Share Your Creation</span>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
