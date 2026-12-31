import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Headphones, Sparkles } from 'lucide-react';
import { useMusic } from '../../context/MusicContext';
import { useTheme } from '../../context/ThemeContext';
import {
  BloomingCassettePlayer,
  BotanicalPictureDisc,
  PressedFlowerTaupePlayer,
  TornKraftLotusPlayer,
} from './ThemePlayerSkins';

/**
 * Interactive Showcase Section inside `/music` displaying all Botanical & Analog
 * player components together — every control is live and connected to MusicContext.
 */
export default function BotanicalMusicGallery({ onScrollToTop, onScrollToEarbuds }) {
  const { isLight } = useTheme();
  const [likedTrack, setLikedTrack] = useState(false);

  const {
    currentTrack,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    isShuffle,
    repeatMode,
    backgroundMode,
    analyserRef,
    togglePlay,
    nextTrack,
    prevTrack,
    seekTo,
    toggleShuffle,
    cycleRepeat,
    setQueueOpen,
    setBackgroundMode,
  } = useMusic();

  const resolvedScene =
    backgroundMode === 'auto' ? currentTrack?.scene || 'meadow-blush' : backgroundMode;

  const activateStage = (sceneId) => {
    setBackgroundMode(sceneId);
    onScrollToTop?.();
  };

  const renderCardHeader = (label, sceneId, darkSurface = true) => {
    const isActive = resolvedScene === sceneId;
    return (
      <div className="mb-4 flex items-center justify-between gap-2">
        <span
          className={`font-mono text-[10px] font-bold uppercase tracking-[0.16em] ${
            darkSurface ? 'text-white/75' : 'text-[#181512]/80'
          }`}
        >
          {label}
        </span>
        <button
          type="button"
          onClick={() => activateStage(sceneId)}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-wider transition ${
            isActive
              ? 'bg-[#1ed760] text-[#111]'
              : darkSurface
                ? 'border border-white/25 bg-white/10 text-white hover:bg-white/20'
                : 'border border-[#171717]/25 bg-black/5 text-[#171717] hover:bg-[#FFF06A]'
          }`}
        >
          {isActive ? <Check className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
          <span>{isActive ? 'Active Stage' : 'Use Stage'}</span>
        </button>
      </div>
    );
  };

  return (
    <section
      aria-label="Botanical and Analog Music Components Collection"
      className="relative z-10 mx-auto w-full max-w-6xl px-4 py-14 sm:px-8 lg:px-12"
    >
      {/* Section Intro */}
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] ${
              isLight
                ? 'border-2 border-ink bg-butter text-ink shadow-[2px_2px_0px_#171717]'
                : 'solid-pill text-ivory'
            }`}
          >
            <Sparkles className="h-3 w-3" />
            All Botanical &amp; Retro Instruments
          </span>
          <h2
            className={`mt-3 text-3xl font-bold uppercase tracking-tight sm:text-4xl ${
              isLight ? 'font-poster text-ink' : 'font-display text-white'
            }`}
          >
            Play Any Component Below
          </h2>
          <p
            className={`mt-1.5 max-w-2xl text-sm ${
              isLight ? 'font-medium text-ink/75' : 'text-ivory/70'
            }`}
          >
            Every card is synchronized to the shared live audio engine—spin the botanical vinyls,
            pluck the torn lotus notes, rewind the wildflower cassette, or scrub the pressed-flower deck.
          </p>
        </div>

        {onScrollToEarbuds && (
          <button
            type="button"
            onClick={onScrollToEarbuds}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider transition ${
              isLight
                ? 'border-2 border-ink bg-cream text-ink shadow-[3px_3px_0px_#171717] hover:bg-butter'
                : 'solid-pill text-white hover:border-white/40'
            }`}
          >
            <Headphones className="h-3.5 w-3.5" />
            <span>Jump to 3D Cases</span>
          </button>
        )}
      </div>

      {/* Responsive 6-Card Component Exhibition Grid (plus RippedPaperBanner above) */}
      <div className="grid grid-cols-1 gap-7 md:grid-cols-2 xl:grid-cols-3">
        {/* 1. Reference 1: Night Lotus Kraft Strip */}
        <motion.article
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          className={`flex flex-col justify-between overflow-hidden rounded-[2rem] bg-[#0a0a0d] p-6 ${
            isLight
              ? 'border-[3px] border-ink shadow-[8px_8px_0px_#171717]'
              : 'border border-white/15 shadow-2xl'
          }`}
        >
          {renderCardHeader('01 · Night Lotus Kraft', 'lantern-lotus', true)}
          <div className="my-auto flex items-center justify-center py-4">
            <TornKraftLotusPlayer
              lotusLayout="left"
              currentTrack={currentTrack}
              isPlaying={isPlaying}
              isBuffering={isBuffering}
              currentTime={currentTime}
              duration={duration}
              isShuffle={isShuffle}
              repeatMode={repeatMode}
              likedTrack={likedTrack}
              onToggleLike={() => setLikedTrack((p) => !p)}
              onTogglePlay={togglePlay}
              onPrev={prevTrack}
              onNext={nextTrack}
              onSeek={seekTo}
              onToggleShuffle={toggleShuffle}
              onCycleRepeat={cycleRepeat}
              onOpenQueue={() => setQueueOpen(true)}
            />
          </div>
        </motion.article>

        {/* 2. Reference 2: Forest Vine Picture-Disc Vinyl */}
        <motion.article
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          className={`flex flex-col justify-between overflow-hidden rounded-[2rem] bg-[#f7f7f5] p-6 ${
            isLight
              ? 'border-[3px] border-ink shadow-[8px_8px_0px_#171717]'
              : 'border border-white/15 shadow-2xl'
          }`}
        >
          {renderCardHeader('02 · Forest Vine Picture-Disc', 'floating-meadow', false)}
          <div className="my-auto flex flex-col items-center justify-center py-3">
            <BotanicalPictureDisc
              variant="vine"
              currentTrack={currentTrack}
              isPlaying={isPlaying}
              onTogglePlay={togglePlay}
            />
            <p className="mt-4 font-mono text-[10px] font-bold uppercase tracking-widest text-[#2e4c21]">
              {isPlaying ? 'Spinning · Tap Disc to Pause' : 'Paused · Tap Disc to Spin'}
            </p>
          </div>
        </motion.article>

        {/* 3. Reference 3: Daisy Vintage Record Disc */}
        <motion.article
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          className={`flex flex-col justify-between overflow-hidden rounded-[2rem] bg-[#f2efe8] p-6 ${
            isLight
              ? 'border-[3px] border-ink shadow-[8px_8px_0px_#171717]'
              : 'border border-white/15 shadow-2xl'
          }`}
        >
          {renderCardHeader('03 · Daisy Vintage Vinyl', 'glyph-meadow', false)}
          <div className="my-auto flex flex-col items-center justify-center py-3">
            <BotanicalPictureDisc
              variant="daisy"
              currentTrack={currentTrack}
              isPlaying={isPlaying}
              onTogglePlay={togglePlay}
            />
            <p className="mt-4 font-mono text-[10px] font-bold uppercase tracking-widest text-[#564830]">
              {currentTrack?.title} — {currentTrack?.artist}
            </p>
          </div>
        </motion.article>

        {/* 4. Reference 4: Blooming Wildflower Retro Cassette */}
        <motion.article
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          className={`flex flex-col justify-between overflow-hidden rounded-[2rem] bg-[#646468] p-6 ${
            isLight
              ? 'border-[3px] border-ink shadow-[8px_8px_0px_#171717]'
              : 'border border-white/15 shadow-2xl'
          }`}
        >
          {renderCardHeader('04 · Wildflower Cassette Deck', 'meadow-blush', true)}
          <div className="my-auto flex items-center justify-center">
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
          </div>
        </motion.article>

        {/* 5. Reference 6: Studio Twin-Lotus Torn Kraft */}
        <motion.article
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          className={`flex flex-col justify-between overflow-hidden rounded-[2rem] bg-[#dedede] p-6 ${
            isLight
              ? 'border-[3px] border-ink shadow-[8px_8px_0px_#171717]'
              : 'border border-white/15 shadow-2xl'
          }`}
        >
          {renderCardHeader('05 · Studio Twin-Lotus Note', 'lantern-lotus', false)}
          <div className="my-auto flex items-center justify-center py-4">
            <TornKraftLotusPlayer
              lotusLayout="both"
              currentTrack={currentTrack}
              isPlaying={isPlaying}
              isBuffering={isBuffering}
              currentTime={currentTime}
              duration={duration}
              isShuffle={isShuffle}
              repeatMode={repeatMode}
              likedTrack={likedTrack}
              onToggleLike={() => setLikedTrack((p) => !p)}
              onTogglePlay={togglePlay}
              onPrev={prevTrack}
              onNext={nextTrack}
              onSeek={seekTo}
              onToggleShuffle={toggleShuffle}
              onCycleRepeat={cycleRepeat}
              onOpenQueue={() => setQueueOpen(true)}
            />
          </div>
        </motion.article>

        {/* 6. Reference 7: Pressed Flower Taupe Player + Audio Barcode Pill */}
        <motion.article
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          className={`flex flex-col justify-between overflow-hidden rounded-[2rem] bg-[#fbfaf7] p-6 ${
            isLight
              ? 'border-[3px] border-ink shadow-[8px_8px_0px_#171717]'
              : 'border border-white/15 shadow-2xl'
          }`}
        >
          {renderCardHeader('06 · Pressed Flower Studio', 'artwork', false)}
          <div className="my-auto flex items-center justify-center">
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
              analyserRef={analyserRef}
            />
          </div>
        </motion.article>
      </div>
    </section>
  );
}
