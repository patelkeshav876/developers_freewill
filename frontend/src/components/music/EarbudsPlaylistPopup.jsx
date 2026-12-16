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

const CARD_TONES = [
  'bg-gradient-to-b from-[#5d262b] to-[#341518] border-white/20',
  'bg-gradient-to-b from-[#293c52] to-[#16212e] border-white/20',
  'bg-gradient-to-b from-[#554738] to-[#2e261e] border-white/20',
  'bg-gradient-to-b from-[#3d2b4f] to-[#1f1629] border-white/20',
  'bg-gradient-to-b from-[#2f4536] to-[#19261d] border-white/20',
  'bg-gradient-to-b from-[#693722] to-[#361c11] border-white/20',
];

/**
 * Floating playlist fan emerging upward out of the clicked open earbuds case,
 * styled after Screenshot 1 (glowing open case at bottom center, scattered angled
 * mini album player cards fanning upward, handwritten lyric caption + Spotify pill).
 */
export default function EarbudsPlaylistPopup({ selectedCase, onClose }) {
  const {
    tracks,
    sourceMode,
    currentTrack,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    repeatMode,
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
  const isSpotify = sourceMode === 'spotify-sdk' || sourceMode === 'spotify-embed';

  const handleCardPlay = (track) => {
    if (currentTrack?.id === track.id) {
      togglePlay();
      return;
    }
    if (selectedCase?.playlistId) {
      selectPlaylist(selectedCase.playlistId);
    }
    playTrack(track);
  };

  return (
    <AnimatePresence>
      {selectedCase && (
        <motion.div
          key="earbuds-fan-backdrop"
          data-no-radial
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={onClose}
          className="pointer-events-auto fixed inset-0 z-50 flex flex-col items-center justify-end overflow-y-auto bg-[#07080c]/82 px-4 pb-6 pt-12 backdrop-blur-md"
        >
          {/* Floating Top Header & Close */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="fixed inset-x-0 top-4 z-30 mx-auto flex max-w-5xl items-center justify-between px-4 sm:px-8"
          >
            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ivory backdrop-blur-md">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: selectedCase.accentColor }}
              />
              <span>{selectedCase.name}</span>
              <span className="opacity-40">•</span>
              <span>{caseTracks.length} Songs</span>
              <span className="hidden opacity-40 sm:inline">•</span>
              <span className="hidden sm:inline">{formatTime(totalSeconds)}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close playlist fan"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white shadow-lg backdrop-blur-md transition hover:bg-white hover:text-obsidian"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Main Burst Composition Container */}
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedCase.name} playlist fan`}
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto flex w-full max-w-5xl flex-col items-center justify-end"
          >
            {/* Radiant Aurora Beam rising out of open earbuds case */}
            <motion.div
              initial={{ opacity: 0, scaleY: 0.4 }}
              animate={{ opacity: 0.9, scaleY: 1 }}
              exit={{ opacity: 0, scaleY: 0.4 }}
              transition={{ duration: 0.45 }}
              className="pointer-events-none absolute bottom-24 left-1/2 h-80 w-[min(92vw,580px)] -translate-x-1/2 origin-bottom rounded-t-full blur-3xl"
              style={{
                background: `radial-gradient(ellipse at 50% 95%, ${selectedCase.accentColor}88 0%, rgba(255,145,210,0.32) 45%, transparent 78%)`,
              }}
              aria-hidden="true"
            />

            {/* Scattered Radial Fan of Mini Album Player Cards */}
            <div className="relative z-20 mb-8 flex max-h-[54vh] w-full flex-wrap items-end justify-center gap-3.5 overflow-y-auto px-2 py-4 sm:gap-5 sm:overflow-visible sm:py-6">
              {caseTracks.map((track, idx) => {
                const count = caseTracks.length;
                const mid = (count - 1) / 2;
                const offset = idx - mid;
                const angle = count <= 1 ? 0 : offset * 7.5;
                const arcLift = count <= 1 ? 0 : -Math.abs(offset) * 14;
                const tone = CARD_TONES[idx % CARD_TONES.length];
                const isCurrent = currentTrack?.id === track.id;
                const trackDur =
                  isCurrent && duration > 0
                    ? duration
                    : FALLBACK_TRACK_DURATIONS[track.id] || 180;

                return (
                  <motion.div
                    key={track.id}
                    initial={{ opacity: 0, scale: 0.35, y: 120, rotate: 0 }}
                    animate={{
                      opacity: 1,
                      scale: isCurrent ? 1.05 : 1,
                      y: arcLift,
                      rotate: angle,
                    }}
                    whileHover={{
                      scale: 1.09,
                      rotate: 0,
                      y: arcLift - 12,
                      zIndex: 40,
                    }}
                    exit={{ opacity: 0, scale: 0.4, y: 100 }}
                    transition={{
                      type: 'spring',
                      stiffness: 290,
                      damping: 22,
                      delay: idx * 0.045,
                    }}
                    className={`group relative flex w-[148px] shrink-0 flex-col rounded-2xl border p-2.5 text-white shadow-[0_18px_40px_rgba(0,0,0,0.65)] backdrop-blur-md transition-shadow sm:w-[162px] ${tone} ${
                      isCurrent ? 'ring-2 ring-white/85 shadow-[0_0_32px_rgba(255,255,255,0.28)]' : ''
                    }`}
                  >
                    {/* Square Album Artwork */}
                    <button
                      type="button"
                      onClick={() => handleCardPlay(track)}
                      className="relative aspect-square w-full overflow-hidden rounded-xl border border-white/15 bg-black/40 text-left"
                    >
                      <img
                        src={track.coverImage || selectedCase.coverImage}
                        alt={track.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <span className="absolute right-1.5 top-1.5 rounded-full bg-black/65 px-1.5 py-0.5 font-mono text-[8.5px] text-white/90">
                        {formatTime(trackDur)}
                      </span>
                      {isCurrent && isPlaying && (
                        <span
                          className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[8.5px] font-bold uppercase text-obsidian"
                          style={{ backgroundColor: selectedCase.accentColor }}
                        >
                          ● Live
                        </span>
                      )}
                    </button>

                    {/* Track Meta */}
                    <div className="mt-2 min-w-0">
                      <p className="truncate font-display text-xs font-bold uppercase tracking-wide text-white">
                        {track.title}
                      </p>
                      <p className="truncate font-serif text-[11px] italic text-white/75">
                        {track.artist}
                      </p>
                    </div>

                    {/* Mini Scrubber Bar */}
                    <div className="mt-2 flex items-center gap-1.5">
                      <div className="h-[2.5px] flex-1 overflow-hidden rounded-full bg-white/25">
                        <div
                          className="h-full rounded-full bg-white"
                          style={{ width: isCurrent ? `${progress}%` : '22%' }}
                        />
                      </div>
                    </div>

                    {/* Mini Transport Row mirroring Screenshot 1 cards */}
                    <div className="mt-2 flex items-center justify-between text-white/80">
                      <button
                        type="button"
                        onClick={toggleShuffle}
                        aria-label="Toggle shuffle"
                        className={`p-0.5 transition hover:text-white ${
                          isShuffle ? 'text-white' : 'opacity-65'
                        }`}
                      >
                        <Shuffle className="h-2.5 w-2.5" />
                      </button>

                      <button
                        type="button"
                        onClick={prevTrack}
                        aria-label="Previous track"
                        className="p-0.5 transition hover:text-white"
                      >
                        <SkipBack className="h-3 w-3 fill-current" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCardPlay(track)}
                        aria-label={isCurrent && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-obsidian shadow transition hover:scale-110"
                      >
                        {isCurrent && isBuffering ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : isCurrent && isPlaying ? (
                          <Pause className="h-3 w-3 fill-current" />
                        ) : (
                          <Play className="ml-0.5 h-3 w-3 fill-current" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={nextTrack}
                        aria-label="Next track"
                        className="p-0.5 transition hover:text-white"
                      >
                        <SkipForward className="h-3 w-3 fill-current" />
                      </button>

                      <button
                        type="button"
                        onClick={cycleRepeat}
                        aria-label="Cycle repeat"
                        className={`p-0.5 transition hover:text-white ${
                          repeatMode !== 'off' ? 'text-white' : 'opacity-65'
                        }`}
                      >
                        {repeatMode === 'one' ? (
                          <Repeat1 className="h-2.5 w-2.5" />
                        ) : (
                          <Repeat className="h-2.5 w-2.5" />
                        )}
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Bottom Stage Row: Lyric Quote Left + Glowing Open Case Center + Spotify Control Pill Right */}
            <div className="relative z-20 grid w-full items-center gap-5 md:grid-cols-12">
              {/* Handwritten Note + Sketch Arrow (left of open case) */}
              <div className="hidden flex-col items-end text-right md:col-span-4 md:flex">
                <p className="max-w-[230px] font-serif text-sm italic leading-relaxed text-ivory/90">
                  <span className="mr-1 not-italic">♪</span>
                  {selectedCase.description}
                  <span className="ml-1 font-mono text-[11px] font-bold not-italic text-butter">
                    #{selectedCase.name.replace(/[^a-zA-Z0-9]/g, '')}
                  </span>
                </p>
                <svg
                  viewBox="0 0 90 36"
                  className="mt-1 h-7 w-16 text-white/80"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M8 6 C 24 28, 56 28, 82 18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M72 12 L 83 18 L 74 26"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* Stylized Open Wireless Earbuds Case Hero Anchor */}
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                className="flex flex-col items-center md:col-span-4"
              >
                <div className="relative flex flex-col items-center">
                  {/* Open Hinged Lid glowing upward */}
                  <div
                    className="h-14 w-36 rounded-t-[2.2rem] border border-white/25 shadow-[0_-8px_30px_rgba(255,255,255,0.2)]"
                    style={{
                      background: `linear-gradient(180deg, ${selectedCase.lidColor}, ${selectedCase.innerColor})`,
                    }}
                  >
                    <div
                      className="mx-auto mt-2 h-8 w-24 rounded-full opacity-45 blur-md"
                      style={{ backgroundColor: selectedCase.accentColor }}
                    />
                  </div>

                  {/* Dual Visible Earbuds seated in Glowing Cavity */}
                  <div
                    className="relative -mt-3 flex h-10 w-32 items-center justify-around rounded-full border border-black/30 px-4 shadow-inner"
                    style={{ backgroundColor: selectedCase.innerColor }}
                  >
                    {[-1, 1].map((side) => (
                      <div
                        key={side}
                        className="relative h-7 w-7 rounded-full border border-black/15 shadow-md"
                        style={{ backgroundColor: selectedCase.earbudColor }}
                      >
                        <div className="absolute inset-1.5 rounded-full bg-black/10" />
                      </div>
                    ))}
                  </div>

                  {/* Lower Case Body with Case Name */}
                  <div
                    className="-mt-2 flex h-14 w-36 flex-col items-center justify-center rounded-b-[2.2rem] border border-white/20 shadow-2xl"
                    style={{ backgroundColor: selectedCase.caseColor }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full shadow"
                      style={{ backgroundColor: selectedCase.ledColor }}
                    />
                    <span
                      className="mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.2em]"
                      style={{
                        color:
                          selectedCase.materialType === 'pearl-white' ||
                          selectedCase.materialType === 'metallic-silver' ||
                          selectedCase.materialType === 'pastel-pink'
                            ? '#171717'
                            : '#ffffff',
                      }}
                    >
                      {selectedCase.finishLabel}
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Bottom-Right Spotify / Audio Mini Console Pill (matching Screenshot 1) */}
              <div className="md:col-span-4">
                <div className="rounded-2xl border border-white/15 bg-[#121614]/90 p-3.5 text-white shadow-2xl backdrop-blur-xl">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Disc3
                        className="h-4 w-4"
                        style={{ color: isSpotify ? '#1ed760' : selectedCase.accentColor }}
                      />
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-white/90">
                        {isSpotify ? 'Spotify Connected' : 'FreeWill Audio'}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-white/60">
                      <Clock className="h-3 w-3" />
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>

                  {/* Scrubbable Progress Bar */}
                  <div className="relative mt-2.5 flex h-3 items-center">
                    <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/20">
                      <div
                        className="h-full rounded-full transition-[width] duration-150"
                        style={{
                          width: `${progress}%`,
                          backgroundColor: isSpotify ? '#1ed760' : selectedCase.accentColor,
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

                  {/* Unified Transport + Volume */}
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-white">
                        {currentTrack?.title}
                      </p>
                      <p className="truncate text-[10px] text-white/65">
                        {currentTrack?.artist}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={prevTrack}
                        aria-label="Previous track"
                        className="rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
                      >
                        <SkipBack className="h-3.5 w-3.5 fill-current" />
                      </button>

                      <button
                        type="button"
                        onClick={togglePlay}
                        aria-label={isPlaying ? 'Pause' : 'Play'}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-obsidian shadow transition hover:scale-105"
                      >
                        {isBuffering ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : isPlaying ? (
                          <Pause className="h-3.5 w-3.5 fill-current" />
                        ) : (
                          <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={nextTrack}
                        aria-label="Next track"
                        className="rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
                      >
                        <SkipForward className="h-3.5 w-3.5 fill-current" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={toggleMute}
                        aria-label={isMuted ? 'Unmute' : 'Mute'}
                        className="rounded-full p-1 text-white/75 hover:text-white"
                      >
                        {isMuted || volume === 0 ? (
                          <VolumeX className="h-3.5 w-3.5" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.01}
                        value={effectiveVolume}
                        onChange={(e) => setVolumeLevel(parseFloat(e.target.value))}
                        aria-label="Volume"
                        className="freewill-slider w-12"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile Summary Footer */}
            <div className="mt-4 flex items-center gap-3 text-center text-xs text-ivory/75 md:hidden">
              <Music2 className="h-3.5 w-3.5" style={{ color: selectedCase.accentColor }} />
              <span>{selectedCase.description}</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
