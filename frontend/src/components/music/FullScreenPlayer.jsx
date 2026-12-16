import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BatteryCharging,
  ChevronDown,
  Disc3,
  EyeOff,
  Headphones,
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
  Wifi,
} from 'lucide-react';
import { BACKGROUND_MODES, useMusic } from '../../context/MusicContext';
import { useTheme } from '../../context/ThemeContext';
import { formatTime } from '../../music/timeFormat';
import ThemeSwitchPill from '../common/ThemeSwitchPill';
import SpotifyConsole from './SpotifyConsole';

const SYMMETRIC_BAR_WEIGHTS = [0.28, 0.45, 0.68, 0.42, 0.92, 0.58, 1.0, 0.62, 0.88, 0.44, 0.7, 0.46, 0.28];

/**
 * Symmetrical pill-bar equalizer inspired by the olive vinyl sleeve aesthetic.
 * Reads live WebAudio frequencies when local audio plays, or pulses smoothly otherwise.
 */
function SymmetricalWave({ analyserRef, isPlaying }) {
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
    <div className="flex h-16 items-center justify-center gap-1.5" aria-hidden="true">
      {levels.map((lvl, idx) => (
        <span
          key={idx}
          className="w-[3.5px] rounded-full bg-white/90 transition-[height] duration-100"
          style={{ height: `${Math.round(12 + lvl * 42)}px` }}
        />
      ))}
    </div>
  );
}

/**
 * Dedicated `/music` Stage matching the Olive Vinyl Sleeve aesthetic from Reference #2
 * alongside unified Local Audio, Spotify OAuth SDK, Spotify Embed, and 3D Scenes.
 */
