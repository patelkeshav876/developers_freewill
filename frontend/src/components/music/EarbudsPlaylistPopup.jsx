import { useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Clock,
  Disc3,
  Loader2,
  Music2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useMusic } from '../../context/MusicContext';
import { FALLBACK_TRACK_DURATIONS } from '../../data/earbudsPlaylists';
import { formatTime } from '../../music/timeFormat';
import AudioVisualizer from './AudioVisualizer';

/**
 * Floating playlist panel emerging from a clicked 3D Earbuds Case.
 * Shares the single global HTML5 Audio / Spotify playback state via `useMusic()`.
 */
export default function EarbudsPlaylistPopup({ selectedCase, onClose }) {
  const {
    tracks,
    currentTrack,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    repeatMode,
    analyserRef,
    playTrack,
    togglePlay,
    nextTrack,
    prevTrack,
    seekTo,
    setVolumeLevel,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    selectPlaylist,
  } = useMusic();

  useEffect(() => {
    if (!selectedCase) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCase, onClose]);

  const caseTracks = useMemo(() => {
    if (!selectedCase) return [];
    const byId = new Map(tracks.map((t) => [t.id, t]));
    const matched = selectedCase.trackIds.map((id) => byId.get(id)).filter(Boolean);
    const customTracks = tracks.filter((t) => t.isCustom);

    // Include custom tracks cleanly inside Favorites or whenever none matched
    const list =
      selectedCase.id === 'my-favorites'
        ? [...customTracks, ...matched]
        : matched.length > 0
          ? matched
          : tracks;

    const seen = new Set();
    return list.filter((t) => {
      if (seen.has(t.id)) return false;
      seen.add(t.id);
      return true;
    });
  }, [selectedCase, tracks]);

  const totalSeconds = useMemo(
    () =>
      caseTracks.reduce(
        (sum, t) =>
          sum +
          (t.id === currentTrack?.id && duration > 0
            ? Math.round(duration)
            : FALLBACK_TRACK_DURATIONS[t.id] || 180),
        0
      ),
    [caseTracks, currentTrack?.id, duration]
  );

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const effectiveVolume = isMuted ? 0 : volume;

  const handleSelectSong = (track) => {
    if (selectedCase?.playlistId) {
      selectPlaylist(selectedCase.playlistId);
    }
    playTrack(track);
  };

  return (
    <AnimatePresence>
      {selectedCase && (
        <motion.div
          key="earbuds-popup-backdrop"
          data-no-radial
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
        >
          <motion.div
            key={selectedCase.id}
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedCase.name} playlist`}
            initial={{ opacity: 0, scale: 0.88, y: 28 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] border border-white/15 bg-[#0e1116] text-ivory shadow-[0_36px_110px_rgba(0,0,0,0.85)]"
          >
            {/* Subtle Case Color Ambient Aura */}
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full blur-[90px] opacity-30"
              style={{ backgroundColor: selectedCase.accentColor }}
            />

            {/* Header: Playlist Artwork + Name + Meta */}
            <div className="relative z-10 flex flex-col gap-5 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:p-6">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close playlist popup"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-ivory/80 transition hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.08 }}
                className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl border border-white/20 bg-charcoal shadow-2xl sm:h-32 sm:w-32"
              >
                <img
                  src={selectedCase.coverImage}
                  alt={selectedCase.name}
                  className="h-full w-full object-cover"
                />
                <span
                  className="absolute bottom-2 left-2 rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-obsidian shadow"
                  style={{ backgroundColor: selectedCase.accentColor }}
                >
                  {selectedCase.finishLabel}
                </span>
              </motion.div>

              <div className="min-w-0 flex-1 pr-6">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/60">
                  <Disc3 className="h-3.5 w-3.5" style={{ color: selectedCase.accentColor }} />
                  <span>{selectedCase.tagline}</span>
                </div>

                <h3 className="mt-1 font-display text-2xl font-bold uppercase tracking-tight text-white sm:text-3xl">
                  {selectedCase.name}
                </h3>

                <p className="mt-1.5 text-xs leading-relaxed text-silvermist sm:text-sm">
                  {selectedCase.description}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-4 font-mono text-[11px] text-ivory/75">
                  <span className="inline-flex items-center gap-1.5">
                    <Music2 className="h-3.5 w-3.5" style={{ color: selectedCase.accentColor }} />
                    {caseTracks.length} {caseTracks.length === 1 ? 'song' : 'songs'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-ivory/50" />
                    {formatTime(totalSeconds)} total
                  </span>
                  <div className="hidden w-20 sm:block">
                    <AudioVisualizer
                      analyserRef={analyserRef}
                      isPlaying={isPlaying}
                      accentColor={selectedCase.accentColor}
                      bars={12}
                      height={16}
                      compact
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Scrollable Song List */}
            <div className="relative z-10 flex-1 overflow-y-auto px-4 py-3 sm:px-6">
              <div className="space-y-1.5">
                {caseTracks.map((track, idx) => {
                  const isCurrent = currentTrack?.id === track.id;
                  const trackDur =
                    isCurrent && duration > 0
                      ? duration
                      : FALLBACK_TRACK_DURATIONS[track.id] || 180;

                  return (
                    <motion.button
                      key={track.id}
                      type="button"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.04 * idx }}
                      onClick={() => handleSelectSong(track)}
                      className={`group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${
                        isCurrent
                          ? 'border border-white/20 bg-white/10 text-white'
                          : 'border border-transparent hover:bg-white/[0.05] text-ivory/85'
                      }`}
                    >
                      <span className="w-5 text-center font-mono text-[11px] text-ivory/45">
                        {isCurrent && isPlaying ? (
                          <span
                            className="inline-block h-2 w-2 animate-pulse rounded-full"
                            style={{ backgroundColor: selectedCase.accentColor }}
                          />
                        ) : (
                          String(idx + 1).padStart(2, '0')
                        )}
                      </span>

                      <img
                        src={track.coverImage || selectedCase.coverImage}
                        alt={track.title}
                        className="h-11 w-11 shrink-0 rounded-xl border border-white/10 object-cover transition group-hover:scale-105"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">
                          {track.title}
                        </p>
                        <p className="truncate text-xs text-silvermist">
                          {track.artist}
                        </p>
                      </div>

                      <span className="font-mono text-xs text-ivory/60">
                        {formatTime(trackDur)}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Unified Shared Playback Controls Bar */}
            <div className="relative z-10 border-t border-white/10 bg-[#090b0f] px-5 py-4 sm:px-6">
              {/* Scrubber */}
              <div className="mb-3 flex items-center gap-2.5">
                <span className="font-mono text-[10px] text-ivory/65">
                  {formatTime(currentTime)}
                </span>
                <div className="relative flex h-3 flex-1 items-center">
                  <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full transition-[width] duration-150"
                      style={{
                        width: `${progress}%`,
                        backgroundColor: selectedCase.accentColor,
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
                    aria-label="Seek active track"
                    className="freewill-slider absolute inset-0 h-full w-full"
                  />
                </div>
                <span className="font-mono text-[10px] text-ivory/65">
                  {formatTime(duration)}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Active Track Mini Meta */}
                <div className="min-w-0 max-w-[180px]">
                  <p className="truncate text-xs font-semibold text-white">
                    {currentTrack?.title}
                  </p>
                  <p className="truncate text-[11px] text-silvermist">
                    {currentTrack?.artist}
                  </p>
                </div>

                {/* Shared Transport */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={toggleShuffle}
                    aria-label="Toggle shuffle"
                    className={`rounded-full p-2 transition ${
                      isShuffle ? 'bg-white/15 text-white' : 'text-ivory/60 hover:text-white'
                    }`}
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={prevTrack}
                    aria-label="Previous track"
                    className="rounded-full p-2 text-ivory/80 transition hover:bg-white/10 hover:text-white"
                  >
                    <SkipBack className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    className="flex h-10 w-10 items-center justify-center rounded-full text-obsidian shadow-lg transition hover:scale-105"
                    style={{ backgroundColor: selectedCase.accentColor }}
                  >
                    {isBuffering ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : isPlaying ? (
                      <Pause className="h-4 w-4 fill-current" />
                    ) : (
                      <Play className="ml-0.5 h-4 w-4 fill-current" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={nextTrack}
                    aria-label="Next track"
                    className="rounded-full p-2 text-ivory/80 transition hover:bg-white/10 hover:text-white"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={cycleRepeat}
                    aria-label={`Repeat mode: ${repeatMode}`}
                    className={`rounded-full p-2 transition ${
                      repeatMode !== 'off'
                        ? 'bg-white/15 text-white'
                        : 'text-ivory/60 hover:text-white'
                    }`}
                  >
                    {repeatMode === 'one' ? (
                      <Repeat1 className="h-3.5 w-3.5" />
                    ) : (
                      <Repeat className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                {/* Volume */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Unmute' : 'Mute'}
                    className="rounded-full p-1.5 text-ivory/75 hover:text-white"
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>
                  <div className="relative flex h-4 w-16 items-center">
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
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
