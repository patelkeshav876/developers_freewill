import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Maximize2, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { useMusic } from '../../context/MusicContext';
import { formatTime } from '../../music/timeFormat';

/**
 * Persistent bottom glassmorphic mini-player visible on secondary routes
 * so music playback continues seamlessly across the entire platform.
 */
export default function MiniPlayerDock() {
  const location = useLocation();
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    isMuted,
    togglePlay,
    nextTrack,
    prevTrack,
    toggleMute,
  } = useMusic();

  // Hidden on dedicated /music route and initial / stage
  if (location.pathname === '/music' || location.pathname === '/') {
    return null;
  }

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const accent = currentTrack?.accentColor || '#67d4e4';

  return (
    <motion.div
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 80, opacity: 0 }}
      className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-3xl -translate-x-1/2"
    >
      <div className="relative overflow-hidden rounded-2xl glass-panel-strong px-4 py-2.5 shadow-glass">
        {/* Progress hairline */}
        <div className="absolute left-0 right-0 top-0 h-[2px] bg-white/10">
          <div
            className="h-full transition-[width] duration-150"
            style={{ width: `${progress}%`, backgroundColor: accent }}
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <Link to="/music" className="flex min-w-0 items-center gap-3 group">
            <img
              src={currentTrack?.coverImage}
              alt={currentTrack?.title}
              className="h-10 w-10 rounded-xl object-cover ring-1 ring-white/15"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white group-hover:text-auracyan transition">
                {currentTrack?.title}
              </p>
              <p className="truncate text-xs text-silvermist">
                {currentTrack?.artist} •{' '}
                <span className="font-mono">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={prevTrack}
              aria-label="Previous track"
              className="rounded-full p-2 text-silvermist transition hover:bg-white/10 hover:text-white"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-obsidian transition hover:scale-105"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="ml-0.5 h-4 w-4 fill-current" />
              )}
            </button>
            <button
              type="button"
              onClick={nextTrack}
              aria-label="Next track"
              className="rounded-full p-2 text-silvermist transition hover:bg-white/10 hover:text-white"
            >
              <SkipForward className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
              className="hidden rounded-full p-2 text-silvermist transition hover:bg-white/10 hover:text-white sm:inline-flex"
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <Link
              to="/music"
              aria-label="Open full-screen player"
              title="Open Studio View"
              className="rounded-full p-2 text-silvermist transition hover:bg-white/10 hover:text-white"
            >
              <Maximize2 className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
