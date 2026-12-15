import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Code2, Compass, Headphones, Share2 } from 'lucide-react';

const FEATURE_BLOCKS = [
  {
    num: '01',
    icon: Headphones,
    title: 'Listen Freely.',
    description:
      'Immerse yourself in local studio sessions, Spotify playlists, and living 3D canvases without visual noise or algorithmic traps.',
  },
  {
    num: '02',
    icon: Code2,
    title: 'Build Freely.',
    description:
      'Ship weird experiments, micro-tools, interactive shaders, and midnight passion projects without needing permission.',
  },
  {
    num: '03',
    icon: Share2,
    title: 'Share Freely.',
    description:
      'Publish your creations with full credit, live links, tech stacks, and repositories to a craft-focused audience.',
  },
  {
    num: '04',
    icon: Compass,
    title: 'Discover Freely.',
    description:
      'Explore what independent developers across the world are creating and connect through pure digital curiosity.',
  },
];

export default function AboutSection({ standalone = false }) {
  return (
    <section
      id="about-freewill"
      className={`relative z-10 px-4 sm:px-8 ${standalone ? 'pb-28 pt-14 sm:pt-16' : 'py-24 sm:py-32'}`}
    >
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="flex flex-col justify-between gap-6 border-b border-white/15 pb-10 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/60">
              03 // Philosophy
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold uppercase leading-[0.95] tracking-tight text-white sm:text-5xl">
              Freedom Is the{' '}
              <span className="font-serif font-normal italic lowercase">best feature.</span>
            </h2>
          </div>

          <p className="max-w-md text-xs leading-relaxed text-ivory/75 sm:text-sm">
            FreeWill was created for people who love building things. No creative boundaries. No
            unnecessary rules. Just music, code, ideas, and a community that celebrates what
            developers create.
          </p>
        </motion.div>

        {/* Architectural 2x2 Frosted Spec Grid */}
        <div className="mt-10 grid overflow-hidden rounded-[2.25rem] liquid-glass sm:grid-cols-2 lg:grid-cols-4">
          {FEATURE_BLOCKS.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: index * 0.06 }}
                className="group flex flex-col justify-between border-b border-white/12 p-7 transition duration-300 hover:bg-white/[0.045] sm:border-r lg:border-b-0 [&:last-child]:border-r-0"
              >
                <div>
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full solid-lens transition-transform duration-300 group-hover:scale-105">
                      <Icon className="h-4 w-4 text-white" />
                    </div>
                    <span className="font-serif text-2xl italic text-white/30 transition group-hover:text-white/70">
                      {item.num}.
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold uppercase tracking-tight text-white">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-ivory/70">{item.description}</p>
                </div>

                <div className="mt-6 h-[1px] w-8 bg-white/25 transition-all duration-300 group-hover:w-full group-hover:bg-white/60" />
              </motion.div>
            );
          })}
        </div>

        {!standalone && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-full solid-pill px-6 py-4 sm:px-8"
          >
            <div>
              <p className="font-display text-lg font-bold uppercase tracking-tight text-white">
                Code Without Limits.{' '}
                <span className="font-serif font-normal italic lowercase text-ivory/85">
                  create without permission.
                </span>
              </p>
              <p className="text-xs text-ivory/65">
                Configure local audio, Spotify playlists, reverse scrolling, and 3D meadow scenes.
              </p>
            </div>
            <Link
              to="/about"
              className="rounded-full solid-lens px-5 py-2 text-xs font-semibold text-white transition hover:border-white/50"
            >
              Read Manifesto &amp; Guide
            </Link>
          </motion.div>
        )}
      </div>
    </section>
  );
}
