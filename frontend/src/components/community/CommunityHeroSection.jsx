import { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Sparkles } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const ButterflyDrift = lazy(() => import('../../backgrounds/ButterflyDrift'));

const INDEX_PILLARS = [
  { num: '01', label: 'Zero Gatekeeping', detail: 'Publish unfinished experiments & weird web builds.' },
  { num: '02', label: 'Open Craft', detail: 'Display live URLs, repositories, and exact tech stacks.' },
  { num: '03', label: 'Audio Flow', detail: 'Explore creations without pausing your music session.' },
];

export default function CommunityHeroSection() {
  const { isLight } = useTheme();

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
          className={`relative overflow-hidden p-6 sm:p-10 lg:p-12 transition-colors duration-500 ${
            isLight
              ? 'rounded-[1.75rem] border-[3px] border-ink bg-cobalt text-offwhite shadow-[10px_10px_0px_#171717]'
              : 'rounded-[2rem] border border-white/15 bg-[#0A0D12]'
          }`}
        >
          {/* Dark Mode: Live Interactive ButterflyDrift WebGL Canopy */}
          {!isLight ? (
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
          ) : (
            /* Light Editorial Mode: Cutout Poster Graphic Doodles */
            <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
              <div className="absolute -right-12 -top-12 h-52 w-52 rounded-full border-[3px] border-ink bg-butter opacity-95" />
              <div className="absolute bottom-6 right-12 rotate-6 rounded-xl border-2 border-ink bg-cherry px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-offwhite shadow-[3px_3px_0px_#171717]">
                LET YOUR IDEAS RUN WILD ★
              </div>
            </div>
          )}

          <div className="relative z-10 grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
            <div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] ${
                  isLight
                    ? 'border-2 border-ink bg-butter text-ink shadow-[3px_3px_0px_#171717]'
                    : 'solid-lens text-ivory'
                }`}
              >
                <Sparkles className={`h-3 w-3 ${isLight ? 'text-cherry' : 'text-[#00FFE8]'}`} />
                Join the FreeWill Community
              </span>

              <h2
                className={`mt-4 text-3xl font-bold uppercase leading-[0.94] tracking-tight sm:text-5xl ${
                  isLight ? 'font-poster text-offwhite' : 'font-display text-white'
                }`}
              >
                Your Creativity{' '}
                <span
                  className={`block font-normal italic lowercase ${
                    isLight ? 'font-editorial font-bold text-butter' : 'font-serif text-ivory/90'
                  }`}
                >
                  deserves to be seen.
                </span>
              </h2>

              <p
                className={`mt-4 max-w-xl text-xs leading-relaxed sm:text-sm ${
                  isLight ? 'text-offwhite/90 font-medium' : 'text-ivory/75'
                }`}
              >
                Built something unusual? Created something beautiful? Share your free-will projects
                with developers who appreciate creativity without boundaries.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/explore"
                  className={`group inline-flex items-center gap-2 px-5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] transition ${
                    isLight
                      ? 'rounded-xl border-2 border-ink bg-butter text-ink shadow-[4px_4px_0px_#171717] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-cream hover:shadow-[6px_6px_0px_#171717]'
                      : 'rounded-lg bg-white text-obsidian hover:bg-ivory'
                  }`}
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>Explore Community</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  to="/submit"
                  className={`inline-flex items-center gap-2 px-5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] transition ${
                    isLight
                      ? 'rounded-xl border-2 border-ink bg-offwhite text-ink shadow-[4px_4px_0px_#171717] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-cream hover:shadow-[6px_6px_0px_#171717]'
                      : 'rounded-lg solid-pill text-white hover:border-white/40'
                  }`}
                >
                  <span>Share Your Creation</span>
                </Link>
              </div>
            </div>

            {/* Minimal / Editorial Index */}
            <div
              className={`pt-4 lg:border-t-0 lg:pl-8 lg:pt-0 ${
                isLight
                  ? 'divide-y-2 divide-ink/25 rounded-2xl border-2 border-ink bg-offwhite p-5 text-ink shadow-[5px_5px_0px_#171717]'
                  : 'divide-y divide-white/15 border-t border-white/15 lg:border-l'
              }`}
            >
              {INDEX_PILLARS.map((item) => (
                <div key={item.num} className="py-3 first:pt-1 last:pb-1">
                  <div className="flex items-baseline gap-2.5">
                    <span
                      className={`font-mono text-[10px] font-bold ${
                        isLight ? 'text-cherry' : 'text-[#00FFE8]/80'
                      }`}
                    >
                      {item.num}
                    </span>
                    <h3
                      className={`text-sm font-bold uppercase tracking-wide ${
                        isLight ? 'font-zine text-ink' : 'font-display text-white'
                      }`}
                    >
                      {item.label}
                    </h3>
                  </div>
                  <p
                    className={`mt-0.5 pl-6 text-xs leading-relaxed ${
                      isLight ? 'text-ink/75' : 'text-ivory/65'
                    }`}
                  >
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
