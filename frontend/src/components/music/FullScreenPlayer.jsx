import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Disc3,
  EyeOff,
  Headphones,
  Heart,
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
import SpotifyConsole from './SpotifyConsole';
import {
  BloomingCassettePlayer,
  BotanicalVinylOverlay,
  PressedFlowerTaupePlayer,
  SymmetricalWave,
  TornKraftLotusPlayer,
} from './ThemePlayerSkins';
import { PICTURE_DISCS_12, PictureDiscArtSvg } from './BotanicalVinylWall12';

/**
 * Dedicated `/music` Turntable Stage inspired by Screenshot 2:
 * Large brushed-aluminum/titanium square plinth, oversized grooved rotating vinyl circle
 * with fitted spinning inner album artwork, articulating tonearm, and physical Off/On switch.
 */
export default function FullScreenPlayer({ onScrollToEarbuds }) {
  const { isLight } = useTheme();
  const [showConsole, setShowConsole] = useState(false);
  const [likedTrack, setLikedTrack] = useState(false);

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
    selectedPictureDiscId,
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
    playEnigmaChildInUs,
    addLocalTracks,
  } = useMusic();

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const effectiveVolume = isMuted ? 0 : volume;
  const isSpotifySource = sourceMode === 'spotify-sdk' || sourceMode === 'spotify-embed';
  const resolvedScene = backgroundMode === 'auto' ? currentTrack?.scene || 'meadow-blush' : backgroundMode;

  const skinLabelMap = {
    'lantern-lotus': 'Kraft Lotus Note',
    'meadow-blush': 'Wildflower Cassette',
    'butterfly-drift': 'Wildflower Cassette',
    'floating-meadow': 'Vine Picture Disc',
    'glyph-meadow': 'Daisy Record Disc',
    artwork: 'Pressed Flower Studio',
  };

  const cycleBackgroundMode = () => {
    const idx = BACKGROUND_MODES.findIndex((m) => m.id === backgroundMode);
    const next = BACKGROUND_MODES[(idx + 1) % BACKGROUND_MODES.length];
    setBackgroundMode(next.id);
  };

  const activeBgLabel =
    BACKGROUND_MODES.find((m) => m.id === backgroundMode)?.label || 'Auto (Track Sync)';
  const activePlaylist =
    playlists.find((p) => p.id === activePlaylistId) || {
      name: 'FreeWill Session',
      description: 'Hi-res interactive studio soundscape.',
    };

  return (
    <section
      aria-label="FreeWill Turntable Music Stage"
      className="pointer-events-none relative flex min-h-screen w-full flex-col justify-between px-4 pb-10 pt-20 sm:px-8 sm:pt-24 lg:px-14"
    >
      {/* Top Hardware Telemetry & Environment Bar */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2.5">
        <div
          className={`pointer-events-auto flex items-center gap-2.5 rounded-full px-4 py-1.5 text-xs ${
            isLight
              ? 'border-2 border-ink bg-butter font-bold text-ink shadow-[3px_3px_0px_#171717]'
              : 'solid-pill text-ivory'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${isPlaying ? 'animate-pulse' : ''}`}
            style={{ backgroundColor: isSpotifySource ? '#1ed760' : isLight ? '#E93632' : '#67d4e4' }}
          />
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em]">
            {activePlaylist.name} //{' '}
            {sourceMode === 'spotify-sdk'
              ? 'SPOTIFY'
              : sourceMode === 'spotify-embed'
                ? 'LINK'
                : sourceMode === 'youtube'
                  ? 'FULL TRACK'
                  : 'HQ STUDIO'}
          </span>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={cycleBackgroundMode}
            className={`solid-pill flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              isLight ? 'font-bold text-ink' : 'text-white hover:border-white/35'
            }`}
            title={`Active deck style: ${skinLabelMap[resolvedScene] || 'Brushed Vinyl'}`}
          >
            <Sparkles className={`h-3.5 w-3.5 ${isLight ? 'text-cobalt' : 'text-ivory'}`} />
            <span>
              {activeBgLabel} · {skinLabelMap[resolvedScene] || 'Vinyl Deck'}
            </span>
          </button>

          <button
            type="button"
            onClick={enterZenMode}
            className={`solid-pill flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              isLight ? 'font-bold text-ink' : 'text-white hover:border-white/35'
            }`}
            title="Hide UI to admire the full interactive canvas (Z)"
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
            className={`solid-pill flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              isLight ? 'font-bold text-ink' : 'text-white hover:border-white/35'
            }`}
            aria-expanded={queueOpen || showConsole}
          >
            <ListMusic className="h-3.5 w-3.5" />
            <span>{showConsole ? 'Hide Console' : 'Tracks & Spotify'}</span>
          </button>
        </div>
      </div>

      {/* Quick Scene & Botanical Deck Switcher Pills */}
      <div className="mx-auto mt-3 flex w-full max-w-6xl flex-wrap items-center gap-1.5 pointer-events-auto">
        {BACKGROUND_MODES.map((mode) => {
          const active = backgroundMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => setBackgroundMode(mode.id)}
              className={`rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
                active
                  ? isLight
                    ? 'border-2 border-ink bg-cherry text-offwhite shadow-[2px_2px_0px_#171717]'
                    : 'border border-white/50 bg-white text-[#11131a]'
                  : isLight
                    ? 'border border-ink/25 bg-offwhite/85 text-ink/80 hover:bg-butter'
                    : 'border border-white/15 bg-black/40 text-ivory/75 hover:border-white/35 hover:text-white'
              }`}
            >
              {mode.label}
            </button>
          );
        })}
      </div>

      {/* Main Theme-Matched Deck Stage */}
      <div className="mx-auto my-auto w-full max-w-6xl py-5">
        <div
          className={`grid items-center gap-8 ${
            showConsole ? 'lg:grid-cols-[1.15fr_0.85fr]' : 'lg:grid-cols-12'
          }`}
        >
          {/* LEFT / CENTER: Theme-Matched Interactive Instrument */}
          <motion.div
            key={resolvedScene}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-auto flex flex-col items-center ${
              showConsole ? '' : 'lg:col-span-6 lg:items-end'
            }`}
          >
            {resolvedScene === 'lantern-lotus' ? (
              <TornKraftLotusPlayer
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                isBuffering={isBuffering}
                currentTime={currentTime}
                duration={duration}
                isShuffle={isShuffle}
                repeatMode={repeatMode}
                likedTrack={likedTrack}
                onToggleLike={() => setLikedTrack((prev) => !prev)}
                onTogglePlay={togglePlay}
                onPrev={prevTrack}
                onNext={nextTrack}
                onSeek={seekTo}
                onToggleShuffle={toggleShuffle}
                onCycleRepeat={cycleRepeat}
                onOpenQueue={() => setShowConsole((prev) => !prev)}
              />
            ) : resolvedScene === 'meadow-blush' || resolvedScene === 'butterfly-drift' ? (
              <BloomingCassettePlayer
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                isBuffering={isBuffering}
                currentTime={currentTime}
                duration={duration}
                onTogglePlay={togglePlay}
                onPrev={prevTrack}
                onNext={nextTrack}
                onSeek={seekTo}
              />
            ) : resolvedScene === 'artwork' ? (
              <PressedFlowerTaupePlayer
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                isBuffering={isBuffering}
                currentTime={currentTime}
                duration={duration}
                isShuffle={isShuffle}
                repeatMode={repeatMode}
                onTogglePlay={togglePlay}
                onPrev={prevTrack}
                onNext={nextTrack}
                onSeek={seekTo}
                onToggleShuffle={toggleShuffle}
                onCycleRepeat={cycleRepeat}
                SymmetricalWaveComponent={SymmetricalWave}
                analyserRef={analyserRef}
              />
            ) : (
              /* Brushed Metal Turntable Deck with Vine (`floating-meadow`) or Daisy (`glyph-meadow`) Picture Disc */
              <div
                className={`relative flex aspect-square w-full max-w-[380px] items-center justify-center rounded-[2.2rem] p-5 sm:max-w-[420px] ${
                  isLight
                    ? 'border-[3px] border-ink bg-[linear-gradient(145deg,#e4e6ea_0%,#cfd2d8_55%,#bdc1c9_100%)] shadow-[10px_10px_0px_#171717]'
                    : 'border border-white/20 bg-[linear-gradient(145deg,#252831_0%,#161920_55%,#0f1116_100%)] shadow-[0_32px_90px_rgba(0,0,0,0.8)]'
                }`}
              >
                {/* Subtle Etched Metallic Grain Sheen */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-[2.2rem] opacity-25"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(90deg, rgba(255,255,255,0.12) 0px, rgba(255,255,255,0.12) 1px, transparent 1px, transparent 3px)',
                  }}
                />

                {/* Top-Left Etched FreeWill Crest */}
                <div
                  className={`pointer-events-none absolute left-5 top-5 flex h-7 w-7 items-center justify-center rounded-full border font-mono text-[10px] font-bold ${
                    isLight ? 'border-black/25 text-black/45' : 'border-white/20 text-white/45'
                  }`}
                >
                  FW
                </div>

                {/* LARGE Rotating Vinyl Circle + Botanical Picture-Disc Art */}
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause record' : 'Spin record'}
                  className="group relative flex h-[86%] w-[86%] items-center justify-center rounded-full bg-[#0c0d10] shadow-[inset_0_4px_14px_rgba(255,255,255,0.14),0_18px_40px_rgba(0,0,0,0.55)] ring-4 ring-black/20 focus:outline-none"
                >
                  {/* Rotating Assembly: Grooves + Botanical Overlay + Center Artwork */}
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
                    {/* Diagonal Vinyl Specular Light Cones */}
                    <div
                      className="pointer-events-none absolute inset-0 rounded-full opacity-35"
                      style={{
                        background:
                          'conic-gradient(from 35deg, transparent 0deg, rgba(255,255,255,0.35) 28deg, transparent 62deg, transparent 180deg, rgba(255,255,255,0.28) 210deg, transparent 245deg)',
                      }}
                    />

                    {/* Painted Botanical Picture Disc Overlay (or selected 12-disc Edition) */}
                    {selectedPictureDiscId ? (
                      <>
                        <PictureDiscArtSvg
                          discId={selectedPictureDiscId}
                          className="pointer-events-none relative z-20 h-full w-full"
                        />
                        <div
                          className="pointer-events-none absolute z-10 h-[32%] w-[32%] rounded-full border border-white/25 shadow-inner"
                          style={{
                            backgroundColor:
                              PICTURE_DISCS_12.find((d) => d.id === selectedPictureDiscId)
                                ?.labelColor || '#dfd2b5',
                          }}
                        />
                      </>
                    ) : (
                      <BotanicalVinylOverlay
                        variant={resolvedScene === 'glyph-meadow' ? 'daisy' : 'vine'}
                        currentTrack={currentTrack}
                      />
                    )}

                    {/* Center Album Artwork (hidden behind vintage daisy label or 12-disc edition) */}
                    {resolvedScene !== 'glyph-meadow' && !selectedPictureDiscId && (
                      <div
                        className={`relative z-10 h-[48%] w-[48%] overflow-hidden rounded-full border-2 shadow-[0_0_24px_rgba(0,0,0,0.75)] ${
                          resolvedScene === 'floating-meadow'
                            ? 'border-[#6da149] ring-4 ring-[#2e4c21]/70'
                            : 'border-black/80 bg-[#14161a]'
                        }`}
                      >
                        <img
                          src={currentTrack?.coverImage}
                          alt={`${currentTrack?.title} vinyl label`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}

                    {/* Brushed Center Spindle Pin */}
                    <div className="absolute z-30 h-4 w-4 rounded-full border border-black/60 bg-[radial-gradient(circle_at_35%_35%,#ffffff,#8f949e)] shadow" />
                  </div>
                </button>

                {/* Articulating Tonearm Assembly (Top-Right Gimbal -> Drops onto Vinyl on Play) */}
                <div
                  className="pointer-events-none absolute right-4 top-4 z-30 h-56 w-20 sm:h-64"
                  aria-hidden="true"
                >
                  {/* Pivot Base Socket */}
                  <div
                    className={`absolute right-2 top-2 flex h-12 w-12 items-center justify-center rounded-full border shadow-lg ${
                      isLight
                        ? 'border-black/25 bg-[radial-gradient(circle,#26282e,#0f1014)]'
                        : 'border-white/20 bg-[radial-gradient(circle,#363a44,#101218)]'
                    }`}
                  >
                    <div className="h-6 w-6 rounded-full bg-[linear-gradient(135deg,#e5e7eb,#6b7280)] shadow-inner" />
                  </div>

                  {/* Pivoting Metallic Arm + Headshell Stylus */}
                  <div
                    className="absolute right-[30px] top-[28px] origin-top transition-transform duration-700 ease-out"
                    style={{
                      transform: isPlaying ? 'rotate(24deg)' : 'rotate(-6deg)',
                    }}
                  >
                    <div className="mx-auto -mt-5 h-5 w-4 rounded-sm border border-black/35 bg-[linear-gradient(90deg,#9ca3af,#f3f4f6,#6b7280)] shadow" />
                    <div className="mx-auto h-40 w-[4px] rounded-full bg-[linear-gradient(90deg,#9ca3af,#ffffff,#6b7280)] shadow-[2px_4px_8px_rgba(0,0,0,0.45)] sm:h-48" />
                    <div className="mx-auto -mt-1 flex h-6 w-3.5 rotate-[14deg] flex-col items-center justify-end rounded-sm border border-black/40 bg-[#1a1c22] pb-1 shadow-md">
                      <span className="h-1 w-1 rounded-full bg-white" />
                    </div>
                  </div>
                </div>

                {/* Bottom-Left Hardware On/Off Toggle Lever */}
                <button
                  type="button"
                  onClick={togglePlay}
                  title={isPlaying ? 'Switch Turntable OFF' : 'Switch Turntable ON'}
                  aria-label="Toggle turntable power"
                  className="absolute bottom-4 left-5 z-20 flex flex-col items-center gap-1"
                >
                  <div
                    className={`flex h-9 w-5 flex-col items-center justify-between rounded-full border p-0.5 shadow-inner ${
                      isLight ? 'border-black/30 bg-black/15' : 'border-white/20 bg-black/50'
                    }`}
                  >
                    <span
                      className={`h-4 w-3.5 rounded-full transition-transform duration-300 ${
                        isPlaying ? 'translate-y-3.5 bg-[#1ed760]' : 'translate-y-0 bg-[#18191f]'
                      }`}
                    />
                  </div>
                  <span
                    className={`font-mono text-[8px] font-bold uppercase tracking-wider ${
                      isLight ? 'text-black/60' : 'text-white/55'
                    }`}
                  >
                    {isPlaying ? 'ON' : 'OFF'}
                  </span>
                </button>

                {/* Bottom-Right Pitch / Mute Hardware Slider */}
                <button
                  type="button"
                  onClick={toggleMute}
                  title={isMuted ? 'Unmute audio' : 'Mute audio'}
                  aria-label="Toggle sound mute"
                  className="absolute bottom-4 right-5 z-20 flex flex-col items-center gap-1"
                >
                  <div
                    className={`flex h-9 w-5 flex-col items-center justify-center rounded-md border p-0.5 shadow-inner ${
                      isLight ? 'border-black/25 bg-black/15' : 'border-white/20 bg-black/50'
                    }`}
                  >
                    <span
                      className={`h-3.5 w-3.5 rounded-sm transition-transform ${
                        isMuted ? 'translate-y-2 bg-cherry' : '-translate-y-2 bg-[#18191f]'
                      }`}
                    />
                  </div>
                  <span
                    className={`font-mono text-[8px] font-bold uppercase ${
                      isLight ? 'text-black/60' : 'text-white/55'
                    }`}
                  >
                    {isMuted ? 'MUTE' : 'HI-FI'}
                  </span>
                </button>
              </div>
            )}
          </motion.div>

          {/* RIGHT COLUMN: Clean Metadata, HQ Badges, Controls & Toggleable Console */}
          <div className={showConsole ? '' : 'lg:col-span-6'}>
            <div
              className={`pointer-events-auto rounded-[2rem] p-6 sm:p-8 ${
                isLight
                  ? 'border-[3px] border-ink bg-offwhite text-ink shadow-[8px_8px_0px_#171717]'
                  : 'liquid-glass text-white'
              }`}
            >
              {audioError && (
                <div className="mb-4 rounded-2xl border border-amber-400/50 bg-amber-400/15 px-4 py-2 text-xs text-amber-200">
                  {audioError}
                </div>
              )}

              {/* Title + Artist + Badges + Heart mirroring Screenshot 2 bottom card */}
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h1
                    className={`truncate text-3xl font-bold uppercase tracking-tight sm:text-4xl ${
                      isLight ? 'font-poster text-ink' : 'font-display text-white'
                    }`}
                  >
                    {currentTrack?.title}
                  </h1>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span
                      className={`text-sm font-medium ${
                        isLight ? 'text-ink/80' : 'text-ivory/85'
                      }`}
                    >
                      {currentTrack?.artist}
                    </span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${
                        isLight
                          ? 'border border-ink bg-butter text-ink'
                          : 'border border-white/25 bg-white/10 text-ivory'
                      }`}
                    >
                      HQ
                    </span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${
                        isLight
                          ? 'border border-ink bg-cream text-ink'
                          : 'border border-white/25 bg-white/10 text-ivory'
                      }`}
                    >
                      {isSpotifySource ? 'SPOTIFY' : '24-BIT'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setLikedTrack((prev) => !prev)}
                  aria-label="Favorite current track"
                  className={`flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 font-mono text-xs font-bold transition ${
                    isLight
                      ? likedTrack
                        ? 'border-2 border-ink bg-cherry text-offwhite'
                        : 'border-2 border-ink bg-cream text-ink hover:bg-butter'
                      : likedTrack
                        ? 'border border-rose-400/50 bg-rose-500/20 text-rose-300'
                        : 'border border-white/15 bg-white/5 text-ivory/75 hover:text-white'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${likedTrack ? 'fill-current' : ''}`} />
                  <span>{likedTrack ? 'Saved' : 'Like'}</span>
                </button>
              </div>

              {/* Symmetrical Waveform */}
              <div className="my-5">
                <SymmetricalWave analyserRef={analyserRef} isPlaying={isPlaying} isLight={isLight} />
              </div>

              {/* Scrubbable Progress Rail */}
              <div className="mb-4">
                <div className="relative flex h-4 items-center">
                  <div
                    className={`h-[3px] w-full overflow-hidden rounded-full ${
                      isLight ? 'bg-ink/20' : 'bg-white/20'
                    }`}
                  >
                    <div
                      className="h-full rounded-full transition-[width] duration-150"
                      style={{
                        width: `${progress}%`,
                        backgroundColor: isSpotifySource
                          ? '#1ed760'
                          : isLight
                            ? '#304FC5'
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
                <div
                  className={`mt-1 flex justify-between font-mono text-[10px] font-semibold ${
                    isLight ? 'text-ink/70' : 'text-ivory/65'
                  }`}
                >
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Transport + Volume Row */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={toggleShuffle}
                    aria-label="Toggle shuffle"
                    className={`rounded-full p-2 transition ${
                      isShuffle
                        ? isLight
                          ? 'border-2 border-ink bg-butter text-ink'
                          : 'solid-lens text-white'
                        : isLight
                          ? 'text-ink/65 hover:text-ink'
                          : 'text-ivory/70 hover:text-white'
                    }`}
                  >
                    <Shuffle className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={prevTrack}
                    aria-label="Previous track"
                    className={`rounded-full p-2 transition ${
                      isLight ? 'text-ink hover:bg-cream' : 'text-ivory/80 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <SkipBack className="h-5 w-5" />
                  </button>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.07 }}
                    whileTap={{ scale: 0.93 }}
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    className={`flex h-12 w-12 items-center justify-center rounded-full shadow-lg transition ${
                      isLight
                        ? 'border-2 border-ink bg-cherry text-offwhite hover:bg-cobalt'
                        : 'solid-lens text-white'
                    }`}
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
                    className={`rounded-full p-2 transition ${
                      isLight ? 'text-ink hover:bg-cream' : 'text-ivory/80 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <SkipForward className="h-5 w-5" />
                  </button>

                  <button
                    type="button"
                    onClick={cycleRepeat}
                    aria-label={`Repeat mode: ${repeatMode}`}
                    className={`rounded-full p-2 transition ${
                      repeatMode !== 'off'
                        ? isLight
                          ? 'border-2 border-ink bg-butter text-ink'
                          : 'solid-lens text-white'
                        : isLight
                          ? 'text-ink/65 hover:text-ink'
                          : 'text-ivory/70 hover:text-white'
                    }`}
                  >
                    {repeatMode === 'one' ? (
                      <Repeat1 className="h-4 w-4" />
                    ) : (
                      <Repeat className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {/* Volume */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Unmute' : 'Mute'}
                    className={isLight ? 'text-ink' : 'text-ivory/80 hover:text-white'}
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>
                  <div className="relative flex h-4 w-20 items-center">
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
              </div>

              {/* Spotify Quick Connect Bar */}
              <div
                className={`mt-5 flex flex-wrap items-center justify-between gap-2 pt-4 ${
                  isLight ? 'border-t-2 border-ink/15' : 'border-t border-white/10'
                }`}
              >
                <div className="flex flex-wrap gap-2">
                  {resolvedScene === 'lantern-lotus' && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          playEnigmaChildInUs();
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
                          isLight
                            ? 'border-2 border-ink bg-[#ffd5e1] text-ink hover:bg-butter'
                            : 'border border-[#ff9aaa]/55 bg-[#ff9aaa]/15 text-[#ffd5e1] hover:bg-[#ff9aaa]/25'
                        }`}
                      >
                        <Sparkles className="h-3.5 w-3.5 text-[#ff9aaa]" />
                        <span>Play Enigma · Child in Us (Full)</span>
                      </button>

                      <label
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
                          isLight
                            ? 'border-2 border-ink bg-cream text-ink hover:bg-butter'
                            : 'border border-white/20 bg-white/[0.06] text-ivory hover:bg-white/15'
                        }`}
                      >
                        <span>+ Devotional MP3</span>
                        <input
                          type="file"
                          multiple
                          accept="audio/*,.mp3,.wav,.ogg,.m4a"
                          className="sr-only"
                          onChange={(e) => {
                            if (e.target.files?.length) {
                              addLocalTracks(e.target.files, 'devotional-lotus');
                            }
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      switchSourceMode('spotify-sdk');
                      setShowConsole(true);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
                      isLight
                        ? 'border-2 border-ink bg-butter text-ink hover:bg-cream'
                        : 'border border-white/20 bg-white/[0.06] text-ivory hover:bg-white/15'
                    }`}
                  >
                    <Disc3 className="h-3.5 w-3.5 text-[#1ed760]" />
                    <span>Spotify Account</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      switchSourceMode('spotify-embed');
                      setShowConsole(true);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
                      isLight
                        ? 'border-2 border-ink bg-cream text-ink hover:bg-butter'
                        : 'border border-white/20 bg-white/[0.06] text-ivory hover:bg-white/15'
                    }`}
                  >
                    <Radio className="h-3.5 w-3.5 text-[#1ed760]" />
                    <span>Paste Link</span>
                  </button>
                </div>

                <span
                  className={`font-mono text-[10px] ${
                    isLight ? 'font-semibold text-ink/60' : 'text-ivory/55'
                  }`}
                >
                  {resolvedScene === 'lantern-lotus'
                    ? 'Devotional Lotus Set Active'
                    : 'Tap record to spin'}
                </span>
              </div>
            </div>

            {/* Expandable Studio & Spotify Console */}
            <AnimatePresence>
              {showConsole && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  transition={{ duration: 0.22 }}
                  className="pointer-events-auto mt-5 flex h-[420px] flex-col rounded-[2rem] liquid-glass p-5"
                >
                  <SpotifyConsole />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Bottom Cue to Botanical Gallery & 3D Earbuds Collection */}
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
          <span>View All Botanical Players &amp; 3D Cases</span>
          <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
        </button>
      </div>
    </section>
  );
}