export default function FullScreenPlayer({ onScrollToEarbuds }) {
  const { isLight } = useTheme();
  const [showConsole, setShowConsole] = useState(false);

  const {
    sourceMode,
    switchSourceMode,
    playlists,
    activePlaylistId,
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
  const activePlaylist =
    playlists.find((p) => p.id === activePlaylistId) || {
      name: 'FreeWill Playlist',
      description:
        'A quiet space where sound, rhythm, and code meet — every song a chapter in uninterrupted flow.',
    };

  const flowPercent = duration > 0 ? Math.max(8, Math.round(progress)) : isPlaying ? 82 : 64;

  return (
    <section
      aria-label="FreeWill Olive Vinyl Music Stage"
      className="pointer-events-none relative flex min-h-screen w-full flex-col justify-between px-4 pb-10 pt-7 sm:px-8 sm:pt-9 lg:px-14"
    >
      {/* Top Hardware Telemetry & Environment Bar */}
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`pointer-events-auto flex items-center gap-3 rounded-full solid-pill px-4 py-1.5 text-xs ${
            isLight ? 'text-ink' : 'text-ivory'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${isPlaying ? 'animate-pulse' : ''}`}
            style={{
              backgroundColor: isSpotifySource ? '#1ed760' : '#8da873',
            }}
          />
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]">
            {sourceMode === 'spotify-sdk'
              ? 'SPOTIFY SDK'
              : sourceMode === 'spotify-embed'
                ? 'SPOTIFY LINK'
                : 'STUDIO VINYL'}
          </span>
          <span className="hidden opacity-30 sm:inline">|</span>
          <span className="hidden font-serif text-sm italic opacity-85 sm:inline">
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
            <span>Scene: {activeBgLabel}</span>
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
            onClick={() => {
              if (window.innerWidth >= 1024) {
                setShowConsole((prev) => !prev);
              } else {
                setQueueOpen((prev) => !prev);
              }
            }}
            className={`solid-pill flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition ${
              isLight ? 'text-ink' : 'text-white hover:border-white/35'
            }`}
            aria-expanded={queueOpen || showConsole}
          >
            <ListMusic className="h-3.5 w-3.5" />
            <span>{showConsole ? 'Hide Console' : 'Tracks & Spotify'}</span>
          </button>
        </div>
      </div>

      {/* Main Olive Tactile Vinyl Canvas Stage (Screenshot 2 Composition) */}
      <div className="mx-auto my-auto w-full max-w-6xl py-6">
        <div className={`grid items-center gap-7 ${showConsole ? 'lg:grid-cols-[1.2fr_0.8fr]' : ''}`}>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-auto olive-fabric-canvas relative overflow-hidden rounded-[2.25rem] p-6 text-white sm:p-9 lg:p-11 ${
              isLight
                ? 'border-[3px] border-ink shadow-[10px_10px_0px_#171717]'
                : 'border border-white/15 shadow-[0_32px_90px_rgba(0,0,0,0.75)]'
            }`}
          >
            {/* Top Status Strip matching Reference #2 */}
            <div className="mb-8 flex items-center justify-between text-white/90">
              <div className="flex items-center gap-2">
                <span className="flex items-end gap-[2px]" aria-hidden="true">
                  <span className="h-1.5 w-[2.5px] rounded-sm bg-white/85" />
                  <span className="h-2 w-[2.5px] rounded-sm bg-white/85" />
                  <span className="h-2.5 w-[2.5px] rounded-sm bg-white/85" />
                  <span className="h-3.5 w-[2.5px] rounded-sm bg-white/45" />
                </span>
                <Wifi className="h-4 w-4" />
              </div>

              <span className="font-mono text-sm font-bold tracking-[0.14em] text-white">
                {formatTime(currentTime)}
              </span>

              <div className="flex items-center gap-1.5 font-mono text-xs font-semibold">
                <span>{flowPercent}%</span>
                <BatteryCharging className="h-4 w-4" />
              </div>
            </div>

            {audioError && (
              <div className="mb-5 rounded-2xl border border-amber-300/40 bg-black/30 px-4 py-2.5 text-xs text-amber-100">
                {audioError}
              </div>
            )}

            {/* Main Dual-Column Vinyl Sleeve Composition */}
            <div className="grid items-center gap-9 md:grid-cols-12">
              {/* LEFT: Recessed Matte Olive Player Box + Half-Protruding Vinyl Disc */}
              <div className="relative flex justify-center md:col-span-6">
                <div className="relative w-full max-w-[330px]">
                  {/* Protruding Spinning Vinyl Record behind the artwork box */}
                  <div
                    className={`pointer-events-none absolute -right-11 top-4 z-0 h-44 w-44 rounded-full border border-white/15 bg-[radial-gradient(circle_at_center,#f5f6f8_0%,#f5f6f8_14%,#141618_16%,#24272a_44%,#121316_74%,#0b0c0e_100%)] shadow-2xl transition-transform duration-700 sm:-right-14 sm:h-52 sm:w-52 ${
                      isPlaying ? 'animate-vinyl-slow' : ''
                    }`}
                    aria-hidden="true"
                  >
                    <div className="absolute inset-5 rounded-full border border-white/10" />
                    <div className="absolute inset-9 rounded-full border border-white/10" />
                    <div className="absolute inset-14 rounded-full border border-white/10" />
                  </div>

                  {/* Recessed Matte Olive Card holding Square Cover + Scrubber + Transport */}
                  <div className="relative z-10 rounded-[1.75rem] border border-white/15 bg-[#4d5942]/95 p-4 shadow-[inset_0_2px_12px_rgba(0,0,0,0.28),0_22px_48px_rgba(0,0,0,0.42)] backdrop-blur-sm">
                    <div className="overflow-hidden rounded-2xl border border-black/25 bg-[#20261c] shadow-lg">
                      <img
                        src={currentTrack?.coverImage}
                        alt={`${currentTrack?.title} artwork`}
                        className="aspect-square w-full object-cover transition-transform duration-700"
                      />
                    </div>

                    {/* White Scrubber Rail with Glowing Dot */}
                    <div className="mt-4">
                      <div className="relative flex h-4 items-center">
                        <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/30">
                          <div
                            className="h-full rounded-full bg-white transition-[width] duration-150"
                            style={{ width: `${progress}%` }}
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
                      <div className="flex justify-between font-mono text-[10px] text-white/75">
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                      </div>
                    </div>

                    {/* Crisp White Transport Controls */}
                    <div className="mt-2 flex items-center justify-between gap-2 px-1">
                      <button
                        type="button"
                        onClick={toggleShuffle}
                        aria-label="Toggle shuffle"
                        title="Shuffle (S)"
                        className={`rounded-full p-2 transition ${
                          isShuffle
                            ? 'bg-white/25 text-white'
                            : 'text-white/75 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <Shuffle className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={prevTrack}
                        aria-label="Previous track"
                        className="rounded-full p-2 text-white/85 transition hover:bg-white/10 hover:text-white"
                      >
                        <SkipBack className="h-5 w-5 fill-current" />
                      </button>

                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.07 }}
                        whileTap={{ scale: 0.93 }}
                        onClick={togglePlay}
                        aria-label={isPlaying ? 'Pause' : 'Play'}
                        className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#3d4733] shadow-lg transition hover:bg-cream"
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
                        onClick={nextTrack}
                        aria-label="Next track"
                        className="rounded-full p-2 text-white/85 transition hover:bg-white/10 hover:text-white"
                      >
                        <SkipForward className="h-5 w-5 fill-current" />
                      </button>

                      <button
                        type="button"
                        onClick={cycleRepeat}
                        aria-label={`Repeat mode: ${repeatMode}`}
                        title={`Repeat: ${repeatMode} (R)`}
                        className={`rounded-full p-2 transition ${
                          repeatMode !== 'off'
                            ? 'bg-white/25 text-white'
                            : 'text-white/75 hover:bg-white/10 hover:text-white'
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
                </div>
              </div>

              {/* RIGHT: Calligraphic Playlist/Track Title + Symmetrical Waveform + Liner Note */}
              <div className="flex flex-col items-center text-center md:col-span-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/70">
                  {activePlaylist.name} // {currentTrack?.album || 'FreeWill Session'}
                </p>

                <h1 className="relative mt-2 font-editorial text-4xl font-semibold italic leading-[1.05] text-white sm:text-5xl">
                  {currentTrack?.title}
                  <span className="ml-1.5 inline-block align-top text-lg not-italic text-white/90">
                    ✦
                  </span>
                </h1>

                <p className="mt-1 font-serif text-lg italic text-white/80">
                  {currentTrack?.artist}
                </p>

                {/* Centered Symmetrical Pill Waveform */}
                <div className="my-5 w-full">
                  <SymmetricalWave analyserRef={analyserRef} isPlaying={isPlaying} />
                </div>

                {/* Poetic Liner Note matching Reference #2 */}
                <p className="max-w-sm font-serif text-sm italic leading-relaxed text-white/85">
                  &ldquo;{activePlaylist.description} Every song is a quiet chapter in the developer
                  flow.&rdquo;
                </p>

                {/* Volume & Source Quick Controls */}
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <div className="flex items-center gap-2 rounded-full border border-white/20 bg-black/20 px-3 py-1.5">
                    <button
                      type="button"
                      onClick={toggleMute}
                      aria-label={isMuted ? 'Unmute' : 'Mute'}
                      className="text-white/85 hover:text-white"
                    >
                      {isMuted || volume === 0 ? (
                        <VolumeX className="h-3.5 w-3.5" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <div className="relative flex h-3 w-20 items-center">
                      <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/25">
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

                  {sourceMode !== 'spotify-sdk' && (
                    <button
                      type="button"
                      onClick={() => {
                        switchSourceMode('spotify-sdk');
                        setShowConsole(true);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/20 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-white/90 transition hover:bg-white/15"
                    >
                      <Disc3 className="h-3.5 w-3.5 text-[#1ed760]" />
                      <span>Spotify Account</span>
                    </button>
                  )}

                  {sourceMode !== 'spotify-embed' && (
                    <button
                      type="button"
                      onClick={() => {
                        switchSourceMode('spotify-embed');
                        setShowConsole(true);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/20 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-white/90 transition hover:bg-white/15"
                    >
                      <Radio className="h-3.5 w-3.5 text-[#1ed760]" />
                      <span>Paste Link</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Toggleable Studio & Spotify Console */}
          <AnimatePresence>
            {showConsole && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.25 }}
                className="pointer-events-auto hidden h-[520px] flex-col rounded-[2rem] liquid-glass p-5 lg:flex"
              >
                <SpotifyConsole />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Cue to 3D Earbuds Collection */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-center">
        <button
          type="button"
          onClick={onScrollToEarbuds}
          className={`pointer-events-auto inline-flex items-center gap-2 rounded-full px-5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.16em] transition ${
            isLight
              ? 'border-2 border-ink bg-butter text-ink shadow-[4px_4px_0px_#171717] hover:bg-cream'
              : 'solid-pill text-white hover:border-white/45'
          }`}
        >
          <Headphones className="h-3.5 w-3.5" />
          <span>Explore 3D Earbuds Playlists</span>
          <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
        </button>
      </div>
    </section>
  );
}
