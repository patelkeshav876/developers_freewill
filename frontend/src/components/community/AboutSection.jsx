import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Code2, Compass, Headphones, Share2 } from 'lucide-react';

const FEATURE_BLOCKS = [
  {
    icon: Headphones,
    title: 'Listen Freely.',
    description:
      'Immerse yourself in curated local soundtracks and atmospheric full-screen visuals without distractions, ads, or algorithms.',
    accent: 'text-auracyan',
    glow: 'from-auracyan/20 to-transparent',
  },
  {
    icon: Code2,
    title: 'Build Freely.',
    description:
      'Ship weird experiments, micro-tools, interactive shaders, and midnight passion projects without needing permission.',
    accent: 'text-auraviolet',
    glow: 'from-auraviolet/20 to-transparent',
  },
  {
    icon: Share2,
    title: 'Share Freely.',
    description:
      'Publish your creations with full credit, live links, tech stacks, and repositories to a craft-focused audience.',
    accent: 'text-auragold',
    glow: 'from-auragold/20 to-transparent',
  },
  {
    icon: Compass,
    title: 'Discover Freely.',
    description:
      'Explore what independent developers across the world are creating and connect through pure digital curiosity.',
    accent: 'text-emerald-300',
    glow: 'from-emerald-400/20 to-transparent',
  },
];

export default function AboutSection({ standalone = false }) {
  return (
    <section
      id="about-freewill"
      className={`relative z-10 px-4 sm:px-8 ${standalone ? 'pb-28 pt-32' : 'py-24 sm:py-32'}`}
    >
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65 }}
          className="max-w-3xl"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.22em] text-auracyan">
            About FreeWill
          </span>
          <h2 className="mt-5 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Freedom Is the Best Feature.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-silvermist sm:text-lg">
            FreeWill was created for people who love building things. No creative boundaries. No
            unnecessary rules. Just music, code, ideas, and a community that celebrates what
            developers create.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURE_BLOCKS.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                whileHover={{ y: -6 }}
                className="group relative overflow-hidden rounded-3xl glass-panel p-6 transition hover:border-white/20"
              >
                <div
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${item.glow} opacity-0 transition-opacity duration-500 group-hover:opacity-100`}
                />
                <div className="relative z-10">
                  <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
                    <Icon className={`h-5 w-5 ${item.accent}`} />
                  </div>
                  <h3 className="font-display text-xl font-bold text-white">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-silvermist">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {!standalone && (
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-white/[0.03] px-6 py-5">
            <div>
              <p className="font-display text-base font-semibold text-white">
                Code Without Limits. Create Without Permission.
              </p>
              <p className="text-xs text-silvermist">
                Learn how to customize your own local tracks and cinematic background layers.
              </p>
            </div>
            <Link
              to="/about"
              className="rounded-full border border-white/15 bg-white/5 px-5 py-2 text-xs font-semibold text-white transition hover:border-white/30 hover:bg-white/10"
            >
              Read Manifesto &amp; Guide
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
