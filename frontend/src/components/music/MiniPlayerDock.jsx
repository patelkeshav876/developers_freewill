import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  ListMusic,
  Loader2,
  Maximize2,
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
import { formatTime } from '../../music/timeFormat';
import AudioVisualizer from './AudioVisualizer';
import QueueDrawer from './QueueDrawer';

/**
 * Spatial monochrome Liquid Glass Bottom Dock.
 * Leaves the central 3D meadow completely open while surfacing Local audio,
 * Spotify OAuth SDK playlists, and public Spotify Embed controls.
 */
export default function MiniPlayerDock() {
  const location = useLocation();
  const [minimized, setMinimized] = useState(false);

  const {
    sourceMode,
    spotifyEmbed,
    currentTrack,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    repeatMode,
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
    setQueueOpen,
    setBackgroundMode,
  } = useMusic();

  if (location.pathname === '/music') {
    return null;
  }

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const effectiveVolume = isMuted ? 0 : volume;
  const isSpotifySource = sourceMode === 'spotify-sdk' || sourceMode === 'spotify-embed';
  const sourceLabel =
    sourceMode === 'spotify-sdk'
      ? 'SPOTIFY SDK'
      : sourceMode === 'spotify-embed'
        ? 'SPOTIFY LINK'
        : 'STUDIO';

  const cycleScene = () => {
    const idx = BACKGROUND_MODES.findIndex((m) => m.id === backgroundMode);
    const next = BACKGROUND_MODES[(idx + 1) % BACKGROUND_MODES.length];
    setBackgroundMode(next.id);
  };

  return (
    <>
      <AnimatePresence mode="wait">
        {minimized ? (
          <motion.div
            key="dock-mini"
            initial={{ y: 40, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.9 }}
            className="pointer-events-auto fixed bottom-4 right-4 z-40 sm:bottom-5 sm:right-6"
          >
            <div className="flex items-center gap-2.5 rounded-full solid-pill p-1.5 pr-3">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="flex h-10 w-10 items-center justify-center rounded-full solid-lens text-white transition hover:border-white/50"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4 fill-current" />
                ) : (
                  <Play className="ml-0.5 h-4 w-4 fill-current" />
                )}
              </button>
              <div className="max-w-[130px] truncate text-xs font-semibold text-white">
                {currentTrack?.title}
              </div>
              <button
                type="button"
                onClick={() => setMinimized(false)}
                aria-label="Expand bottom music bar"
                title="Expand player"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-ivory hover:bg-white/20"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="dock-full"
            initial={{ y: 72, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 72, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            className="pointer-events-auto fixed bottom-4 left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-5xl -translate-x-1/2 sm:bottom-5"
          >
            <div className="relative rounded-full solid-pill px-3.5 py-2.5 sm:px-5 sm:py-3">
              {/* Scrubbable Progress Rail */}
              <div className="mx-auto mb-1.5 hidden max-w-[92%] items-center gap-2.5 sm:flex">
                <span className="font-mono text-[10px] text-ivory/70">{formatTime(currentTime)}</span>
                <div className="relative flex h-3 flex-1 items-center">
                  <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/15">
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
                <span className="font-mono text-[10px] text-ivory/70">{formatTime(duration)}</span>
              </div>

              <div className="flex items-center justify-between gap-2 sm:gap-4">
                {/* Left: Cover + Track Info + Live Micro Spectrum */}
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <Link to="/music" title="Open Studio Stage" className="group relative shrink-0">
                    <img
                      src={currentTrack?.coverImage}
                      alt={currentTrack?.title}
                      className={`h-11 w-11 rounded-full object-cover ring-1 ring-white/35 transition ${
                        isPlaying ? 'scale-105' : ''
                      }`}
                    />
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border border-obsidian ${
                        isPlaying ? 'animate-pulse' : ''
                      }`}
                      style={{ backgroundColor: isSpotifySource ? '#1ed760' : '#f5f6f8' }}
                    />
                  </Link>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-display text-sm font-bold text-white">
                        {currentTrack?.title}
                      </p>
                      <button
                        type="button"
                        onClick={() => setQueueOpen(true)}
                        className="hidden shrink-0 rounded-full border border-white/20 bg-white/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-ivory/85 hover:bg-white/20 md:inline-block"
                      >
                        {sourceLabel}
                      </button>
                    </div>
                    <p className="truncate font-serif italic text-xs text-ivory/75">
                      {currentTrack?.artist}
                    </p>
                  </div>

                  <div className="hidden w-20 lg:block">
                    <AudioVisualizer
                      analyserRef={analyserRef}
                      isPlaying={isPlaying}
                      accentColor={isSpotifySource ? '#1ed760' : '#f5f6f8'}
                      bars={16}
                      height={24}
                      compact
                    />
                  </div>
                </div>

                {/* Center: Tactile Embossed Lens Transport */}
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <button
                    type="button"
                    onClick={toggleShuffle}
                    aria-label="Toggle shuffle"
                    title="Shuffle (S)"
                    className={`hidden rounded-full p-2 transition sm:inline-flex ${
                      isShuffle ? 'solid-lens text-white' : 'text-ivory/70 hover:text-white'
                    }`}
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={prevTrack}
                    aria-label="Previous track"
                    className="rounded-full p-2 text-ivory/85 transition hover:bg-white/10 hover:text-white"
                  >
                    <SkipBack className="h-4 w-4" />
                  </button>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    className="flex h-11 w-11 items-center justify-center rounded-full solid-lens text-white"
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
                    className="rounded-full p-2 text-ivory/85 transition hover:bg-white/10 hover:text-white"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={cycleRepeat}
                    aria-label={`Repeat mode: ${repeatMode}`}
                    title={`Repeat: ${repeatMode} (R)`}
                    className={`hidden rounded-full p-2 transition sm:inline-flex ${
                      repeatMode !== 'off'
                        ? 'solid-lens text-white'
                        : 'text-ivory/70 hover:text-white'
                    }`}
                  >
                    {repeatMode === 'one' ? (
                      <Repeat1 className="h-3.5 w-3.5" />
                    ) : (
                      <Repeat className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                {/* Right: Volume + Scene + Embed Toggle + Sound Console + Studio + Minimize */}
                <div className="flex flex-1 items-center justify-end gap-1.5">
                  <div className="hidden items-center gap-1.5 md:flex">
                    <button
                      type="button"
                      onClick={toggleMute}
                      aria-label={isMuted ? 'Unmute' : 'Mute'}
                      className="rounded-full p-2 text-ivory/80 transition hover:bg-white/10 hover:text-white"
                    >
                      {isMuted || volume === 0 ? (
                        <VolumeX className="h-4 w-4" />
                      ) : (
                        <Volume2 className="h-4 w-4" />
                      )}
                    </button>
                    <div className="relative flex h-4 w-16 items-center">
                      <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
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

                  {sourceMode === 'spotify-embed' && (
                    <button
                      type="button"
                      onClick={() => spotifyEmbed.setEmbedDockExpanded((prev) => !prev)}
                      title="Toggle floating Spotify embed card"
                      aria-label="Toggle Spotify embed card"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#1ed760] transition hover:bg-white/20"
                    >
                      <Radio className="h-4 w-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={cycleScene}
                    title="Switch 3D background scene"
                    aria-label="Switch 3D background scene"
                    className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-ivory transition hover:bg-white/15 sm:inline-flex"
                  >
                    <Sparkles className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setQueueOpen(true)}
                    title="Open Audio Console (Local, Spotify Account & Playlist Links)"
                    aria-label="Open sound console"
                    className="flex h-9 w-9 items-center justify-center rounded-full solid-lens text-white transition hover:border-white/50"
                  >
                    <ListMusic className="h-4 w-4" />
                  </button>

                  <Link
                    to="/music"
                    title="Open Studio Stage"
                    aria-label="Open Studio Stage"
                    className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-ivory/85 transition hover:bg-white/15 hover:text-white sm:inline-flex"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => setMinimized(true)}
                    title="Minimize player"
                    aria-label="Minimize player"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-ivory/80 transition hover:bg-white/15 hover:text-white"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <QueueDrawer />
    </>
  );
}
