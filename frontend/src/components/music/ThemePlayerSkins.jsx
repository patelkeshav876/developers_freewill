import { useEffect, useId, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Heart,
  Loader2,
  MoreHorizontal,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { formatTime } from '../../music/timeFormat';

const SYMMETRIC_BAR_WEIGHTS = [0.28, 0.45, 0.68, 0.42, 0.92, 0.58, 1.0, 0.62, 0.88, 0.44, 0.7, 0.46, 0.28];

export function SymmetricalWave({ analyserRef, isPlaying, isLight }) {
  const [levels, setLevels] = useState(SYMMETRIC_BAR_WEIGHTS);

  useEffect(() => {
    if (!isPlaying) {
      setLevels(SYMMETRIC_BAR_WEIGHTS);
      return undefined;
    }

    let rafId;
    let phase = 0;
    const data = analyserRef?.current ? new Uint8Array(analyserRef.current.frequencyBinCount) : null;

    const tick = () => {
      phase += 0.085;
      const analyser = analyserRef?.current;
      if (analyser && data) {
        analyser.getByteFrequencyData(data);
        const next = SYMMETRIC_BAR_WEIGHTS.map((base, idx) => {
          const bin = Math.min(data.length - 1, idx * 2 + 2);
          const v = data[bin] / 255;
          return Math.max(0.22, Math.min(1, base * 0.45 + v * 0.85));
        });
        setLevels(next);
      } else {
        const next = SYMMETRIC_BAR_WEIGHTS.map((base, idx) =>
          Math.max(0.22, Math.min(1, base * (0.65 + 0.35 * Math.sin(phase + idx * 0.7))))
        );
        setLevels(next);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [analyserRef, isPlaying]);

  return (
    <div className="flex h-12 items-center justify-center gap-1.5" aria-hidden="true">
      {levels.map((lvl, idx) => (
        <span
          key={idx}
          className={`w-[3px] rounded-full transition-[height] duration-100 ${
            isLight ? 'bg-ink/75' : 'bg-white/85'
          }`}
          style={{ height: `${Math.round(8 + lvl * 30)}px` }}
        />
      ))}
    </div>
  );
}

/* ── Shared custom SVG floral emblems inspired by the uploaded references ── */

function PinkLotusSvg({ className = 'w-28 h-24', variant = 'bloom' }) {
  if (variant === 'stem') {
    return (
      <svg viewBox="0 0 120 140" className={className} fill="none" aria-hidden="true">
        {/* Graceful criss-cross stems */}
        <path
          d="M52 135 C58 98 78 65 86 24"
          stroke="#6b8e4e"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M62 135 C56 105 42 82 32 58"
          stroke="#7b9f5b"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        {/* Upper Lotus */}
        <g transform="translate(84 22) scale(0.95)">
          <path d="M0 10 C-14 2 -18 -14 -7 -22 C-2 -14 0 -4 0 10Z" fill="#d9467a" />
          <path d="M0 10 C14 2 18 -14 7 -22 C2 -14 0 -4 0 10Z" fill="#e96496" />
          <path d="M0 12 C-9 2 -9 -18 0 -26 C9 -18 9 2 0 12Z" fill="#f79cbb" />
          <path d="M-2 10 C-20 8 -26 -6 -16 -14 C-10 -6 -6 3 -2 10Z" fill="#b92d62" />
          <path d="M2 10 C20 8 26 -6 16 -14 C10 -6 6 3 2 10Z" fill="#c7396e" />
        </g>
        {/* Lower smaller Lotus */}
        <g transform="translate(32 58) scale(0.75) rotate(-14)">
          <path d="M0 10 C-13 2 -16 -13 -6 -20 C-2 -13 0 -4 0 10Z" fill="#d9467a" />
          <path d="M0 10 C13 2 16 -13 6 -20 C2 -13 0 -4 0 10Z" fill="#ec6a9a" />
          <path d="M0 11 C-8 2 -8 -16 0 -24 C8 -16 8 2 0 11Z" fill="#fbc0d4" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 160 120" className={className} fill="none" aria-hidden="true">
      {/* Green calyx / lotus pad behind bloom */}
      <ellipse cx="108" cy="24" rx="18" ry="11" transform="rotate(-12 108 24)" fill="#789c52" />
      <path d="M94 24 C105 22 114 22 124 25" stroke="#537234" strokeWidth="1.5" strokeLinecap="round" />
      {/* Outer petals */}
      <path d="M78 88 C42 94 12 72 8 52 C28 48 54 62 78 88Z" fill="#b42a56" />
      <path d="M82 88 C118 94 148 72 152 52 C132 48 106 62 82 88Z" fill="#c43362" />
      {/* Mid petals */}
      <path d="M78 86 C36 74 20 40 28 24 C48 32 66 56 78 86Z" fill="#df5380" />
      <path d="M82 86 C124 74 140 40 132 24 C112 32 94 56 82 86Z" fill="#eb6792" />
      <path d="M78 84 C52 60 44 26 56 12 C70 24 76 52 78 84Z" fill="#f385a8" />
      <path d="M82 84 C108 60 116 26 104 12 C90 24 84 52 82 84Z" fill="#f79bb9" />
      {/* Center petal */}
      <path d="M80 84 C64 56 64 20 80 6 C96 20 96 56 80 84Z" fill="#fbc2d5" />
      {/* Golden stamens */}
      <ellipse cx="80" cy="48" rx="11" ry="7" fill="#f4b740" />
      <circle cx="75" cy="46" r="2.2" fill="#ffe799" />
      <circle cx="80" cy="44" r="2.2" fill="#ffe799" />
      <circle cx="85" cy="46" r="2.2" fill="#ffe799" />
    </svg>
  );
}

/**
 * Torn Kraft Paper + Lotus Blossoms Player (References 1 & 6)
 * Matched to `lantern-lotus` background scene and gallery cards.
 */
export function TornKraftLotusPlayer({
  currentTrack,
  isPlaying,
  isBuffering,
  currentTime,
  duration,
  isShuffle,
  repeatMode,
  likedTrack,
  lotusLayout = 'both',
  onToggleLike,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onToggleShuffle,
  onCycleRepeat,
  onOpenQueue,
}) {
  const clipId = useId();
  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="relative mx-auto w-full max-w-[400px] select-none px-4 py-7 sm:px-6">
      {/* Hidden SVG clipPath defining torn organic deckle edges top and bottom */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d="M0.01,0.06 L0.05,0.02 L0.11,0.07 L0.17,0.01 L0.23,0.05 L0.29,0.02 L0.36,0.07 L0.42,0.02 L0.49,0.06 L0.55,0.01 L0.62,0.06 L0.68,0.03 L0.75,0.07 L0.82,0.02 L0.88,0.06 L0.94,0.02 L0.99,0.06 L0.99,0.93 L0.95,0.97 L0.89,0.92 L0.83,0.98 L0.77,0.93 L0.70,0.97 L0.63,0.92 L0.56,0.98 L0.49,0.93 L0.42,0.98 L0.35,0.92 L0.28,0.97 L0.21,0.93 L0.14,0.98 L0.07,0.93 L0.01,0.96 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Bottom-left Blooming Pink Lotus (always visible on mobile & desktop) */}
      <motion.div
        animate={{ y: isPlaying ? [0, -4, 0] : 0, rotate: isPlaying ? [-2, 1, -2] : 0 }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className={`pointer-events-none absolute z-20 ${
          lotusLayout === 'left'
            ? '-left-3 top-0 sm:-left-9 sm:top-2'
            : '-bottom-2 -left-2 sm:-bottom-4 sm:-left-7'
        }`}
      >
        <PinkLotusSvg className="h-24 w-32 drop-shadow-[0_12px_18px_rgba(0,0,0,0.55)] sm:h-28 sm:w-36" />
      </motion.div>

      {/* Top-right Stemmed Twin Lotus */}
      {lotusLayout === 'both' && (
        <motion.div
          animate={{ y: isPlaying ? [0, -3, 0] : 0 }}
          transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -right-2 -top-4 z-20 sm:-right-6 sm:-top-7"
        >
          <PinkLotusSvg variant="stem" className="h-24 w-20 drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)] sm:h-28 sm:w-24" />
        </motion.div>
      )}

      {/* Torn Kraft Paper Note Card */}
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45 }}
        className={`relative z-10 drop-shadow-[0_22px_38px_rgba(0,0,0,0.6)] ${
          lotusLayout === 'left' ? 'mt-8 sm:ml-10' : ''
        }`}
      >
        <div
          style={{ clipPath: `url(#${clipId})` }}
          className="kraft-paper-texture px-6 pb-8 pt-7 text-[#181512] sm:px-7"
        >
          {/* Top Row: Heart Like + Track Stamp + More Dots */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onToggleLike}
              aria-label="Favorite track"
              className="rounded-full p-1 text-[#181512] transition hover:scale-110"
            >
              <Heart
                className={`h-5 w-5 ${
                  likedTrack ? 'fill-[#cf3463] text-[#cf3463]' : 'stroke-[1.7]'
                }`}
              />
            </button>

            <div className="min-w-0 flex-1 text-center">
              <p className="truncate font-serif text-sm font-semibold tracking-tight text-[#1e1915]">
                {currentTrack?.title}
              </p>
              <p className="truncate font-mono text-[10px] uppercase tracking-[0.16em] text-[#4e4236]">
                {currentTrack?.artist}
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenQueue}
              aria-label="Open playlist console"
              className="rounded-full p-1 text-[#181512] transition hover:bg-black/10"
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>

          {/* Hairline Scrubber */}
          <div className="mt-6">
            <div className="relative flex h-4 items-center">
              <div className="h-[2px] w-full rounded-full bg-[#181512]/25">
                <div
                  className="h-full rounded-full bg-[#181512]"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div
                className="pointer-events-none absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#181512] shadow"
                style={{ left: `${progress}%` }}
              />
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={0.5}
                value={currentTime}
                onChange={(e) => onSeek(parseFloat(e.target.value))}
                aria-label="Seek track position"
                className="freewill-slider absolute inset-0 h-full w-full opacity-0"
              />
            </div>
            <div className="mt-1 flex justify-between font-mono text-[10px] font-bold text-[#2b241d]">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Ink Transport Controls (Shuffle · Prev · Circled Pause/Play · Next · Repeat) */}
          <div className="mt-4 flex items-center justify-between px-2">
            <button
              type="button"
              onClick={onToggleShuffle}
              aria-label="Toggle shuffle"
              className={`rounded-full p-2 transition ${
                isShuffle ? 'bg-[#181512] text-[#e7d6c3]' : 'text-[#181512]/75 hover:text-[#181512]'
              }`}
            >
              <Shuffle className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous track"
              className="rounded-full p-2 text-[#181512] transition hover:scale-110"
            >
              <SkipBack className="h-5 w-5 fill-current" />
            </button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.07 }}
              whileTap={{ scale: 0.94 }}
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="flex h-12 w-12 items-center justify-center rounded-full border-[1.8px] border-[#181512] bg-transparent text-[#181512] transition hover:bg-[#181512] hover:text-[#e7d6c3]"
            >
              {isBuffering ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="ml-0.5 h-5 w-5 fill-current" />
              )}
            </motion.button>

            <button
              type="button"
              onClick={onNext}
              aria-label="Next track"
              className="rounded-full p-2 text-[#181512] transition hover:scale-110"
            >
              <SkipForward className="h-5 w-5 fill-current" />
            </button>

            <button
              type="button"
              onClick={onCycleRepeat}
              aria-label={`Repeat: ${repeatMode}`}
              className={`rounded-full p-2 transition ${
                repeatMode !== 'off'
                  ? 'bg-[#181512] text-[#e7d6c3]'
                  : 'text-[#181512]/75 hover:text-[#181512]'
              }`}
            >
              {repeatMode === 'one' ? (
                <Repeat1 className="h-4 w-4" />
              ) : (
                <Repeat className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/**
 * Retro Tangerine & Cream Cassette Tape with Blooming Wildflowers (Reference 4)
 * Matched to `meadow-blush` and `butterfly-drift` scenes.
 */
export function BloomingCassettePlayer({
  currentTrack,
  isPlaying,
  isBuffering,
  currentTime,
  duration,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
}) {
  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="relative mx-auto flex w-full max-w-[440px] flex-col items-center select-none pt-14 pb-4">
      {/* Top Wildflowers Blooming Out of the Cassette */}
      <svg
        viewBox="0 0 380 155"
        className="pointer-events-none -mb-8 z-20 w-[330px] sm:w-[370px] drop-shadow-[0_10px_14px_rgba(0,0,0,0.4)]"
        fill="none"
        aria-hidden="true"
      >
        {/* Foliage stems */}
        <path d="M115 148 C102 105 84 82 70 42" stroke="#4f7b40" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M150 148 C144 102 146 72 135 38" stroke="#5b8d4b" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M192 148 C194 98 190 54 185 18" stroke="#46753b" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M235 148 C242 100 256 76 278 44" stroke="#5c8e4b" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M275 145 C295 118 320 105 338 88" stroke="#4f7b40" strokeWidth="3" strokeLinecap="round" />
        <path d="M90 148 C72 126 52 118 35 104" stroke="#46753b" strokeWidth="3" strokeLinecap="round" />

        {/* Coral Red Cosmos Left */}
        <g transform="translate(70 42)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <ellipse
              key={a}
              cx="0"
              cy="-14"
              rx="8"
              ry="13"
              transform={`rotate(${a})`}
              fill="#e45848"
              stroke="#171717"
              strokeWidth="1.5"
            />
          ))}
          <circle r="7" fill="#f6c746" stroke="#171717" strokeWidth="1.5" />
        </g>

        {/* Cream & Lavender Wildflowers */}
        <g transform="translate(135 44)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <ellipse
              key={a}
              cx="0"
              cy="-12"
              rx="6.5"
              ry="11"
              transform={`rotate(${a})`}
              fill="#7c56b8"
              stroke="#171717"
              strokeWidth="1.5"
            />
          ))}
          <circle r="6" fill="#f7cf54" stroke="#171717" strokeWidth="1.5" />
        </g>

        {/* Tall Sky-Blue Spike */}
        <g transform="translate(185 26)">
          {[-12, 0, 12].map((y, idx) => (
            <circle key={idx} cx={idx % 2 ? -4 : 4} cy={y} r="6" fill="#82aee6" stroke="#171717" strokeWidth="1.4" />
          ))}
        </g>

        {/* Orange Poppy Right */}
        <g transform="translate(278 44)">
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse
              key={a}
              cx="0"
              cy="-14"
              rx="10"
              ry="14"
              transform={`rotate(${a})`}
              fill="#f17b24"
              stroke="#171717"
              strokeWidth="1.6"
            />
          ))}
          <circle r="7" fill="#3a281d" stroke="#171717" strokeWidth="1.5" />
        </g>

        {/* Blush Pink Daisy Foreground */}
        <g transform="translate(216 96)">
          {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((a) => (
            <ellipse
              key={a}
              cx="0"
              cy="-13"
              rx="5.5"
              ry="12"
              transform={`rotate(${a})`}
              fill="#f69cb0"
              stroke="#171717"
              strokeWidth="1.4"
            />
          ))}
          <circle r="6.5" fill="#f29b29" stroke="#171717" strokeWidth="1.5" />
        </g>

        {/* Buttercup Yellow + Cream Blossoms */}
        <g transform="translate(116 116)">
          {[0, 51, 102, 153, 204, 255, 306].map((a) => (
            <ellipse
              key={a}
              cx="0"
              cy="-14"
              rx="7"
              ry="13"
              transform={`rotate(${a})`}
              fill="#e44225"
              stroke="#171717"
              strokeWidth="1.5"
            />
          ))}
          <circle r="7" fill="#f7c83e" stroke="#171717" strokeWidth="1.5" />
        </g>
        <g transform="translate(328 96)">
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse
              key={a}
              cx="0"
              cy="-10"
              rx="5.5"
              ry="9"
              transform={`rotate(${a})`}
              fill="#f7c63d"
              stroke="#171717"
              strokeWidth="1.4"
            />
          ))}
          <circle r="5" fill="#4f3723" />
        </g>
        <g transform="translate(46 112)">
          {[0, 51, 102, 153, 204, 255, 306].map((a) => (
            <ellipse
              key={a}
              cx="0"
              cy="-10"
              rx="6"
              ry="9.5"
              transform={`rotate(${a})`}
              fill="#f5ecd6"
              stroke="#171717"
              strokeWidth="1.4"
            />
          ))}
          <circle r="5" fill="#eb9d2e" />
        </g>
      </svg>

      {/* Main Retro Cassette Shell */}
      <motion.div
        whileHover={{ y: -3 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        className="relative z-10 w-full max-w-[390px] rounded-[1.55rem] border-[3px] border-[#171717] bg-[#2c2c30] p-3.5 shadow-[0_22px_50px_rgba(0,0,0,0.6)]"
      >
        {/* Inner Tangerine + Cream Label */}
        <div className="relative overflow-hidden rounded-[1.05rem] border-2 border-[#171717] bg-[#f1e5ca] px-4 py-4">
          {/* Tangerine Top Stripe */}
          <div className="mb-3 flex items-center justify-between rounded-lg border-2 border-[#171717] bg-[#e9582e] px-3 py-1.5 text-[#171717]">
            <span className="rounded bg-[#171717] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#f1e5ca]">
              SIDE A
            </span>
            <span className="max-w-[190px] truncate font-poster text-sm font-bold uppercase tracking-wide">
              {currentTrack?.title}
            </span>
            <span className="font-mono text-[10px] font-bold">90</span>
          </div>

          {/* Center Cassette Window with Spinning Cog Reels */}
          <div className="mx-auto flex h-20 w-[86%] items-center justify-between rounded-2xl border-[2.5px] border-[#171717] bg-[#302c2a] px-4 shadow-inner">
            {/* Left Tape Reel */}
            <button
              type="button"
              onClick={onPrev}
              title="Previous track"
              aria-label="Previous track reel"
              className="group relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#171717] bg-[#f1e5ca]"
            >
              <div
                className="animate-vinyl-slow flex h-9 w-9 items-center justify-center rounded-full border border-dashed border-[#171717]"
                style={{ animationPlayState: isPlaying ? 'running' : 'paused', animationDuration: '4s' }}
              >
                <span className="h-3.5 w-3.5 rounded-full bg-[#171717]" />
              </div>
            </button>

            {/* Tape Spool Window */}
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause cassette' : 'Play cassette'}
              className="flex h-11 w-24 items-center justify-center rounded-lg border border-white/15 bg-[#1b1817] text-[#f1e5ca] transition hover:border-[#e9582e]"
            >
              {isBuffering ? (
                <Loader2 className="h-5 w-5 animate-spin text-[#e9582e]" />
              ) : isPlaying ? (
                <Pause className="h-5 w-5 fill-current text-[#e9582e]" />
              ) : (
                <Play className="ml-0.5 h-5 w-5 fill-current text-[#f1e5ca]" />
              )}
            </button>

            {/* Right Tape Reel */}
            <button
              type="button"
              onClick={onNext}
              title="Next track"
              aria-label="Next track reel"
              className="group relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#171717] bg-[#f1e5ca]"
            >
              <div
                className="animate-vinyl-slow flex h-9 w-9 items-center justify-center rounded-full border border-dashed border-[#171717]"
                style={{ animationPlayState: isPlaying ? 'running' : 'paused', animationDuration: '4s' }}
              >
                <span className="h-3.5 w-3.5 rounded-full bg-[#171717]" />
              </div>
            </button>
          </div>

          {/* Cream Bottom Ruled Lines + Scrubber */}
          <div className="mt-3 space-y-1.5 border-t border-[#171717]/25 pt-2.5 text-[#171717]">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="truncate font-editorial italic">{currentTrack?.artist}</span>
              <span className="font-mono text-[10px]">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
            <div className="relative flex h-3 items-center">
              <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#171717]/20">
                <div className="h-full bg-[#e9582e]" style={{ width: `${progress}%` }} />
              </div>
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={0.5}
                value={currentTime}
                onChange={(e) => onSeek(parseFloat(e.target.value))}
                aria-label="Seek cassette progress"
                className="freewill-slider absolute inset-0 h-full w-full"
              />
            </div>
          </div>
        </div>

        {/* Classic Trapezoid Bottom Cassette Head Housing */}
        <div className="mx-auto mt-2.5 flex h-6 w-[74%] items-center justify-around rounded-t-xl border-2 border-[#171717] bg-[#202024] px-4">
          <span className="h-2 w-2 rounded-full bg-[#e9582e]" />
          <span className="h-2.5 w-4 rounded-sm bg-[#111]" />
          <span className="h-2.5 w-4 rounded-sm bg-[#111]" />
          <span className="h-2 w-2 rounded-full bg-[#f1e5ca]" />
        </div>
      </motion.div>
    </div>
  );
}

