import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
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
      className="relative flex min-h-screen w-full flex-col justify-between px-4 pb-28 pt-20 sm:px-8 sm:pt-24 lg:px-14"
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
        className="relative z-10 mx-auto my-auto grid w-full max-w-7xl items-center gap-10 pt-6 lg:grid-cols-12"
      >
        {/* Left: Bubbly Cartoon Typography (Screenshot 1) + Retro Dialog Sticker + CTAs */}
        <div className="relative lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center gap-2.5">
            <motion.div
              initial={{ opacity: 0, rotate: -5, y: 10 }}
              animate={{ opacity: 1, rotate: -2, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-lg border-2 border-ink bg-cherry px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-offwhite shadow-[4px_4px_0px_#171717]"
            >
              <span>★ CUSTOMTYPE // FREEWILL</span>
            </motion.div>

            <span className="rounded-lg border-2 border-ink bg-butter px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-ink shadow-[3px_3px_0px_#171717]">
              NO RULES. JUST CODE
            </span>
          </div>

          {/* Bubbly Outline Headline + Comic Halo & Stars echoing Screenshot 1 */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            {/* Floating Gold Halo & 4-Point Comic Star */}
            <svg
              viewBox="0 0 120 44"
              className="pointer-events-none absolute -top-5 left-28 h-8 w-24 opacity-95 sm:left-40"
              aria-hidden="true"
            >
              <ellipse cx="60" cy="22" rx="52" ry="11" fill="none" stroke="#FFF06A" strokeWidth="3.5" />
              <ellipse cx="60" cy="18" rx="46" ry="9" fill="none" stroke="#171717" strokeWidth="1.5" />
            </svg>

            <h1 className="relative font-bubble text-[3.4rem] uppercase leading-[0.88] tracking-wide sm:text-[5rem] lg:text-[6rem]">
              <span className="poster-bubble-sky block">FREEWILL</span>
              <span className="poster-yellow-red-stroke mt-1 block font-poster text-[2.6rem] sm:text-[3.8rem] lg:text-[4.4rem]">
                CREATE WITHOUT LIMITS
              </span>
            </h1>

            {/* Cartoon Yellow Sparkle Star Sticker */}
            <svg
              viewBox="0 0 64 64"
              className="pointer-events-none absolute -right-2 top-6 hidden h-14 w-14 sm:block"
              aria-hidden="true"
            >
              <path
                d="M32 4 L39 24 L60 22 L43 35 L52 56 L32 43 L14 56 L21 35 L4 22 L25 24 Z"
                fill="#FFF06A"
                stroke="#171717"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>

          {/* Retro Y2K System Popup Sticker + Pixel Hearts matching Screenshot 1 */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="mt-5 flex flex-wrap items-center gap-3"
          >
            <div className="pointer-events-auto max-w-xs border-2 border-ink bg-offwhite shadow-[4px_4px_0px_#171717]">
              <div className="flex items-center justify-between border-b-2 border-ink bg-butter px-2.5 py-0.5">
                <div className="flex gap-1">
                  <span className="h-2 w-2 rounded-full border border-ink bg-offwhite" />
                  <span className="h-2 w-2 rounded-full border border-ink bg-offwhite" />
                </div>
                <span className="flex h-3.5 w-3.5 items-center justify-center border border-ink bg-cherry text-[8px] font-bold text-offwhite">
                  ×
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 px-3 py-2 font-mono text-[10.5px] font-semibold text-ink">
                <span>System vibing cleanly. Press play to float.</span>
                <button
                  type="button"
                  onClick={togglePlay}
                  className="shrink-0 border border-ink bg-butter px-2 py-0.5 text-[9px] font-bold uppercase hover:bg-tangerine"
                >
                  {isPlaying ? 'Pause' : 'Next'}
                </button>
              </div>
            </div>

            <span
              className="inline-flex items-center gap-1 rounded-xl border-2 border-ink bg-offwhite px-3 py-1.5 text-sm leading-none text-cherry shadow-[3px_3px_0px_#171717]"
              aria-hidden="true"
            >
              ♥ ♥ ♥
            </span>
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
