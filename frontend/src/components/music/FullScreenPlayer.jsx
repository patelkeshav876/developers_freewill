import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Disc3,
  Eye,
  EyeOff,
  ListMusic,
  Loader2,
  Pause,
  Play,
  Plus,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BACKGROUND_MODES, useMusic } from '../../context/MusicContext';
import { formatTime } from '../../music/timeFormat';
import AudioVisualizer from './AudioVisualizer';

/**
 * Full-screen cinematic music player deck inspired by Apple Music & Awwwards.
 * Leaves empty backdrop space pointer-transparent so cursor interaction reaches
 * the 3D meadows underneath.
 */
export default function FullScreenPlayer({ showScrollCue = false, onExploreClick }) {
  const {
    playlists,
    filteredTracks,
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
    zenMode,
    backgroundMode,
    analyserRef,
    togglePlay,
    playTrack,
    nextTrack,
    prevTrack,
    seekTo,
    setVolumeLevel,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    selectPlaylist,
    setZenMode,
    setBackgroundMode,
    addLocalTracks,
    removeCustomTrack,
  } = useMusic();

  const [queueOpen, setQueueOpen] = useState(false);

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const accent = currentTrack?.accentColor || '#67d4e4';
  const effectiveVolume = isMuted ? 0 : volume;

  const cycleBackgroundMode = () => {
    const idx = BACKGROUND_MODES.findIndex((m) => m.id === backgroundMode);
    const next = BACKGROUND_MODES[(idx + 1) % BACKGROUND_MODES.length];
    setBackgroundMode(next.id);
  };

  const activeBgLabel =
    BACKGROUND_MODES.find((m) => m.id === backgroundMode)?.label || 'Auto (Track Sync)';
  const resolvedScene =
    backgroundMode === 'auto' ? currentTrack?.scene || 'meadow-blush' : backgroundMode;

  return (
    <section
      aria-label="FreeWill Music Experience"
      className="pointer-events-none relative flex min-h-screen w-full flex-col justify-between px-4 pb-8 pt-24 sm:px-8 lg:px-14"
    >
      {/* Top ambient status & scene bar */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: zenMode ? 0 : 1, y: 0 }}
          className={`flex items-center gap-2.5 rounded-full glass-pill px-3.5 py-1.5 text-xs tracking-wide text-silvermist ${
            zenMode ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${isPlaying ? 'animate-pulse' : ''}`}
            style={{ backgroundColor: accent, boxShadow: isPlaying ? `0 0 10px ${accent}` : 'none' }}
          />
          <span className="font-mono uppercase text-[11px] text-ivory/90">
            {isPlaying ? 'Now Playing' : 'Session Ready'}
          </span>
          <span className="hidden sm:inline text-white/30">•</span>
          <span className="hidden sm:inline text-ivory/80">{currentTrack?.mood}</span>
        </motion.div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          {!zenMode && (
            <button
              type="button"
              onClick={cycleBackgroundMode}
              className="glass-pill flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-ivory/90 transition hover:border-white/25 hover:text-white"
              title="Switch interactive 3D background or HD artwork"
            >
              <Sparkles className="h-3.5 w-3.5 text-auracyan" />
              <span>Scene: {activeBgLabel}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setZenMode((prev) => !prev)}
            className="glass-pill flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-ivory/85 transition hover:border-white/25 hover:text-white"
            title="Toggle Zen Focus Mode (Z)"
          >
            {zenMode ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>{zenMode ? 'Show UI' : 'Zen Mode'}</span>
          </button>

          {!zenMode && (
            <button
              type="button"
              onClick={() => setQueueOpen((prev) => !prev)}
              className={`glass-pill flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                queueOpen
                  ? 'border-white/30 bg-white/15 text-white'
                  : 'text-ivory/85 hover:border-white/25 hover:text-white'
              }`}
              aria-expanded={queueOpen}
            >
              <ListMusic className="h-3.5 w-3.5" />
              <span>Playlists &amp; Queue</span>
            </button>
          )}
        </div>
      </div>

      {/* Main focal area */}
      <div className="mx-auto my-auto flex w-full max-w-5xl flex-col items-center py-6 text-center">
        <AnimatePresence mode="wait">
          {!zenMode && (
            <motion.div
              key={currentTrack?.id}
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center"
            >
              {/* Floating Album Art */}
              <div className="pointer-events-auto relative mb-7">
                <div
                  className="pointer-events-none absolute -inset-6 rounded-full blur-3xl transition-opacity duration-700"
                  style={{
                    background: `radial-gradient(circle, ${accent}48 0%, transparent 70%)`,
                    opacity: isPlaying ? 0.9 : 0.4,
                  }}
                />
                <motion.div
                  animate={{
                    scale: isPlaying ? [1, 1.018, 1] : 1,
                  }}
                  transition={{
                    duration: 4.5,
                    repeat: isPlaying ? Infinity : 0,
                    ease: 'easeInOut',
                  }}
                  className="relative h-44 w-44 overflow-hidden rounded-3xl border border-white/15 shadow-glass sm:h-52 sm:w-52"
                >
                  <img
                    src={currentTrack?.coverImage}
                    alt={`${currentTrack?.title} cover artwork`}
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-white/10" />
                </motion.div>
              </div>

              <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.26em] text-ivory/80 drop-shadow">
                {currentTrack?.album}
              </p>

              <h1 className="font-display text-3xl font-bold tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)] sm:text-5xl md:text-6xl">
                {currentTrack?.title}
              </h1>
              <p className="mt-2 text-sm font-medium text-ivory/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)] sm:text-base">
                {currentTrack?.artist}
                <span className="mx-2 text-white/35">•</span>
                <span className="text-white/75">Code Without Limits. Create Without Permission.</span>
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Live Waveform Visualizer */}
        <div className={`w-full max-w-2xl transition-all duration-500 ${zenMode ? 'mt-16 max-w-3xl' : 'mt-7'}`}>
          <AudioVisualizer
            analyserRef={analyserRef}
            isPlaying={isPlaying}
            accentColor={accent}
            bars={48}
            height={zenMode ? 88 : 54}
          />
        </div>

        {/* Glassmorphic Control Deck */}
        <motion.div
          layout
          className={`pointer-events-auto mt-6 w-full max-w-2xl rounded-3xl glass-panel p-5 sm:p-6 shadow-glass transition-opacity duration-500 ${
            zenMode ? 'bg-black/35 backdrop-blur-md border-white/10' : ''
          }`}
        >
          {audioError && (
            <div className="mb-4 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
              {audioError}
            </div>
          )}

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="relative flex h-5 items-center">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full transition-[width] duration-100"
                  style={{
                    width: `${progress}%`,
                    background: `linear-gradient(90deg, ${accent}, #ffffff)`,
                  }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={0.1}
                value={currentTime}
                onChange={(e) => seekTo(parseFloat(e.target.value))}
                aria-label="Seek track position"
                className="freewill-slider absolute inset-0 h-full w-full"
              />
            </div>
            <div className="mt-1 flex justify-between font-mono text-[11px] text-silvermist">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Primary Transport + Volume */}
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2 sm:w-36">
              <button
                type="button"
                onClick={toggleShuffle}
                aria-label="Toggle shuffle"
                title="Shuffle (S)"
                className={`rounded-full p-2.5 transition ${
                  isShuffle
                    ? 'bg-white/15 text-white'
                    : 'text-silvermist hover:bg-white/10 hover:text-white'
                }`}
                style={isShuffle ? { color: accent } : undefined}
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
                    ? 'bg-white/15 text-white'
                    : 'text-silvermist hover:bg-white/10 hover:text-white'
                }`}
                style={repeatMode !== 'off' ? { color: accent } : undefined}
              >
                {repeatMode === 'one' ? (
                  <Repeat1 className="h-4 w-4" />
                ) : (
                  <Repeat className="h-4 w-4" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-4">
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
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                title="Play / Pause (Space)"
                className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-obsidian shadow-[0_0_32px_rgba(255,255,255,0.28)] transition hover:bg-ivory"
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

            <div className="flex items-center gap-2.5 sm:w-36 sm:justify-end">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                title="Mute / Unmute (M)"
                className="rounded-full p-2 text-silvermist transition hover:bg-white/10 hover:text-white"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <div className="relative flex h-5 w-24 items-center">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-white/85"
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

          {!zenMode && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-white/10 pt-3 text-[11px] text-silvermist/80">
              <span>
                <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-ivory">Space</kbd> Play/Pause
              </span>
              <span>
                <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-ivory">M</kbd> Mute
              </span>
              <span>
                <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-ivory">Z</kbd> Zen Mode
              </span>
              {resolvedScene !== 'artwork' && (
                <>
                  <span className="hidden sm:inline text-white/40">•</span>
                  <span className="text-auracyan/90">
                    {resolvedScene === 'floating-meadow'
                      ? 'Move pointer over meadow to part grass • Tap sky/grass for butterflies'
                      : 'Move pointer across grass to part blades'}
                  </span>
                </>
              )}
            </div>
          )}
        </motion.div>
      </div>

      {/* Bottom tagline / scroll cue */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        <p className="hidden text-xs tracking-wide text-ivory/80 drop-shadow sm:block">
          &ldquo;A little music. A lot of freedom. Unlimited creativity.&rdquo;
        </p>

        {showScrollCue && !zenMode && (
          <button
            type="button"
            onClick={onExploreClick}
            className="pointer-events-auto mx-auto flex items-center gap-2 rounded-full glass-pill px-4 py-1.5 text-xs font-medium text-ivory/90 transition hover:border-white/25 hover:text-white sm:mx-0"
          >
            <span>Discover Community Creations</span>
            <span className="animate-bounce text-auracyan">↓</span>
          </button>
        )}
      </div>

      {/* Slide-over Playlist & Queue Drawer */}
      <AnimatePresence>
        {queueOpen && !zenMode && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setQueueOpen(false)}
              className="pointer-events-auto fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 280, damping: 30 }}
              className="pointer-events-auto fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col glass-panel-strong border-l border-white/10 p-6"
              aria-label="Playlist Queue"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <Disc3 className="h-5 w-5 text-auracyan" />
                  <div>
                    <h2 className="font-display text-lg font-bold text-white">Music Sessions</h2>
                    <p className="text-xs text-silvermist">Configured in src/data/musicConfig.js</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setQueueOpen(false)}
                  aria-label="Close playlist drawer"
                  className="rounded-full p-2 text-silvermist transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Scene Override Selector */}
              <div className="mt-4">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-silvermist">
                  Background Environment
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {BACKGROUND_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setBackgroundMode(m.id)}
                      className={`rounded-xl border px-3 py-1.5 text-left text-xs font-medium transition ${
                        backgroundMode === m.id
                          ? 'border-auracyan/50 bg-auracyan/15 text-white'
                          : 'border-white/10 bg-white/[0.03] text-silvermist hover:text-white'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Playlist Filters */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  {playlists.map((pl) => {
                    const active = activePlaylistId === pl.id;
                    return (
                      <button
                        key={pl.id}
                        type="button"
                        onClick={() => selectPlaylist(pl.id)}
                        className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                          active
                            ? 'bg-white text-obsidian'
                            : 'border border-white/10 bg-white/5 text-silvermist hover:border-white/25 hover:text-white'
                        }`}
                      >
                        {pl.name}
                      </button>
                    );
                  })}
                </div>

                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-auracyan/40 bg-auracyan/15 px-3 py-1 text-xs font-medium text-auracyan transition hover:bg-auracyan/25">
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Songs</span>
                  <input
                    type="file"
                    accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac,.aac"
                    multiple
                    onChange={(e) => {
                      if (e.target.files?.length) {
                        addLocalTracks(e.target.files);
                        e.target.value = '';
                      }
                    }}
                    className="sr-only"
                  />
                </label>
              </div>

              {/* Track List */}
              <div className="mt-4 flex-1 space-y-2 overflow-y-auto pr-1">
                {filteredTracks.map((track, idx) => {
                  const isCurrent = track.id === currentTrack?.id;
                  return (
                    <div
                      key={track.id}
                      className={`group flex w-full items-center gap-2 rounded-2xl border p-3 transition ${
                        isCurrent
                          ? 'border-white/25 bg-white/10'
                          : 'border-transparent bg-white/[0.03] hover:border-white/10 hover:bg-white/[0.07]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => playTrack(track.id)}
                        className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
                      >
                        <span className="w-5 text-center font-mono text-xs text-silvermist">
                          {isCurrent && isPlaying ? '▶' : String(idx + 1).padStart(2, '0')}
                        </span>
                        <img
                          src={track.coverImage}
                          alt={track.title}
                          className="h-11 w-11 rounded-xl object-cover ring-1 ring-white/10"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-white">{track.title}</p>
                          <p className="truncate text-xs text-silvermist">
                            {track.artist} • {track.mood}
                          </p>
                        </div>
                      </button>

                      {track.isCustom && (
                        <button
                          type="button"
                          onClick={() => removeCustomTrack(track.id)}
                          aria-label={`Remove ${track.title}`}
                          title="Remove track from queue"
                          className="rounded-full p-1.5 text-silvermist/70 transition hover:bg-white/10 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}

                      {isCurrent && (
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: track.accentColor }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 text-xs text-silvermist">
                <p className="font-medium text-ivory">Add songs anytime</p>
                <p className="mt-1 leading-relaxed text-silvermist/80">
                  Click <strong className="text-auracyan">Add Songs</strong> above for instant playback, or save files permanently in{' '}
                  <code className="text-ivory">public/music/</code> and list them in{' '}
                  <code className="text-ivory">musicConfig.js</code>.
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}
