import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Code2, Compass, Headphones, Share2 } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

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

const LIGHT_BLOCK_ACCENTS = [
  'bg-butter text-ink',
  'bg-offwhite text-ink',
  'bg-cobalt text-offwhite',
  'bg-cream text-ink',
];

export default function AboutSection({ standalone = false }) {
  const { isLight } = useTheme();

  return (
    <section
      id="about-freewill"
      className={`relative z-10 px-4 sm:px-8 ${
        standalone
          ? `pb-28 pt-14 sm:pt-16 ${isLight ? 'bg-offwhite/92 halftone-paper text-ink' : ''}`
          : 'py-24 sm:py-32'
      }`}
    >
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className={`flex flex-col justify-between gap-6 pb-10 lg:flex-row lg:items-end ${
            isLight ? 'border-b-2 border-ink' : 'border-b border-white/15'
          }`}
        >
          <div className="max-w-2xl">
            <span
              className={`font-mono text-[10px] uppercase tracking-[0.22em] ${
                isLight ? 'font-bold text-cherry' : 'text-ivory/60'
              }`}
            >
              03 // Philosophy
            </span>
            <h2
              className={`mt-2 text-3xl font-bold uppercase leading-[0.95] tracking-tight sm:text-5xl ${
                isLight ? 'font-poster text-ink' : 'font-display text-white'
              }`}
            >
              Freedom Is the{' '}
              <span
                className={`font-normal italic lowercase ${
                  isLight ? 'font-editorial font-bold text-cobalt' : 'font-serif'
                }`}
              >
                best feature.
              </span>
            </h2>
          </div>

          <p
            className={`max-w-md text-xs leading-relaxed sm:text-sm ${
              isLight ? 'font-medium text-ink/80' : 'text-ivory/75'
            }`}
          >
            FreeWill was created for people who love building things. No creative boundaries. No
            unnecessary rules. Just music, code, ideas, and a community that celebrates what
            developers create.
          </p>
        </motion.div>

        {/* Architectural 2x2 Grid */}
        <div
          className={`mt-10 grid overflow-hidden sm:grid-cols-2 lg:grid-cols-4 ${
            isLight
              ? 'rounded-[1.75rem] border-[3px] border-ink shadow-[8px_8px_0px_#171717]'
              : 'rounded-[2.25rem] liquid-glass'
          }`}
        >
          {FEATURE_BLOCKS.map((item, index) => {
            const Icon = item.icon;
            const lightBlock = LIGHT_BLOCK_ACCENTS[index % LIGHT_BLOCK_ACCENTS.length];
            const isCobaltTile = isLight && index === 2;

            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: index * 0.06 }}
                className={`group flex flex-col justify-between p-7 transition duration-300 ${
                  isLight
                    ? `${lightBlock} border-b-2 border-ink sm:border-r-2 lg:border-b-0 [&:last-child]:border-r-0`
                    : 'border-b border-white/12 hover:bg-white/[0.045] sm:border-r lg:border-b-0 [&:last-child]:border-r-0'
                }`}
              >
                <div>
                  <div className="mb-5 flex items-center justify-between">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-105 ${
                        isLight
                          ? isCobaltTile
                            ? 'border-2 border-ink bg-butter text-ink'
                            : 'border-2 border-ink bg-ink text-offwhite'
                          : 'solid-lens'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <span
                      className={`font-serif text-2xl italic transition ${
                        isLight
                          ? isCobaltTile
                            ? 'font-editorial font-bold text-butter/85'
                            : 'font-editorial font-bold text-ink/35 group-hover:text-ink/80'
                          : 'text-white/30 group-hover:text-white/70'
                      }`}
                    >
                      {item.num}.
                    </span>
                  </div>
                  <h3
                    className={`text-xl font-bold uppercase tracking-tight ${
                      isLight
                        ? `font-zine ${isCobaltTile ? 'text-offwhite' : 'text-ink'}`
                        : 'font-display text-white'
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      isLight
                        ? isCobaltTile
                          ? 'text-offwhite/85'
                          : 'text-ink/80'
                        : 'text-ivory/70'
                    }`}
                  >
                    {item.description}
                  </p>
                </div>

                <div
                  className={`mt-6 h-[2px] w-8 transition-all duration-300 group-hover:w-full ${
                    isLight
                      ? isCobaltTile
                        ? 'bg-butter'
                        : 'bg-ink'
                      : 'h-[1px] bg-white/25 group-hover:bg-white/60'
                  }`}
                />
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
            className={`mt-8 flex flex-wrap items-center justify-between gap-4 rounded-full px-6 py-4 sm:px-8 ${
              isLight
                ? 'border-2 border-ink bg-cream text-ink shadow-[5px_5px_0px_#171717]'
                : 'solid-pill'
            }`}
          >
            <div>
              <p
                className={`text-lg font-bold uppercase tracking-tight ${
                  isLight ? 'font-poster text-ink' : 'font-display text-white'
                }`}
              >
                Code Without Limits.{' '}
                <span
                  className={`font-normal italic lowercase ${
                    isLight ? 'font-editorial font-bold text-cherry' : 'font-serif text-ivory/85'
                  }`}
                >
                  create without permission.
                </span>
              </p>
              <p className={`text-xs ${isLight ? 'text-ink/75' : 'text-ivory/65'}`}>
                Configure local audio, Spotify playlists, reverse scrolling, and 3D or zine canvases.
              </p>
            </div>
            <Link
              to="/about"
              className={`rounded-full px-5 py-2 text-xs font-bold transition ${
                isLight
                  ? 'border-2 border-ink bg-cobalt text-offwhite shadow-[3px_3px_0px_#171717] hover:bg-ink'
                  : 'solid-lens font-semibold text-white hover:border-white/50'
              }`}
            >
              Read Manifesto &amp; Guide
            </Link>
          </motion.div>
        )}
      </div>
    </section>
  );
}
