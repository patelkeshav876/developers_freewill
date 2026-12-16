import { AnimatePresence, motion } from 'framer-motion';
import {
  Disc3,
  EyeOff,
  ListMusic,
  Loader2,
  Pause,
  Play,
  Radio,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BACKGROUND_MODES, useMusic } from '../../context/MusicContext';
import { useTheme } from '../../context/ThemeContext';
import { formatTime } from '../../music/timeFormat';
import ThemeSwitchPill from '../common/ThemeSwitchPill';
import AudioVisualizer from './AudioVisualizer';
import QueueDrawer from './QueueDrawer';
import SpotifyConsole from './SpotifyConsole';

/**
 * Dedicated `/music` studio workstation paired with interactive 3D atmospheres.
 * Designed around neutral frosted-glass bezels, protruding vinyl sleeve motion,
 * serif/sans editorial hierarchy, and unified Local + Spotify playback.
 */
export default function FullScreenPlayer({ showScrollCue = false, onExploreClick }) {
  const { isLight } = useTheme();
  const {
    sourceMode,
    switchSourceMode,
    currentTrack,
    isPlaying,
    isBuffering,
    audioError,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    repeatMode,
    queueOpen,
    backgroundMode,
    analyserRef,
    togglePlay,
    nextTrack,
    prevTrack,
    seekTo,
    setVolumeLevel,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    enterZenMode,
    setQueueOpen,
    setBackgroundMode,
  } = useMusic();

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const effectiveVolume = isMuted ? 0 : volume;
  const isSpotifySource = sourceMode === 'spotify-sdk' || sourceMode === 'spotify-embed';

  const cycleBackgroundMode = () => {
    const idx = BACKGROUND_MODES.findIndex((m) => m.id === backgroundMode);
    const next = BACKGROUND_MODES[(idx + 1) % BACKGROUND_MODES.length];
    setBackgroundMode(next.id);
  };

  const activeBgLabel =
    BACKGROUND_MODES.find((m) => m.id === backgroundMode)?.label || 'Auto (Track Sync)';
  const resolvedScene =
    backgroundMode === 'auto' ? currentTrack?.scene || 'meadow-blush' : backgroundMode;

  const sourceBadge =
    sourceMode === 'spotify-sdk'
      ? 'SPOTIFY CONNECT // SDK'
      : sourceMode === 'spotify-embed'
        ? 'SPOTIFY LINK // EMBED'
        : 'STUDIO AUDIO // LOCAL';

  return (
    <section
      aria-label="FreeWill Studio Deck"
      className="pointer-events-none relative flex min-h-screen w-full flex-col justify-between px-4 pb-8 pt-7 sm:px-8 sm:pt-9 lg:px-14"
    >
      {/* Top Hardware Telemetry & Environment Bar */}
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="pointer-events-auto flex items-center gap-3 rounded-full solid-pill px-4 py-1.5 text-xs text-ivory"
        >
          <span
            className={`h-2 w-2 rounded-full ${isPlaying ? 'animate-pulse' : ''}`}
            style={{
              backgroundColor: isSpotifySource ? '#1ed760' : '#f5f6f8',
              boxShadow: isPlaying
                ? `0 0 12px ${isSpotifySource ? '#1ed760' : 'rgba(255,255,255,0.75)'}`
                : 'none',
            }}
          />
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-white">
            {sourceBadge}
          </span>
          <span className="hidden sm:inline text-white/25">|</span>
          <span className="hidden sm:inline font-serif italic text-sm text-ivory/85">
            {currentTrack?.mood || 'Uninterrupted Flow'}
          </span>
        </motion.div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <ThemeSwitchPill compact />

          <button
            type="button"
            onClick={cycleBackgroundMode}
            className={`solid-pill flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition ${
              isLight ? 'text-ink' : 'text-white hover:border-white/35'
            }`}
            title="Switch interactive 3D background or HD artwork"
          >
            <Sparkles className={`h-3.5 w-3.5 ${isLight ? 'text-cobalt' : 'text-ivory'}`} />
            <span>Atmosphere: {activeBgLabel}</span>
          </button>

          <button
            type="button"
            onClick={enterZenMode}
            className={`solid-pill flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition ${
              isLight ? 'text-ink' : 'text-white hover:border-white/35'
            }`}
            title="Hide UI to admire the full interactive meadow (Z)"
          >
            <EyeOff className="h-3.5 w-3.5" />
            <span>{isLight ? 'Pure Canvas' : 'Pure Meadow'}</span>
          </button>

          <button
            type="button"
            onClick={() => setQueueOpen((prev) => !prev)}
            className={`flex items-center gap-2 rounded-full solid-pill px-4 py-1.5 text-xs font-medium transition lg:hidden ${
              isLight ? 'text-ink' : 'text-white hover:border-white/35'
            }`}
            aria-expanded={queueOpen}
          >
            <ListMusic className="h-3.5 w-3.5" />
            <span>Tracks &amp; Spotify</span>
          </button>
        </div>
      </div>

      {/* Main Studio Stage */}
      <div className="mx-auto my-auto w-full max-w-7xl py-6">
        <div className="grid items-center gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
            {/* LEFT COLUMN: Editorial Vinyl Sleeve + Precision Transport Deck */}
            <div className="flex flex-col items-start">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${sourceMode}-${currentTrack?.id}`}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-auto flex w-full flex-col gap-7 sm:flex-row sm:items-center"
                >
                  {/* Solid Record Sleeve + Sliding Vinyl Platter */}
                  <div className="relative flex shrink-0 items-center pr-12 sm:pr-14">
                    {/* Sliding translucent vinyl disc peeking behind sleeve */}
                    <div
                      className={`absolute left-12 h-36 w-36 rounded-full border border-white/25 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.22)_0%,rgba(255,255,255,0.06)_22%,rgba(12,13,18,0.88)_24%,rgba(25,27,34,0.92)_60%,rgba(10,11,14,0.95)_100%)] shadow-2xl transition-transform duration-700 sm:left-16 sm:h-44 sm:w-44 ${
                        isPlaying ? 'translate-x-10 animate-vinyl-slow' : 'translate-x-3'
                      }`}
                    >
                      <div className="absolute inset-4 rounded-full border border-white/10" />
                      <div className="absolute inset-8 rounded-full border border-white/10" />
                      <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/50 bg-obsidian" />
                    </div>

                    {/* Solid Record Sleeve */}
                    <div className="relative z-10 h-40 w-40 overflow-hidden rounded-[1.75rem] border border-white/25 bg-[#0e1016] shadow-[0_24px_56px_-12px_rgba(0,0,0,0.85)] sm:h-48 sm:w-48">
                      <img
                        src={currentTrack?.coverImage}
                        alt={`${currentTrack?.title} cover art`}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute bottom-2.5 left-2.5 rounded-full border border-white/20 bg-[#0e1016] px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-ivory">
                        {isSpotifySource ? 'Spotify' : 'Studio'}
                      </span>
                    </div>
                  </div>

                  {/* Editorial Track Lockup */}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`font-mono text-[10px] font-bold uppercase tracking-[0.22em] ${
                        isLight ? 'text-cobalt' : 'text-ivory/65'
                      }`}
                    >
                      {currentTrack?.album || 'FreeWill Session'}
                    </p>
                    <h1
                      className={`mt-1.5 line-clamp-2 text-3xl font-bold uppercase leading-[0.94] tracking-tight sm:text-4xl ${
                        isLight
                          ? 'font-poster text-ink'
                          : 'font-display text-white drop-shadow-[0_6px_22px_rgba(0,0,0,0.75)]'
                      }`}
                    >
                      {currentTrack?.title}
                    </h1>
                    <p
                      className={`mt-1.5 text-xl italic sm:text-2xl ${
                        isLight
                          ? 'font-editorial font-bold text-cherry'
                          : 'font-serif text-ivory/90 drop-shadow'
                      }`}
                    >
                      {currentTrack?.artist}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      {sourceMode !== 'spotify-sdk' && (
                        <button
                          type="button"
                          onClick={() => switchSourceMode('spotify-sdk')}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
                            isLight
                              ? 'border-2 border-ink bg-butter text-ink shadow-[2px_2px_0px_#171717] hover:bg-cream'
                              : 'border border-white/20 bg-white/[0.06] text-ivory/85 hover:border-white/40 hover:bg-white/[0.12]'
                          }`}
                        >
                          <Disc3 className="h-3 w-3 text-[#1ed760]" />
                          <span>Spotify Account</span>
                        </button>
                      )}
                      {sourceMode !== 'spotify-embed' && (
                        <button
                          type="button"
                          onClick={() => switchSourceMode('spotify-embed')}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
                            isLight
                              ? 'border-2 border-ink bg-offwhite text-ink shadow-[2px_2px_0px_#171717] hover:bg-butter'
                              : 'border border-white/20 bg-white/[0.06] text-ivory/85 hover:border-white/40 hover:bg-white/[0.12]'
                          }`}
                        >
                          <Radio className="h-3 w-3 text-[#1ed760]" />
                          <span>Paste Spotify Link</span>
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Waveform */}
              <div className="mt-6 w-full max-w-xl">
                <AudioVisualizer
                  analyserRef={analyserRef}
                  isPlaying={isPlaying}
                  accentColor={isSpotifySource ? '#1ed760' : '#f5f6f8'}
                  bars={44}
                  height={44}
                />
              </div>

              {/* Liquid Glass Master Transport Deck */}
              <motion.div
                layout
                className="pointer-events-auto mt-4 w-full max-w-xl rounded-[2rem] liquid-glass p-5 sm:p-6"
              >
                {audioError && (
                  <div className="mb-4 rounded-2xl border border-amber-300/30 bg-amber-300/10 px-3.5 py-2 text-xs text-amber-100">
                    {audioError}
                  </div>
                )}

                {/* Scrubber */}
                <div className="mb-4">
                  <div className="relative flex h-5 items-center">
                    <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
                      <div
                        className="h-full rounded-full transition-[width] duration-150"
                        style={{
                          width: `${progress}%`,
                          background: isSpotifySource
                            ? 'linear-gradient(90deg, #1ed760, #ffffff)'
                            : '#ffffff',
                        }}
                      />
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={duration || 100}
                      step={0.5}
                      value={currentTime}
                      onChange={(e) => seekTo(parseFloat(e.target.value))}
                      aria-label="Seek track position"
                      className="freewill-slider absolute inset-0 h-full w-full"
                    />
                  </div>
                  <div className="mt-1 flex justify-between font-mono text-[10px] tracking-wider text-ivory/70">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>

                {/* Controls Row */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={toggleShuffle}
                      aria-label="Toggle shuffle"
                      title="Shuffle (S)"
                      className={`rounded-full p-2.5 transition ${
                        isShuffle
                          ? 'solid-lens text-white'
                          : 'text-ivory/70 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Shuffle className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={cycleRepeat}
                      aria-label={`Repeat mode: ${repeatMode}`}
                      title={`Repeat: ${repeatMode} (R)`}
                      className={`rounded-full p-2.5 transition ${
                        repeatMode !== 'off'
                          ? 'solid-lens text-white'
                          : 'text-ivory/70 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {repeatMode === 'one' ? (
                        <Repeat1 className="h-4 w-4" />
                      ) : (
                        <Repeat className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {/* Center Embossed Spatial Lens Transport */}
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={prevTrack}
                      aria-label="Previous track"
                      title="Previous track (Shift + Left)"
                      className="rounded-full p-2.5 text-ivory/80 transition hover:bg-white/10 hover:text-white active:scale-95"
                    >
                      <SkipBack className="h-5 w-5" />
                    </button>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.06 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={togglePlay}
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                      title="Play / Pause (Space)"
                      className="flex h-14 w-14 items-center justify-center rounded-full solid-lens text-white"
                    >
                      {isBuffering ? (
                        <Loader2 className="h-6 w-6 animate-spin" />
                      ) : isPlaying ? (
                        <Pause className="h-6 w-6 fill-current" />
                      ) : (
                        <Play className="ml-0.5 h-6 w-6 fill-current" />
                      )}
                    </motion.button>

                    <button
                      type="button"
                      onClick={nextTrack}
                      aria-label="Next track"
                      title="Next track (Shift + Right)"
                      className="rounded-full p-2.5 text-ivory/80 transition hover:bg-white/10 hover:text-white active:scale-95"
                    >
                      <SkipForward className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Volume */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={toggleMute}
                      aria-label={isMuted ? 'Unmute' : 'Mute'}
                      title="Mute / Unmute (M)"
                      className="rounded-full p-2 text-ivory/75 transition hover:bg-white/10 hover:text-white"
                    >
                      {isMuted || volume === 0 ? (
                        <VolumeX className="h-4 w-4" />
                      ) : (
                        <Volume2 className="h-4 w-4" />
                      )}
                    </button>
                    <div className="relative flex h-5 w-20 items-center sm:w-24">
                      <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
                        <div
                          className="h-full rounded-full bg-white"
                          style={{ width: `${effectiveVolume * 100}%` }}
                        />
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.01}
                        value={effectiveVolume}
                        onChange={(e) => setVolumeLevel(parseFloat(e.target.value))}
                        aria-label="Volume"
                        className="freewill-slider absolute inset-0 h-full w-full"
                      />
                    </div>
                  </div>
                </div>

                {/* Shortcuts & Interactive Meadow Cue */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 font-mono text-[10px] text-ivory/65">
                  <div className="flex flex-wrap items-center gap-3">
                    <span>[SPACE] Play</span>
                    <span>[M] Mute</span>
                    <span>[Z] Meadow</span>
                  </div>
                  {resolvedScene !== 'artwork' && (
                    <span className="text-ivory/80">
                      {resolvedScene === 'glyph-meadow'
                        ? 'Pointer brushes glyphs • Tap sky/grass'
                        : 'Pointer parts blades in 3D field'}
                    </span>
                  )}
                </div>
              </motion.div>
            </div>

            {/* RIGHT COLUMN: Embedded Unified Studio & Spotify Console */}
            <div className="pointer-events-auto hidden h-[540px] flex-col rounded-[2.25rem] liquid-glass p-5 lg:flex">
              <SpotifyConsole />
            </div>
          </div>
      </div>

      {/* Footer Line */}
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4">
        <p className="hidden font-serif text-base italic text-ivory/75 drop-shadow sm:block">
          &ldquo;A little music. A lot of freedom. Unlimited creativity.&rdquo;
        </p>

        {showScrollCue && (
          <button
            type="button"
            onClick={onExploreClick}
            className="pointer-events-auto mx-auto flex items-center gap-2 rounded-full solid-pill px-4 py-1.5 text-xs font-medium text-white transition hover:border-white/40 sm:mx-0"
          >
            <span>Discover Community Creations</span>
            <span>↓</span>
          </button>
        )}
      </div>

      <QueueDrawer />
    </section>
  );
}