/**
 * Botanical Vinyl Overlays (References 2 & 3)
 * Rendered cleanly around the spinning platter inside FullScreenPlayer.jsx.
 */
export function BotanicalVinylOverlay({ variant = 'vine', currentTrack }) {
  if (variant === 'daisy') {
    return (
      <>
        {/* Painted White Daisies on Black Vinyl */}
        <svg viewBox="0 0 200 200" className="pointer-events-none absolute inset-0 z-10 h-full w-full" fill="none" aria-hidden="true">
          {/* Stems */}
          <path d="M72 192 C70 150 64 112 58 64" stroke="#6f8746" strokeWidth="1.6" opacity="0.85" />
          <path d="M148 188 C154 148 158 106 154 70" stroke="#6f8746" strokeWidth="1.6" opacity="0.85" />
          {/* Top-left large Daisy */}
          {[
            [56, 38, 0.95],
            [34, 96, 0.85],
            [42, 134, 0.7],
            [130, 26, 0.58],
            [138, 48, 0.68],
            [162, 62, 0.88],
          ].map(([cx, cy, s], idx) => (
            <g key={idx} transform={`translate(${cx} ${cy}) scale(${s})`}>
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => (
                <ellipse
                  key={a}
                  cx="0"
                  cy="-12"
                  rx="2.6"
                  ry="9.5"
                  transform={`rotate(${a})`}
                  fill="#f4f2ec"
                  opacity="0.93"
                />
              ))}
              <circle r="4.8" fill="#d99f2c" />
            </g>
          ))}
        </svg>

        {/* Vintage Cream Typographic Record Label Ring */}
        <div className="pointer-events-none absolute z-10 flex h-[56%] w-[56%] flex-col items-center justify-between rounded-full border border-[#8e7a52]/60 bg-[#dac79b] p-2.5 text-center text-[#241c13] shadow-[0_0_24px_rgba(0,0,0,0.7)]">
          <div className="mt-1">
            <p className="font-mono text-[6px] font-bold uppercase tracking-[0.2em] text-[#4d3f2b]">
              FREEWILL RECORDS
            </p>
            <p className="max-w-[95px] truncate font-serif text-[8px] font-bold leading-tight">
              {currentTrack?.title}
            </p>
          </div>
          <div className="h-[52%] w-[52%] overflow-hidden rounded-full border border-[#241c13]/40">
            <img
              src={currentTrack?.coverImage}
              alt={currentTrack?.title}
              className="h-full w-full object-cover"
            />
          </div>
          <p className="mb-0.5 max-w-[95px] truncate font-mono text-[6px] font-semibold uppercase tracking-wider text-[#3b2f20]">
            {currentTrack?.artist}
          </p>
        </div>
      </>
    );
  }

  // Vine & White Blossoms (Reference 2)
  return (
    <svg viewBox="0 0 200 200" className="pointer-events-none absolute inset-0 z-20 h-full w-full" fill="none" aria-hidden="true">
      {/* Winding emerald vine wreath */}
      <path
        d="M114 14 C162 24 184 72 174 118 C164 166 112 192 64 176 C22 162 12 106 34 62 C52 28 84 18 114 14Z"
        stroke="#4f8335"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.9"
      />
      {/* Leaves */}
      {[
        [72, 28, -28],
        [142, 34, 38],
        [176, 86, 82],
        [156, 152, 134],
        [98, 178, 175],
        [44, 158, -135],
        [24, 98, -82],
        [46, 48, -42],
      ].map(([x, y, rot], idx) => (
        <ellipse
          key={idx}
          cx={x}
          cy={y}
          rx="8"
          ry="4"
          transform={`rotate(${rot} ${x} ${y})`}
          fill={idx % 2 === 0 ? '#6aa046' : '#3d6d28'}
        />
      ))}
      {/* Painted 5-petal white gardenias */}
      {[
        [118, 28, 1],
        [74, 46, 0.78],
        [32, 132, 0.85],
        [140, 132, 0.92],
        [116, 172, 0.95],
        [74, 166, 0.82],
      ].map(([cx, cy, s], idx) => (
        <g key={idx} transform={`translate(${cx} ${cy}) scale(${s})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse
              key={a}
              cx="0"
              cy="-8.5"
              rx="4.8"
              ry="7.5"
              transform={`rotate(${a})`}
              fill="#f8f8f5"
            />
          ))}
          <circle r="3" fill="#c9ae58" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Pressed Flowers Crowning Warm Taupe Card + Bottom Barcode Waveform Pill (Reference 7)
 * Matched to `artwork` / studio aesthetic.
 */
export function PressedFlowerTaupePlayer({
  currentTrack,
  isPlaying,
  isBuffering,
  currentTime,
  duration,
  isShuffle,
  repeatMode,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onToggleShuffle,
  onCycleRepeat,
  SymmetricalWaveComponent,
  analyserRef,
}) {
  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="relative mx-auto w-full max-w-[390px] select-none pt-24 pb-8">
      {/* Overlapping Layered Pressed Botanical Blossoms Crowning Top Edge */}
      <svg
        viewBox="0 0 360 210"
        className="pointer-events-none absolute left-1/2 top-0 z-20 w-[335px] -translate-x-1/2 drop-shadow-[0_14px_20px_rgba(0,0,0,0.45)] sm:w-[360px]"
        fill="none"
        aria-hidden="true"
      >
        {/* Top Bronze Bloom */}
        <g transform="translate(198 38)">
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx="0" cy="-26" rx="16" ry="26" transform={`rotate(${a})`} fill="#733922" opacity="0.92" />
          ))}
          <circle r="8" fill="#dfb37b" />
        </g>

        {/* Left Copper Pressed Iris */}
        <g transform="translate(86 82) rotate(-18)">
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx="0" cy="-30" rx="18" ry="30" transform={`rotate(${a})`} fill="#8b664b" opacity="0.94" />
          ))}
          <circle r="9" fill="#d9bc92" />
        </g>

        {/* Right Sepia Wild Blossom */}
        <g transform="translate(278 118) rotate(16)">
          {[0, 51, 102, 153, 204, 255, 306].map((a) => (
            <ellipse key={a} cx="0" cy="-24" rx="14" ry="24" transform={`rotate(${a})`} fill="#957a62" opacity="0.9" />
          ))}
          <circle r="7" fill="#4f3723" />
        </g>

        {/* Hero Cream Peony Center */}
        <g transform="translate(178 92)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <ellipse key={a} cx="0" cy="-34" rx="22" ry="34" transform={`rotate(${a})`} fill="#f5efe6" />
          ))}
          {[22, 67, 112, 157, 202, 247, 292, 337].map((a) => (
            <ellipse key={a} cx="0" cy="-22" rx="15" ry="24" transform={`rotate(${a})`} fill="#eae1d3" />
          ))}
          <circle r="16" fill="#d89236" />
          <circle r="8" fill="#6b4018" />
        </g>
      </svg>

      {/* Main Warm Taupe Player Body */}
      <div className="relative z-10 rounded-[2.2rem] bg-[#8e6f56] px-7 pb-12 pt-32 text-[#17120e] shadow-[0_26px_60px_rgba(0,0,0,0.55)]">
        <div className="text-center">
          <h3 className="truncate font-serif text-lg font-bold text-[#140f0b]">
            {currentTrack?.title}
          </h3>
          <p className="truncate font-mono text-[11px] uppercase tracking-[0.16em] text-[#2a1f17]/75">
            {currentTrack?.artist}
          </p>
        </div>

        {/* Scrubber */}
        <div className="mt-4">
          <div className="relative flex h-4 items-center">
            <div className="h-[2.5px] w-full rounded-full bg-[#17120e]/25">
              <div className="h-full rounded-full bg-[#17120e]" style={{ width: `${progress}%` }} />
            </div>
            <div
              className="pointer-events-none absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#17120e]"
              style={{ left: `${progress}%` }}
            />
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.5}
              value={currentTime}
              onChange={(e) => onSeek(parseFloat(e.target.value))}
              aria-label="Seek track position"
              className="freewill-slider absolute inset-0 h-full w-full opacity-0"
            />
          </div>
          <div className="mt-1 flex justify-between font-mono text-[10px] font-bold text-[#1d1610]">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="mt-4 flex items-center justify-between px-2">
          <button
            type="button"
            onClick={onToggleShuffle}
            aria-label="Toggle shuffle"
            className={`rounded-full p-2 transition ${
              isShuffle ? 'bg-[#17120e] text-[#f5efe6]' : 'text-[#17120e]/80 hover:text-[#17120e]'
            }`}
          >
            <Shuffle className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous track"
            className="rounded-full p-2 text-[#17120e] transition hover:scale-110"
          >
            <SkipBack className="h-5 w-5 fill-current" />
          </button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.94 }}
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#17120e] text-[#17120e] transition hover:bg-[#17120e] hover:text-[#f5efe6]"
          >
            {isBuffering ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : isPlaying ? (
              <Pause className="h-6 w-6 fill-current" />
            ) : (
              <Play className="ml-0.5 h-6 w-6 fill-current" />
            )}
          </motion.button>

          <button
            type="button"
            onClick={onNext}
            aria-label="Next track"
            className="rounded-full p-2 text-[#17120e] transition hover:scale-110"
          >
            <SkipForward className="h-5 w-5 fill-current" />
          </button>

          <button
            type="button"
            onClick={onCycleRepeat}
            aria-label={`Repeat: ${repeatMode}`}
            className={`rounded-full p-2 transition ${
              repeatMode !== 'off'
                ? 'bg-[#17120e] text-[#f5efe6]'
                : 'text-[#17120e]/80 hover:text-[#17120e]'
            }`}
          >
            {repeatMode === 'one' ? (
              <Repeat1 className="h-4 w-4" />
            ) : (
              <Repeat className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Bottom Tan Pill with Audio Disc Badge + Symmetrical Waveform Barcode */}
      <div className="relative z-20 mx-auto -mt-7 flex w-[84%] items-center justify-between gap-3 rounded-xl bg-[#b99272] px-4 py-2.5 shadow-[0_14px_26px_rgba(0,0,0,0.45)]">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#17120e] text-[#b99272]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true">
            <path d="M5 9.5C9.5 8 15 8.5 19 10.5" />
            <path d="M6.5 13C10.2 12 14.3 12.3 17.5 13.8" />
            <path d="M8 16.5C10.8 15.8 13.5 16 15.8 17" />
          </svg>
        </div>

        <div className="flex-1 overflow-hidden">
          {SymmetricalWaveComponent ? (
            <SymmetricalWaveComponent analyserRef={analyserRef} isPlaying={isPlaying} isLight={true} />
          ) : (
            <SymmetricalWave analyserRef={analyserRef} isPlaying={isPlaying} isLight={true} />
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Interactive standalone Picture-Disc Vinyl Player for References 2 (Vine) & 3 (Daisy)
 * Spin-syncs directly to shared `isPlaying` state and toggles playback on click.
 */
export function BotanicalPictureDisc({ variant = 'vine', currentTrack, isPlaying, onTogglePlay }) {
  return (
    <button
      type="button"
      onClick={onTogglePlay}
      aria-label={isPlaying ? `Pause ${variant} vinyl` : `Spin ${variant} vinyl`}
      className="group relative mx-auto flex aspect-square w-full max-w-[290px] items-center justify-center rounded-full bg-[#0c0d10] shadow-[inset_0_4px_14px_rgba(255,255,255,0.14),0_22px_48px_rgba(0,0,0,0.6)] ring-4 ring-black/25 transition hover:scale-[1.02] focus:outline-none sm:max-w-[315px]"
    >
      <div
        className="animate-vinyl-slow relative flex h-full w-full items-center justify-center rounded-full"
        style={{ animationPlayState: isPlaying ? 'running' : 'paused' }}
      >
        {/* Concentric Vinyl Grooves */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'repeating-radial-gradient(circle at center, #0d0e11 0px, #0d0e11 3px, #1d2026 4px, #0b0c0f 6px)',
          }}
        />
        {/* Specular Vinyl Light Cones */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full opacity-35"
          style={{
            background:
              'conic-gradient(from 35deg, transparent 0deg, rgba(255,255,255,0.35) 28deg, transparent 62deg, transparent 180deg, rgba(255,255,255,0.28) 210deg, transparent 245deg)',
          }}
        />

        <BotanicalVinylOverlay variant={variant} currentTrack={currentTrack} />

        {variant !== 'daisy' && (
          <div className="relative z-10 h-[46%] w-[46%] overflow-hidden rounded-full border-2 border-[#6da149] ring-4 ring-[#2e4c21]/70 shadow-[0_0_24px_rgba(0,0,0,0.75)]">
            <img
              src={currentTrack?.coverImage}
              alt={`${currentTrack?.title} botanical vinyl label`}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        {/* Brushed Center Spindle Pin */}
        <div className="absolute z-30 h-4 w-4 rounded-full border border-black/60 bg-[radial-gradient(circle_at_35%_35%,#ffffff,#8f949e)] shadow" />
      </div>
    </button>
  );
}
