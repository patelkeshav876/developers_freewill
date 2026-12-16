import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpDown,
  Compass,
  Disc3,
  EyeOff,
  Plus,
  Sparkles,
} from 'lucide-react';
import { BACKGROUND_MODES, useMusic } from '../context/MusicContext';
import { useCommunity } from '../context/CommunityContext';
import { useTheme } from '../context/ThemeContext';
import ThemeSwitchPill from '../components/common/ThemeSwitchPill';
import EditorialHomeHero from '../components/music/EditorialHomeHero';
import CommunityHeroSection from '../components/community/CommunityHeroSection';
import AboutSection from '../components/community/AboutSection';
import ProjectCard from '../components/community/ProjectCard';
import ProjectDetailModal from '../components/community/ProjectDetailModal';
import LibrarySection from '../components/library/LibrarySection';

export default function HomePage() {
  const { isLight } = useTheme();
  const {
    sourceMode,
    enterZenMode,
    currentTrack,
    isPlaying,
    backgroundMode,
    setBackgroundMode,
    invertedScroll,
    toggleInvertedScroll,
    setQueueOpen,
  } = useMusic();
  const { projects, toggleLike } = useCommunity();

  const heroRef = useRef(null);
  const communityRef = useRef(null);
  const [selectedProject, setSelectedProject] = useState(null);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothProgress = useSpring(heroProgress, { stiffness: 120, damping: 24 });
  const heroY = useTransform(smoothProgress, [0, 1], [0, -110]);
  const heroScale = useTransform(smoothProgress, [0, 1], [1, 0.94]);
  const heroOpacity = useTransform(smoothProgress, [0, 0.72], [1, 0]);
  const marqueeX = useTransform(smoothProgress, [0, 1], ['0%', '-28%']);

  const featuredProjects = [...projects]
    .sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0))
    .slice(0, 3);

  const scrollToCommunity = () => {
    communityRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const cycleScene = () => {
    const idx = BACKGROUND_MODES.findIndex((m) => m.id === backgroundMode);
    const next = BACKGROUND_MODES[(idx + 1) % BACKGROUND_MODES.length];
    setBackgroundMode(next.id);
  };

  const activeBgLabel =
    BACKGROUND_MODES.find((m) => m.id === backgroundMode)?.label || 'Auto (Track Sync)';
  const isSpotifySource = sourceMode === 'spotify-sdk' || sourceMode === 'spotify-embed';

  return (
    <div className="pointer-events-none relative z-10">
      {isLight ? (
        <EditorialHomeHero
          heroRef={heroRef}
          heroY={heroY}
          heroScale={heroScale}
          heroOpacity={heroOpacity}
          onScrollToCommunity={scrollToCommunity}
        />
      ) : (
        /* Unblocked Full-Screen Home Poster Hero over Live 3D Meadow (Preserved Dark Design) */
        <section
          ref={heroRef}
          aria-label="FreeWill Home Experience"
          className="relative flex min-h-screen w-full flex-col justify-between px-4 pb-28 pt-20 sm:px-8 sm:pt-24 lg:px-14"
        >
          {/* Subtle Architectural Grid Framing Lines */}
          <div className="pointer-events-none absolute inset-x-4 bottom-24 top-20 mx-auto max-w-7xl border-x border-white/[0.06] sm:inset-x-8" />

          {/* Top Solid Telemetry & Controls Bar */}
          <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3">
            <motion.button
              type="button"
              onClick={() => setQueueOpen(true)}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="pointer-events-auto flex items-center gap-2.5 rounded-full solid-pill px-4 py-1.5 text-xs text-white transition hover:border-white/35"
              title="Open Audio & Spotify Deck"
            >
              <span
                className={`h-2 w-2 rounded-full ${isPlaying ? 'animate-pulse' : ''}`}
                style={{
                  backgroundColor: isSpotifySource ? '#1ed760' : '#f5f6f8',
                }}
              />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/90">
                {sourceMode === 'spotify-sdk'
                  ? 'SPOTIFY'
                  : sourceMode === 'spotify-embed'
                    ? 'EMBED'
                    : 'STUDIO'}{' '}
                // {currentTrack?.title}
              </span>
            </motion.button>

            <div className="pointer-events-auto flex flex-wrap items-center gap-2">
              <ThemeSwitchPill compact />

              <button
                type="button"
                onClick={cycleScene}
                className="solid-pill flex items-center gap-2 px-4 py-1.5 text-xs font-medium text-white transition hover:border-white/35"
              >
                <Sparkles className="h-3.5 w-3.5 text-ivory" />
                <span>Scene: {activeBgLabel}</span>
              </button>

              <button
                type="button"
                onClick={toggleInvertedScroll}
                className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  invertedScroll
                    ? 'solid-lens text-white'
                    : 'solid-pill text-ivory/80 hover:text-white'
                }`}
                title="Toggle reversed scroll direction"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                <span>{invertedScroll ? 'Reverse Scroll: ON' : 'Reverse Scroll: OFF'}</span>
              </button>

              <button
                type="button"
                onClick={enterZenMode}
                className="solid-pill flex items-center gap-2 px-4 py-1.5 text-xs font-medium text-white transition hover:border-white/35"
                title="Hide UI to admire the full interactive meadow (Z)"
              >
                <EyeOff className="h-3.5 w-3.5" />
                <span>Pure Meadow</span>
              </button>
            </div>
          </div>

          {/* Monumental Condensed Poster Typography + Swiss Index Column */}
          <motion.div
            style={{ y: heroY, scale: heroScale, opacity: heroOpacity }}
            className="relative z-10 mx-auto my-auto grid w-full max-w-7xl gap-8 pt-6 lg:grid-cols-12 lg:items-end"
          >
            {/* Minimal Cute Headline + Right Swiss Index */}
            <div className="lg:col-span-8">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="font-display text-4xl font-bold uppercase leading-[0.9] tracking-[-0.015em] text-white drop-shadow-[0_8px_28px_rgba(0,0,0,0.72)] sm:text-5xl lg:text-[3.5rem]"
              >
                Code Without
                <br />
                Limits. Create
                <br />
                Without Permission
              </motion.h1>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.12 }}
                className="pointer-events-auto mt-6 flex flex-wrap items-center gap-2"
              >
                <Link
                  to="/explore"
                  className="group inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-obsidian shadow-[0_10px_24px_rgba(0,0,0,0.45)] transition hover:bg-ivory"
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>Explore</span>
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  to="/submit"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-[#0e1016] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition hover:border-white/50 hover:bg-[#171a24]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Share</span>
                </Link>

                <button
                  type="button"
                  onClick={() => setQueueOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-[#12151e] px-3.5 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ivory transition hover:border-white/45 hover:text-white"
                >
                  <Disc3 className="h-3.5 w-3.5 text-[#1ed760]" />
                  <span>Spotify / Audio</span>
                </button>
              </motion.div>
            </div>

            {/* Right Compact Index Column */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.18 }}
              className="pointer-events-auto flex flex-col items-start gap-4 border-l border-white/15 pl-4 lg:col-span-4"
            >
              <ul className="space-y-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/85 drop-shadow">
                <li>01 / Full-Screen 3D Audio</li>
                <li>02 / Spotify &amp; Local Deck</li>
                <li>03 / Reader&apos;s Library</li>
                <li>04 / Open Builder Showcase</li>
              </ul>

              <p className="max-w-xs text-xs leading-relaxed text-ivory/85 drop-shadow">
                A little music. A lot of freedom. Unlimited creativity. Built for developers crafting
                outside boundaries.
              </p>

              <button
                type="button"
                onClick={scrollToCommunity}
                className="rounded-md border border-white/25 bg-[#0e1016] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white transition hover:border-white/55 hover:bg-[#161a24]"
              >
                {invertedScroll ? 'Scroll Up ↑ Community' : 'Scroll Down ↓ Explore'}
              </button>
            </motion.div>
          </motion.div>

          <div className="h-10" />
        </section>
      )}

      {/* Below-the-fold Experience: Dual Dark Architectural vs Light Gen-Z Editorial */}
      <div
        ref={communityRef}
        className={`pointer-events-auto relative transition-colors duration-500 ${
          isLight
            ? 'border-t-[3px] border-ink bg-offwhite halftone-paper text-ink'
            : 'border-t border-white/15 bg-[#090a0d]'
        }`}
      >
        {/* Minimal / Editorial Typographic Marquee */}
        <div
          className={`overflow-hidden py-3.5 ${
            isLight
              ? 'border-b-[3px] border-ink bg-butter'
              : 'border-b border-white/15 bg-[#0e1016]'
          }`}
        >
          <motion.div
            style={{ x: marqueeX }}
            className={`flex items-baseline whitespace-nowrap text-xl sm:text-3xl ${
              isLight ? 'text-ink' : 'text-white/25'
            }`}
          >
            <span
              className={`mr-8 font-bold uppercase tracking-tight ${
                isLight ? 'font-poster text-ink' : 'font-display'
              }`}
            >
              {isLight ? 'MAKE SOME NOISE • CREATE YOUR OWN WORLD' : 'LISTEN FREELY • BUILD FREELY'}
            </span>
            <span
              className={`mr-8 italic ${
                isLight ? 'font-editorial font-bold text-cobalt' : 'font-serif text-white/55'
              }`}
            >
              {isLight ? 'let your ideas run wild,' : 'code without limits,'}
            </span>
            <span
              className={`mr-8 font-bold uppercase tracking-tight ${
                isLight ? 'font-poster text-cherry' : 'font-display'
              }`}
            >
              {isLight ? 'NO RULES • JUST CREATIVITY' : 'SHARE FREELY • DISCOVER FREELY'}
            </span>
            <span
              className={`italic ${
                isLight ? 'font-editorial font-bold text-ink' : 'font-serif text-white/55'
              }`}
            >
              create without permission
            </span>
          </motion.div>
        </div>

        <CommunityHeroSection />

        {/* Curated Community Creations Preview */}
        <section className="relative z-10 px-4 pb-8 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6 }}
              className={`mb-8 flex flex-wrap items-end justify-between gap-4 pb-5 ${
                isLight ? 'border-b-2 border-ink' : 'border-b border-white/15'
              }`}
            >
              <div>
                <p
                  className={`font-mono text-[10px] uppercase tracking-[0.22em] ${
                    isLight ? 'font-bold text-cobalt' : 'text-ivory/60'
                  }`}
                >
                  01 // Featured Showcase
                </p>
                <h2
                  className={`mt-1.5 text-3xl font-bold uppercase tracking-tight sm:text-5xl ${
                    isLight ? 'font-poster text-ink' : 'font-display text-white'
                  }`}
                >
                  Built Without{' '}
                  <span
                    className={`font-normal italic lowercase ${
                      isLight ? 'font-editorial font-bold text-cherry' : 'font-serif'
                    }`}
                  >
                    permission
                  </span>
                </h2>
              </div>
              <Link
                to="/explore"
                className={`group inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-wider transition ${
                  isLight
                    ? 'border-2 border-ink bg-butter font-bold text-ink shadow-[3px_3px_0px_#171717] hover:bg-cream'
                    : 'solid-pill text-white hover:border-white/40'
                }`}
              >
                <span>View all {projects.length} projects</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55 }}
              className={
                isLight
                  ? 'grid gap-6 md:grid-cols-12'
                  : 'grid gap-6 md:grid-cols-2 lg:grid-cols-3'
              }
            >
              {featuredProjects.map((project, idx) => (
                <div
                  key={project._id}
                  className={
                    isLight
                      ? idx === 0
                        ? 'md:col-span-6 lg:col-span-5'
                        : idx === 1
                          ? 'md:col-span-6 lg:col-span-4 lg:mt-6'
                          : 'md:col-span-12 lg:col-span-3'
                      : ''
                  }
                >
                  <ProjectCard
                    project={project}
                    onLike={toggleLike}
                    onView={setSelectedProject}
                    variant={isLight && idx === 0 ? 'tall' : 'default'}
                  />
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        <LibrarySection />

        <AboutSection />
      </div>

      <div className="pointer-events-auto">
        <ProjectDetailModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onLike={toggleLike}
        />
      </div>
    </div>
  );
}
