import { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Sparkles } from 'lucide-react';

const ButterflyDrift = lazy(() => import('../../backgrounds/ButterflyDrift'));

const INDEX_PILLARS = [
  { num: '01', label: 'Zero Gatekeeping', detail: 'Publish unfinished experiments & weird web builds.' },
  { num: '02', label: 'Open Craft', detail: 'Display live URLs, repositories, and exact tech stacks.' },
  { num: '03', label: 'Audio Flow', detail: 'Explore creations without pausing your music session.' },
];

export default function CommunityHeroSection() {
  return (
    <section
      id="join-freewill-community"
      className="relative z-10 px-4 py-16 sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.99 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-[#0A0D12] p-6 sm:p-10 lg:p-12"
        >
          {/* Live Interactive ButterflyDrift WebGL Canopy */}
          <div className="pointer-events-none absolute inset-0 z-0 opacity-85">
            <Suspense fallback={null}>
              <ButterflyDrift
                trackWindow
                background="transparent"
                baseColor="#00FFE8"
                accentColor="#0046FF"
                density={28}
                size={54}
                speed={90}
                flap={8}
                wander={22}
                depth={100}
                blur={0}
                hover={140}
                reach={24}
                vignette={35}
                style={{ width: '100%', height: '100%' }}
              />
            </Suspense>
          </div>

          <div className="relative z-10 grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full solid-lens px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory">
                <Sparkles className="h-3 w-3 text-[#00FFE8]" />
                Join the FreeWill Community
              </span>

              <h2 className="mt-4 font-display text-3xl font-bold uppercase leading-[0.95] tracking-tight text-white sm:text-5xl">
                Your Creativity{' '}
                <span className="block font-serif font-normal italic lowercase text-ivory/90">
                  deserves to be seen.
                </span>
              </h2>

              <p className="mt-4 max-w-xl text-xs leading-relaxed text-ivory/75 sm:text-sm">
                Built something unusual? Created something beautiful? Share your free-will projects
                with developers who appreciate creativity without boundaries.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/explore"
                  className="group inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-obsidian transition hover:bg-ivory"
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>Explore Community</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  to="/submit"
                  className="inline-flex items-center gap-2 rounded-lg solid-pill px-5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition hover:border-white/40"
                >
                  <span>Share Your Creation</span>
                </Link>
              </div>
            </div>

            {/* Minimal Architectural Index */}
            <div className="divide-y divide-white/15 border-t border-white/15 pt-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              {INDEX_PILLARS.map((item) => (
                <div key={item.num} className="py-3 first:pt-1 last:pb-1">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-[10px] text-[#00FFE8]/80">{item.num}</span>
                    <h3 className="font-display text-sm font-bold uppercase tracking-wide text-white">
                      {item.label}
                    </h3>
                  </div>
                  <p className="mt-0.5 pl-6 text-xs leading-relaxed text-ivory/65">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
