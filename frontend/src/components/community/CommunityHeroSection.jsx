import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Sparkles } from 'lucide-react';

const INDEX_PILLARS = [
  { num: '01', label: 'Zero Gatekeeping', detail: 'Publish unfinished experiments & weird web experiments.' },
  { num: '02', label: 'Open Craft', detail: 'Display live URLs, repositories, and exact tech stacks.' },
  { num: '03', label: 'Audio Flow', detail: 'Explore creations without pausing your music session.' },
];

export default function CommunityHeroSection() {
  return (
    <section
      id="join-freewill-community"
      className="relative z-10 px-4 py-20 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 36, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-[2.5rem] liquid-glass p-7 sm:p-12 lg:p-14"
        >
          <div className="grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full solid-lens px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-ivory">
                <Sparkles className="h-3.5 w-3.5" />
                Join the FreeWill Community
              </span>

              <h2 className="mt-6 font-display text-5xl font-bold uppercase leading-[0.92] tracking-tight text-white sm:text-7xl">
                Your Creativity{' '}
                <span className="block font-serif font-normal italic lowercase text-ivory/95">
                  deserves to be seen.
                </span>
              </h2>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-ivory/75 sm:text-lg">
                Built something unusual? Created something beautiful? Share your free-will projects
                with developers who appreciate creativity without boundaries.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/explore"
                  className="group inline-flex items-center gap-2.5 rounded-lg bg-white px-7 py-3.5 text-sm font-semibold text-obsidian transition hover:bg-ivory"
                >
                  <Compass className="h-4 w-4" />
                  <span>Explore Community</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  to="/submit"
                  className="inline-flex items-center gap-2 rounded-lg solid-pill px-7 py-3.5 text-sm font-semibold text-white transition hover:border-white/40"
                >
                  <span>Share Your Creation</span>
                </Link>
              </div>
            </div>

            {/* Architectural Index List */}
            <div className="divide-y divide-white/15 border-t border-white/15 lg:border-l lg:border-t-0 lg:pl-10">
              {INDEX_PILLARS.map((item) => (
                <div key={item.num} className="py-4 first:pt-2 last:pb-2">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-[11px] text-ivory/50">{item.num}</span>
                    <h3 className="font-display text-base font-bold text-white">{item.label}</h3>
                  </div>
                  <p className="mt-1 pl-7 text-xs leading-relaxed text-ivory/65">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
