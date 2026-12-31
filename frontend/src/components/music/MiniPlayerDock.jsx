import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  GripVertical,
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
import { useTheme } from '../../context/ThemeContext';
import { formatTime } from '../../music/timeFormat';
import AudioVisualizer from './AudioVisualizer';
import QueueDrawer from './QueueDrawer';

/**
 * Compact, movable floating music pill.
 * Drag anywhere on the pill (or the grip handle) to reposition it across the screen.
 */
export default function MiniPlayerDock() {
  const { isLight } = useTheme();
  const location = useLocation();
  const [minimized, setMinimized] = useState(false);
  const boundsRef = useRef(null);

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
  const resolvedScene = backgroundMode === 'auto' ? currentTrack?.scene || 'meadow-blush' : backgroundMode;

  const sceneDockClass =
    resolvedScene === 'lantern-lotus'
      ? isLight
        ? 'border-[#181512] bg-[#d7c3ae] text-[#181512]'
        : 'border-[#e49ab2]/45 bg-[#201916] shadow-[0_14px_34px_rgba(228,154,178,0.22)]'
      : resolvedScene === 'meadow-blush' || resolvedScene === 'butterfly-drift'
        ? isLight
          ? 'border-[#171717] bg-[#f1e5ca] text-[#171717]'
          : 'border-[#e9582e]/45 bg-[#1b1817] shadow-[0_14px_34px_rgba(233,88,46,0.22)]'
        : resolvedScene === 'artwork'
          ? isLight
            ? 'border-[#171717] bg-[#d7bfa9] text-[#171717]'
            : 'border-[#b99272]/45 bg-[#231b15]'
          : resolvedScene === 'floating-meadow' || resolvedScene === 'glyph-meadow'
            ? isLight
              ? 'border-[#171717] bg-[#dce5cf] text-[#171717]'
              : 'border-[#7eb964]/40 bg-[#121914]'
            : '';

  const cycleScene = () => {
    const idx = BACKGROUND_MODES.findIndex((m) => m.id === backgroundMode);
    const next = BACKGROUND_MODES[(idx + 1) % BACKGROUND_MODES.length];
    setBackgroundMode(next.id);
  };

  const stopDragPropagation = (e) => {
    e.stopPropagation();
  };

  return (
    <>
      {/* Full-viewport drag constraint layer */}
      <div
        ref={boundsRef}
        className="pointer-events-none fixed inset-3 z-40 flex items-end justify-center"
      >
        <AnimatePresence mode="wait">
          {minimized ? (
            <motion.div
              key="dock-mini"
              data-no-radial
              drag
              dragConstraints={boundsRef}
              dragElastic={0.08}
              dragMomentum={false}
              initial={{ y: 32, opacity: 0, scale: 0.92 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 32, opacity: 0, scale: 0.92 }}
              whileDrag={{ scale: 1.03 }}
              className="pointer-events-auto cursor-grab touch-none active:cursor-grabbing"
            >
              <div className="flex items-center gap-2 rounded-full solid-pill p-1 pr-2.5 shadow-2xl">
                <GripVertical
                  className={`ml-1 h-3.5 w-3.5 shrink-0 ${
                    isLight ? 'text-ink/50' : 'text-ivory/40'
                  }`}
                />
                <button
                  type="button"
                  onPointerDownCapture={stopDragPropagation}
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
                    isLight
                      ? 'border-2 border-ink bg-cherry text-offwhite hover:bg-tangerine hover:text-ink'
                      : 'solid-lens text-white hover:border-white/50'
                  }`}
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5 fill-current" />
                  ) : (
                    <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                  )}
                </button>
                <div
                  className={`max-w-[115px] truncate text-[11px] font-bold ${
                    isLight ? 'text-ink' : 'font-semibold text-white'
                  }`}
                >
                  {currentTrack?.title}
                </div>
                <button
                  type="button"
                  onPointerDownCapture={stopDragPropagation}
                  onClick={() => setMinimized(false)}
                  aria-label="Expand music bar"
                  title="Expand player"
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                    isLight
                      ? 'border border-ink bg-offwhite text-ink hover:bg-butter'
                      : 'bg-white/10 text-ivory hover:bg-white/20'
                  }`}
                >
                  <ChevronUp className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="dock-full"
              data-no-radial
              drag
              dragConstraints={boundsRef}
              dragElastic={0.08}
              dragMomentum={false}
              initial={{ y: 56, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 56, opacity: 0 }}
              whileDrag={{ scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 280, damping: 28 }}
              className="pointer-events-auto w-full max-w-[540px] cursor-grab touch-none active:cursor-grabbing"
            >
              <div
                className={`relative rounded-full solid-pill px-2.5 py-1.5 shadow-2xl transition-colors duration-300 sm:px-3.5 sm:py-2 ${sceneDockClass}`}
              >
                {/* Compact Scrubbable Progress Rail */}
                <div
                  onPointerDownCapture={stopDragPropagation}
                  className="mx-auto mb-1 hidden max-w-[88%] items-center gap-2 sm:flex"
                >
                  <span
                    className={`font-mono text-[9px] font-semibold ${
                      isLight ? 'text-ink/75' : 'text-ivory/65'
                    }`}
                  >
                    {formatTime(currentTime)}
                  </span>
                  <div className="relative flex h-2.5 flex-1 items-center">
                    <div
                      className={`h-[2px] w-full overflow-hidden rounded-full ${
                        isLight ? 'bg-ink/20' : 'bg-white/15'
                      }`}
                    >
                      <div
                        className="h-full rounded-full transition-[width] duration-150"
                        style={{
                          width: `${progress}%`,
                          background: isSpotifySource
                            ? 'linear-gradient(90deg, #1ed760, #304FC5)'
                            : isLight
                              ? '#E93632'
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
                  <span
                    className={`font-mono text-[9px] font-semibold ${
                      isLight ? 'text-ink/75' : 'text-ivory/65'
                    }`}
                  >
                    {formatTime(duration)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  {/* Left: Drag Handle + Compact Cover + Track Info */}
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <GripVertical
                      className={`hidden h-3.5 w-3.5 shrink-0 sm:block ${
                        isLight ? 'text-ink/45' : 'text-ivory/35'
                      }`}
                      aria-hidden="true"
                    />

                    <Link
                      to="/music"
                      onPointerDownCapture={stopDragPropagation}
                      title="Open Studio Stage"
                      className="group relative shrink-0"
                    >
                      <img
                        src={currentTrack?.coverImage}
                        alt={currentTrack?.title}
                        className={`h-8 w-8 rounded-full object-cover transition ${
                          isLight ? 'border-2 border-ink' : 'ring-1 ring-white/35'
                        } ${isPlaying ? 'scale-105' : ''}`}
                      />
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border ${
                          isLight ? 'border-ink' : 'border-obsidian'
                        } ${isPlaying ? 'animate-pulse' : ''}`}
                        style={{
                          backgroundColor: isSpotifySource
                            ? '#1ed760'
                            : isLight
                              ? '#E93632'
                              : '#f5f6f8',
                        }}
                      />
                    </Link>

                    <div className="min-w-0 max-w-[115px] sm:max-w-[140px]">
                      <p
                        className={`truncate text-xs font-bold leading-tight ${
                          isLight ? 'font-zine text-ink' : 'font-display text-white'
                        }`}
                      >
                        {currentTrack?.title}
                      </p>
                      <p
                        className={`truncate text-[10px] leading-tight ${
                          isLight
                            ? 'font-editorial italic text-ink/75'
                            : 'font-serif italic text-ivory/70'
                        }`}
                      >
                        {currentTrack?.artist}
                      </p>
                    </div>

                    <div className="hidden w-12 md:block">
                      <AudioVisualizer
                        analyserRef={analyserRef}
                        isPlaying={isPlaying}
                        accentColor={
                          isSpotifySource ? '#1ed760' : isLight ? '#304FC5' : '#f5f6f8'
                        }
                        bars={10}
                        height={18}
                        compact
                      />
                    </div>
                  </div>

                  {/* Center: Compact Transport */}
                  <div
                    onPointerDownCapture={stopDragPropagation}
                    className="flex items-center gap-0.5 sm:gap-1"
                  >
                    <button
                      type="button"
                      onClick={toggleShuffle}
                      aria-label="Toggle shuffle"
                      title="Shuffle (S)"
                      className={`hidden rounded-full p-1.5 transition sm:inline-flex ${
                        isShuffle
                          ? isLight
                            ? 'border border-ink bg-butter text-ink'
                            : 'solid-lens text-white'
                          : isLight
                            ? 'text-ink/70 hover:text-ink'
                            : 'text-ivory/65 hover:text-white'
                      }`}
                    >
                      <Shuffle className="h-3 w-3" />
                    </button>

                    <button
                      type="button"
                      onClick={prevTrack}
                      aria-label="Previous track"
                      className={`rounded-full p-1.5 transition ${
                        isLight
                          ? 'text-ink hover:bg-butter'
                          : 'text-ivory/85 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <SkipBack className="h-3.5 w-3.5" />
                    </button>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.06 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={togglePlay}
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                      className={`flex h-8 w-8 items-center justify-center rounded-full ${
                        isLight
                          ? 'border-2 border-ink bg-cherry text-offwhite hover:bg-tangerine hover:text-ink'
                          : 'solid-lens text-white'
                      }`}
                    >
                      {isBuffering ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : isPlaying ? (
                        <Pause className="h-3.5 w-3.5 fill-current" />
                      ) : (
                        <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                      )}
                    </motion.button>

                    <button
                      type="button"
                      onClick={nextTrack}
                      aria-label="Next track"
                      className={`rounded-full p-1.5 transition ${
                        isLight
                          ? 'text-ink hover:bg-butter'
                          : 'text-ivory/85 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <SkipForward className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={cycleRepeat}
                      aria-label={`Repeat mode: ${repeatMode}`}
                      title={`Repeat: ${repeatMode} (R)`}
                      className={`hidden rounded-full p-1.5 transition sm:inline-flex ${
                        repeatMode !== 'off'
                          ? isLight
                            ? 'border border-ink bg-butter text-ink'
                            : 'solid-lens text-white'
                          : isLight
                            ? 'text-ink/70 hover:text-ink'
                            : 'text-ivory/65 hover:text-white'
                      }`}
                    >
                      {repeatMode === 'one' ? (
                        <Repeat1 className="h-3 w-3" />
                      ) : (
                        <Repeat className="h-3 w-3" />
                      )}
                    </button>
                  </div>

                  {/* Right: Compact Volume + Scene + Console + Studio + Minimize */}
                  <div
                    onPointerDownCapture={stopDragPropagation}
                    className="flex items-center justify-end gap-1"
                  >
                    <div className="hidden items-center gap-1 md:flex">
                      <button
                        type="button"
                        onClick={toggleMute}
                        aria-label={isMuted ? 'Unmute' : 'Mute'}
                        className={`rounded-full p-1.5 transition ${
                          isLight
                            ? 'text-ink hover:bg-butter'
                            : 'text-ivory/75 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {isMuted || volume === 0 ? (
                          <VolumeX className="h-3.5 w-3.5" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <div className="relative flex h-3 w-11 items-center">
                        <div
                          className={`h-[3px] w-full overflow-hidden rounded-full ${
                            isLight ? 'bg-ink/20' : 'bg-white/20'
                          }`}
                        >
                          <div
                            className={`h-full rounded-full ${isLight ? 'bg-cobalt' : 'bg-white'}`}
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
                        className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                          isLight
                            ? 'border-ink bg-offwhite text-[#159947] hover:bg-butter'
                            : 'border-white/20 bg-white/10 text-[#1ed760] hover:bg-white/20'
                        }`}
                      >
                        <Radio className="h-3.5 w-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={cycleScene}
                      title="Switch 3D background scene"
                      aria-label="Switch 3D background scene"
                      className={`hidden h-7 w-7 items-center justify-center rounded-full border transition sm:inline-flex ${
                        isLight
                          ? 'border-ink bg-offwhite text-cobalt hover:bg-butter'
                          : 'border-white/15 bg-white/5 text-ivory hover:bg-white/15'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setQueueOpen(true)}
                      title="Open Audio Console (Local, Spotify Account & Playlist Links)"
                      aria-label="Open sound console"
                      className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                        isLight
                          ? 'border-2 border-ink bg-cobalt text-offwhite hover:bg-ink'
                          : 'solid-lens text-white hover:border-white/50'
                      }`}
                    >
                      <ListMusic className="h-3.5 w-3.5" />
                    </button>

                    <Link
                      to="/music"
                      title="Open Studio Stage"
                      aria-label="Open Studio Stage"
                      className={`hidden h-7 w-7 items-center justify-center rounded-full border transition sm:inline-flex ${
                        isLight
                          ? 'border-ink bg-offwhite text-ink hover:bg-butter'
                          : 'border-white/15 bg-white/5 text-ivory/85 hover:bg-white/15 hover:text-white'
                      }`}
                    >
                      <Maximize2 className="h-3 w-3" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => setMinimized(true)}
                      title="Minimize player"
                      aria-label="Minimize player"
                      className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                        isLight
                          ? 'border-ink bg-offwhite text-ink hover:bg-butter'
                          : 'border-white/15 bg-white/5 text-ivory/80 hover:bg-white/15 hover:text-white'
                      }`}
                    >
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <QueueDrawer />
    </>
  );
}
