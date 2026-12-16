import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpDown,
  Compass,
  Disc3,
  EyeOff,
  Loader2,
  Pause,
  Play,
  Plus,
  SkipBack,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import { BACKGROUND_MODES, useMusic } from '../../context/MusicContext';
import ThemeSwitchPill from '../common/ThemeSwitchPill';

/**
 * Gen-Z Editorial Light Mode Homepage Hero
 * Asymmetric zine poster composition with oversized contrasting typography,
 * cutout album stage, scribbled accents, and direct music exhibition controls.
 */
export default function EditorialHomeHero({
  heroRef,
  heroY,
  heroScale,
  heroOpacity,
  onScrollToCommunity,
}) {
  const {
    sourceMode,
    enterZenMode,
    currentTrack,
    isPlaying,
    isBuffering,
    togglePlay,
    nextTrack,
    prevTrack,
    backgroundMode,
    setBackgroundMode,
    invertedScroll,
    toggleInvertedScroll,
    setQueueOpen,
  } = useMusic();

  const cycleScene = () => {
    const idx = BACKGROUND_MODES.findIndex((m) => m.id === backgroundMode);
    const next = BACKGROUND_MODES[(idx + 1) % BACKGROUND_MODES.length];
    setBackgroundMode(next.id);
  };

  const activeBgLabel =
    BACKGROUND_MODES.find((m) => m.id === backgroundMode)?.label || 'Auto (Zine Collage)';
  const isSpotifySource = sourceMode === 'spotify-sdk' || sourceMode === 'spotify-embed';

  return (
    <section
      ref={heroRef}
      aria-label="FreeWill Gen-Z Editorial Home"
      className="relative flex min-h-screen w-full flex-col justify-between px-4 pb-28 pt-7 sm:px-8 sm:pt-9 lg:px-14"
    >
      {/* Top Editorial Sticker Telemetry & Switchers */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2.5">
        <motion.button
          type="button"
          onClick={() => setQueueOpen(true)}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="pointer-events-auto flex items-center gap-2.5 rounded-full border-2 border-ink bg-butter px-4 py-1.5 text-xs font-bold text-ink shadow-[3px_3px_0px_#171717] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#171717]"
          title="Open Audio & Spotify Deck"
        >
          <span
            className={`h-2.5 w-2.5 rounded-full border border-ink ${isPlaying ? 'animate-pulse' : ''}`}
            style={{ backgroundColor: isSpotifySource ? '#1ed760' : '#E93632' }}
          />
          <span className="font-mono text-[10px] uppercase tracking-[0.16em]">
            {sourceMode === 'spotify-sdk'
              ? 'SPOTIFY'
              : sourceMode === 'spotify-embed'
                ? 'EMBED'
                : 'ON AIR'}{' '}
            // {currentTrack?.title}
          </span>
        </motion.button>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <ThemeSwitchPill compact />

          <button
            type="button"
            onClick={cycleScene}
            className="flex items-center gap-1.5 rounded-full border-2 border-ink bg-offwhite px-3.5 py-1.5 text-[11px] font-bold text-ink shadow-[3px_3px_0px_#171717] transition hover:bg-cream"
          >
            <Sparkles className="h-3.5 w-3.5 text-cobalt" />
            <span>Scene: {activeBgLabel}</span>
          </button>

          <button
            type="button"
            onClick={toggleInvertedScroll}
            className={`flex items-center gap-1.5 rounded-full border-2 border-ink px-3.5 py-1.5 text-[11px] font-bold shadow-[3px_3px_0px_#171717] transition ${
              invertedScroll ? 'bg-cobalt text-offwhite' : 'bg-offwhite text-ink hover:bg-cream'
            }`}
            title="Toggle reversed scroll direction"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            <span>{invertedScroll ? 'Reverse: ON' : 'Reverse: OFF'}</span>
          </button>

          <button
            type="button"
            onClick={enterZenMode}
            className="flex items-center gap-1.5 rounded-full border-2 border-ink bg-tangerine px-3.5 py-1.5 text-[11px] font-bold text-ink shadow-[3px_3px_0px_#171717] transition hover:bg-butter"
            title="Hide UI & explore the full interactive canvas (Z)"
          >
            <EyeOff className="h-3.5 w-3.5" />
            <span>Pure Canvas</span>
          </button>
        </div>
      </div>

      {/* Main Editorial Magazine Spread */}
      <motion.div
        style={{ y: heroY, scale: heroScale, opacity: heroOpacity }}
        className="relative z-10 mx-auto my-auto grid w-full max-w-7xl items-center gap-10 pt-8 lg:grid-cols-12"
      >
        {/* Left: Oversized Mixed Typography + Sticker Labels + CTAs */}
        <div className="relative lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, rotate: -5, y: 12 }}
            animate={{ opacity: 1, rotate: -2.5, y: 0 }}
            transition={{ duration: 0.55 }}
            className="mb-4 inline-flex items-center gap-2 rounded-lg border-2 border-ink bg-cherry px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-offwhite shadow-[4px_4px_0px_#171717]"
          >
            <span>★ MAKE SOME NOISE</span>
            <span className="rounded bg-butter px-1.5 py-0.5 text-[9px] text-ink">VOL. 01</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative font-poster text-[3.3rem] uppercase leading-[0.86] tracking-[-0.015em] sm:text-[4.8rem] lg:text-[5.7rem]"
          >
            <span className="poster-yellow-red-stroke block">CREATE YOUR</span>
            <span className="relative inline-block font-editorial text-[3.2rem] font-bold italic lowercase text-cobalt sm:text-[4.7rem] lg:text-[5.4rem]">
              own world.
              {/* Handwritten cherry-red scribble tag + underline echoing Reference #2 */}
              <span className="pointer-events-none ml-3 inline-block -rotate-6 font-editorial text-2xl font-bold italic text-cherry sm:text-3xl">
                freewill!
              </span>
              <svg
                viewBox="0 0 280 24"
                className="pointer-events-none absolute -bottom-2 left-0 h-5 w-full"
                preserveAspectRatio="none"
              >
                <path
                  d="M4 16 Q 75 4, 145 14 T 276 10"
                  fill="none"
                  stroke="#E93632"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </motion.h1>

          {/* Overlapping Sticker + Pixel Hearts + Tagline Row */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="mt-6 flex flex-wrap items-center gap-3"
          >
            <span className="rounded-xl border-2 border-ink bg-cream px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink shadow-[3px_3px_0px_#171717]">
              NO RULES. JUST CREATIVITY.
            </span>
            <span
              className="inline-flex items-center gap-1 rounded-xl border-2 border-ink bg-offwhite px-3 py-1.5 text-sm leading-none text-cherry shadow-[3px_3px_0px_#171717]"
              aria-hidden="true"
            >
              ♥ ♥ ♥
            </span>
            <p className="max-w-sm rounded-xl border-2 border-ink/20 bg-offwhite/90 px-3 py-1.5 text-xs font-medium leading-snug text-ink/85 backdrop-blur-sm">
              Move your mouse across the canvas to pan the artwork. Built for makers vibing outside
              every template.
            </p>
          </motion.div>

          {/* Action Strip */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16 }}
            className="pointer-events-auto mt-7 flex flex-wrap items-center gap-3"
          >
            <Link
              to="/explore"
              className="group inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-cobalt px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-offwhite shadow-[4px_4px_0px_#171717] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#171717]"
            >
              <Compass className="h-4 w-4" />
              <span>Explore Gallery</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              to="/submit"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-butter px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-ink shadow-[4px_4px_0px_#171717] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-cream hover:shadow-[6px_6px_0px_#171717]"
            >
              <Plus className="h-4 w-4" />
              <span>Share Creation</span>
            </Link>

            <button
              type="button"
              onClick={() => setQueueOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-offwhite px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-ink shadow-[4px_4px_0px_#171717] transition hover:bg-cream"
            >
              <Disc3 className="h-4 w-4 text-cherry" />
              <span>Spotify / Audio</span>
            </button>

            <button
              type="button"
              onClick={onScrollToCommunity}
              className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-ink underline decoration-cherry decoration-2 underline-offset-4 transition hover:text-cobalt"
            >
              {invertedScroll ? 'Scroll Up ↑ Zine' : 'Scroll Down ↓ Zine'}
            </button>
          </motion.div>
        </div>

        {/* Right: Asymmetric Cutout Album Poster + Floating Vinyl & Transport */}
        <motion.div
          initial={{ opacity: 0, y: 20, rotate: 2 }}
          animate={{ opacity: 1, y: 0, rotate: 1.5 }}
          transition={{ duration: 0.7, delay: 0.14 }}
          className="pointer-events-auto relative mx-auto w-full max-w-sm lg:col-span-5"
        >
          {/* Floating decorative sticker top-left */}
          <div className="absolute -left-5 -top-5 z-20 -rotate-12 rounded-full border-2 border-ink bg-butter px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink shadow-[3px_3px_0px_#171717]">
            ★ SOUND EXHIBIT
          </div>

          {/* Protruding spinning vinyl record peeking behind the cutout cover */}
          <div
            className={`pointer-events-none absolute -right-8 top-6 z-0 hidden h-52 w-52 rounded-full border-[3px] border-ink bg-[#171717] shadow-xl sm:flex sm:items-center sm:justify-center ${
              isPlaying ? 'animate-vinyl-slow' : ''
            }`}
          >
            <div className="h-24 w-24 rounded-full border border-white/15" />
            <div className="absolute h-14 w-14 rounded-full border-2 border-ink bg-tangerine" />
            <div className="absolute h-3 w-3 rounded-full bg-offwhite" />
          </div>

          {/* Cutout Artwork Frame */}
          <div className="relative z-10 rounded-[1.75rem] border-[3px] border-ink bg-offwhite p-3.5 shadow-[10px_10px_0px_#171717]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border-2 border-ink bg-ink">
              <img
                src={currentTrack?.coverImage}
                alt={currentTrack?.title}
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
              />
              <div className="absolute left-3 top-3 rounded-full border-2 border-ink bg-offwhite px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-ink">
                {currentTrack?.mood || '86 BPM // FLOW'}
              </div>
              {/* Giant overlapping track title banner */}
              <div className="absolute inset-x-3 bottom-3 rounded-xl border-2 border-ink bg-butter/95 px-3 py-2 shadow-[3px_3px_0px_#171717]">
                <p className="truncate font-poster text-xl uppercase leading-none tracking-tight text-ink">
                  {currentTrack?.title}
                </p>
                <p className="mt-0.5 truncate font-editorial text-xs italic text-ink/80">
                  by {currentTrack?.artist}
                </p>
              </div>
            </div>

            {/* Floating Exhibition Transport Strip */}
            <div className="mt-3.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={prevTrack}
                  aria-label="Previous track"
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-cream text-ink shadow-[2px_2px_0px_#171717] transition hover:bg-butter"
                >
                  <SkipBack className="h-4 w-4" />
                </button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-ink bg-cherry text-offwhite shadow-[3px_3px_0px_#171717] transition hover:bg-tangerine hover:text-ink"
                >
                  {isBuffering ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : isPlaying ? (
                    <Pause className="h-4 w-4 fill-current" />
                  ) : (
                    <Play className="ml-0.5 h-4 w-4 fill-current" />
                  )}
                </motion.button>

                <button
                  type="button"
                  onClick={nextTrack}
                  aria-label="Next track"
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-cream text-ink shadow-[2px_2px_0px_#171717] transition hover:bg-butter"
                >
                  <SkipForward className="h-4 w-4" />
                </button>
              </div>

              <Link
                to="/music"
                className="rounded-full border-2 border-ink bg-ink px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-butter transition hover:bg-cobalt hover:text-offwhite"
              >
                Studio Stage →
              </Link>
            </div>
          </div>
        </motion.div>
      </motion.div>

      <div className="h-8" />
    </section>
  );
}
