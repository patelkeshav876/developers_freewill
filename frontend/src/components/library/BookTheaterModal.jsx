import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Layers,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import CharacterStage3D from './CharacterStage3D';

export default function BookTheaterModal({ book, onClose, onPrevBook, onNextBook }) {
  const { isLight } = useTheme();
  const [pageIndex, setPageIndex] = useState(0);
  const [viewMode, setViewMode] = useState('spread'); // 'spread' | 'all-pages'
  const [isActing, setIsActing] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoTour, setAutoTour] = useState(false);
  const utteranceRef = useRef(null);
  const tourTimerRef = useRef(null);

  const pages = useMemo(() => {
    if (Array.isArray(book?.pages) && book.pages.length > 0) {
      return book.pages;
    }
    return (book?.chapters || []).map((ch, i) => ({
      pageNumber: i + 1,
      chapterLabel: `Chapter ${i + 1}`,
      heading: ch.heading,
      body: ch.body,
      gesture: 'present',
      characterSpeech: ch.body,
    }));
  }, [book]);

  const activePage = pages[pageIndex] || pages[0];
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const stopSpeech = useCallback(() => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    utteranceRef.current = null;
    setIsSpeaking(false);
  }, [speechSupported]);

  // Reset to page 0 when switching books cleanly
  useEffect(() => {
    setPageIndex(0);
    setAutoTour(false);
    stopSpeech();
  }, [book?.id, stopSpeech]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (tourTimerRef.current) window.clearTimeout(tourTimerRef.current);
      stopSpeech();
    };
  }, [stopSpeech]);

  const speakText = useCallback(
    (text, onFinish) => {
      stopSpeech();
      if (!speechSupported || !text) {
        onFinish?.();
        return;
      }
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.0;
      utter.pitch = book?.character?.id === 'prismia' ? 1.12 : book?.character?.id === 'sprocket' ? 1.08 : 0.96;
      utter.onstart = () => setIsSpeaking(true);
      utter.onend = () => {
        setIsSpeaking(false);
        onFinish?.();
      };
      utter.onerror = () => {
        setIsSpeaking(false);
      };
      utteranceRef.current = utter;
      window.speechSynthesis.speak(utter);
    },
    [speechSupported, stopSpeech, book?.character?.id]
  );

  // Trigger voice narration when voiceEnabled or autoTour is active
  useEffect(() => {
    if (tourTimerRef.current) {
      window.clearTimeout(tourTimerRef.current);
      tourTimerRef.current = null;
    }

    if (!activePage) return;

    if (voiceEnabled && speechSupported) {
      speakText(activePage.characterSpeech, () => {
        if (autoTour) {
          tourTimerRef.current = window.setTimeout(() => {
            setPageIndex((p) => (p + 1 < pages.length ? p + 1 : 0));
          }, 800);
        }
      });
    } else if (autoTour) {
      tourTimerRef.current = window.setTimeout(() => {
        setPageIndex((p) => (p + 1 < pages.length ? p + 1 : 0));
      }, 6000);
    } else {
      stopSpeech();
    }
  }, [pageIndex, voiceEnabled, autoTour, activePage, pages.length, speechSupported, speakText, stopSpeech]);

  const handleKeyNext = useCallback(() => {
    setPageIndex((p) => Math.min(pages.length - 1, p + 1));
  }, [pages.length]);

  const handleKeyPrev = useCallback(() => {
    setPageIndex((p) => Math.max(0, p - 1));
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleKeyNext();
      if (e.key === 'ArrowLeft') handleKeyPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, handleKeyNext, handleKeyPrev]);

  if (!book) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-2.5 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`${book.title} Interactive 3D Book Reader`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.28 }}
        onClick={(e) => e.stopPropagation()}
        className={`relative flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-[2rem] shadow-2xl ${
          isLight
            ? 'border-[3px] border-ink bg-offwhite text-ink'
            : 'border border-white/15 bg-[#0f1118] text-white'
        }`}
      >
        {/* Top Control Bar */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 ${
            isLight ? 'border-b-2 border-ink bg-cream' : 'border-b border-white/10 bg-[#141722]'
          }`}
        >
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
                isLight ? 'border border-ink bg-butter text-ink' : 'bg-white/10 text-auragold'
              }`}
            >
              {book.label}
            </span>
            <h2 className="truncate font-display text-lg font-bold uppercase tracking-tight sm:text-xl">
              {book.title}
            </h2>
            <span className="hidden font-mono text-[11px] opacity-60 sm:inline">
              by {book.author}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View Mode Toggle: Open Book Spread vs All Pages Open */}
            <div
              className={`flex rounded-full p-0.5 ${
                isLight ? 'border-2 border-ink bg-offwhite' : 'border border-white/15 bg-black/40'
              }`}
            >
              <button
                type="button"
                onClick={() => setViewMode('spread')}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase transition ${
                  viewMode === 'spread'
                    ? isLight
                      ? 'bg-ink text-offwhite'
                      : 'bg-white text-[#11131a]'
                    : 'opacity-70 hover:opacity-100'
                }`}
              >
                <BookOpen className="h-3 w-3" />
                <span>Open Spread</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('all-pages')}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase transition ${
                  viewMode === 'all-pages'
                    ? isLight
                      ? 'bg-ink text-offwhite'
                      : 'bg-white text-[#11131a]'
                    : 'opacity-70 hover:opacity-100'
                }`}
              >
                <Layers className="h-3 w-3" />
                <span>All Pages ({pages.length})</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close book theater"
              className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                isLight
                  ? 'border-2 border-ink bg-cherry text-offwhite hover:bg-tangerine hover:text-ink'
                  : 'border border-white/20 bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Main Split Theater: 3D Character Actor (Left) + Open Readable Pages (Right) */}
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
          {/* LEFT: 3D Character Actor Stage */}
          <div
            className="relative flex flex-col justify-between overflow-hidden bg-[#0a0c12] p-4 text-white lg:col-span-5 lg:border-r lg:border-white/10 lg:p-5"
            style={{
              backgroundImage: `radial-gradient(circle at 50% 35%, ${book.character?.auraColor || '#67d4e4'}26, transparent 66%)`,
            }}
          >
            {/* Character Identity & Action Pill */}
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full animate-pulse"
                    style={{ backgroundColor: book.character?.auraColor || '#67d4e4' }}
                  />
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white/75">
                    3D Actor · {book.character?.role}
                  </span>
                </div>
                <h3 className="mt-0.5 font-display text-2xl font-bold uppercase tracking-tight text-white">
                  {book.character?.name}
                </h3>
              </div>

              <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-wider text-ivory">
                Act: {activePage?.gesture}
              </span>
            </div>

            {/* Interactive Three.js 3D Character Canvas */}
            <div className="relative my-2 h-[250px] w-full sm:h-[290px] lg:h-[320px]">
              <CharacterStage3D
                character={book.character}
                gesture={activePage?.gesture || 'present'}
                isActing={isActing}
                isSpeaking={isSpeaking}
              />
              <span className="pointer-events-none absolute bottom-1 right-2 font-mono text-[9px] uppercase tracking-wider text-white/40">
                Drag to rotate 3D actor
              </span>
            </div>

            {/* Character Monologue Speech Bubble Explaining Current Page */}
            <div className="rounded-2xl border border-white/15 bg-black/55 p-3.5 shadow-lg">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-auragold">
                  {book.character?.name} Explains Page {activePage?.pageNumber}
                </span>
                {isSpeaking && (
                  <span className="font-mono text-[9px] font-bold uppercase text-[#1ed760] animate-pulse">
                    Speaking...
                  </span>
                )}
              </div>
              <p className="font-serif text-xs italic leading-relaxed text-ivory/90 sm:text-sm">
                &ldquo;{activePage?.characterSpeech}&rdquo;
              </p>

              {/* Character Action & Voice Controls */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsActing((p) => !p)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-[10px] font-bold uppercase text-white transition hover:bg-white/20"
                >
                  {isActing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  <span>{isActing ? 'Pause Act' : 'Resume Act'}</span>
                </button>

                {speechSupported && (
                  <button
                    type="button"
                    onClick={() => setVoiceEnabled((p) => !p)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase transition ${
                      voiceEnabled
                        ? 'bg-[#1ed760] text-[#111]'
                        : 'border border-white/20 bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    {voiceEnabled ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
                    <span>{voiceEnabled ? 'Voice On' : 'Speak Page'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setAutoTour((p) => !p)}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase transition ${
                    autoTour
                      ? 'bg-auragold text-[#111]'
                      : 'border border-white/20 bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  <span>{autoTour ? 'Auto-Tour On' : 'Auto-Tour'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: Interactive Open Book Pages */}
          <div
            className={`flex flex-col justify-between p-4 sm:p-6 lg:col-span-7 ${
              isLight ? 'bg-[#efe6d4]' : 'bg-[#131620]'
            }`}
          >
            {viewMode === 'spread' ? (
              /* MODE 1: Two-Page Open Physical Book Spread */
              <div className="flex flex-1 flex-col justify-between">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${book.id}-page-${pageIndex}`}
                    initial={{ opacity: 0, rotateY: -6, x: 12 }}
                    animate={{ opacity: 1, rotateY: 0, x: 0 }}
                    exit={{ opacity: 0, rotateY: 6, x: -12 }}
                    transition={{ duration: 0.28 }}
                    className="grid flex-1 overflow-hidden rounded-[1.5rem] border-[2.5px] border-[#241e18] bg-[#faf3e4] text-[#1c1712] shadow-[0_24px_55px_rgba(0,0,0,0.4)] md:grid-cols-2"
                  >
                    {/* Left Bound Book Page (Chapter Plate & Quote) */}
                    <div className="relative flex flex-col justify-between border-b border-[#d6c9ae] bg-[linear-gradient(90deg,#f5ecda_0%,#faf3e4_88%,#e8dcc3_100%)] p-6 md:border-b-0 md:border-r md:border-[#cbbca0]">
                      <div>
                        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#8d3c23]">
                          {activePage?.chapterLabel} · Page {activePage?.pageNumber} of {pages.length}
                        </span>
                        <h3 className="mt-3 font-display text-2xl font-bold uppercase leading-tight text-[#171310] sm:text-3xl">
                          {activePage?.heading}
                        </h3>
                      </div>

                      <blockquote className="my-6 border-l-4 border-[#a9482a] pl-4 font-serif text-sm italic leading-relaxed text-[#3c3228]">
                        &ldquo;{book.quote}&rdquo;
                      </blockquote>

                      <div className="flex items-center justify-between border-t border-[#d8cbb1] pt-3 font-mono text-[9px] uppercase tracking-wider text-[#6a5c4c]">
                        <span>{book.title}</span>
                        <span>Actor: {book.character?.name}</span>
                      </div>
                    </div>

                    {/* Right Bound Book Page (Narrative Text) */}
                    <div className="flex flex-col justify-between bg-[linear-gradient(90deg,#e9dec6_0%,#faf3e4_12%,#f7efe0_100%)] p-6">
                      <div>
                        <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#6a5c4c]">
                          Reading Page {activePage?.pageNumber}
                        </p>
                        <p className="font-serif text-base leading-[1.78] text-[#221c16] sm:text-[17px]">
                          {activePage?.body}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-[#d8cbb1] pt-3 font-mono text-[10px] text-[#6a5c4c]">
                        <span>Page {activePage?.pageNumber} / {pages.length}</span>
                        <button
                          type="button"
                          onClick={() => setViewMode('all-pages')}
                          className="font-bold text-[#a9482a] underline underline-offset-2 hover:text-[#171717]"
                        >
                          Open All Pages
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Page Turn Strip */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={pageIndex === 0}
                    onClick={handleKeyPrev}
                    className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase transition disabled:opacity-35 ${
                      isLight
                        ? 'border-2 border-ink bg-offwhite text-ink hover:bg-butter'
                        : 'border border-white/20 bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Prev Page</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {pages.map((p, idx) => (
                      <button
                        key={p.pageNumber}
                        type="button"
                        onClick={() => setPageIndex(idx)}
                        className={`flex h-7 w-7 items-center justify-center rounded-full font-mono text-[11px] font-bold transition ${
                          idx === pageIndex
                            ? isLight
                              ? 'border-2 border-ink bg-cherry text-offwhite'
                              : 'bg-auragold text-[#111]'
                            : isLight
                              ? 'border border-ink/30 bg-offwhite text-ink hover:bg-butter'
                              : 'border border-white/15 bg-white/5 text-ivory/75 hover:bg-white/15'
                        }`}
                      >
                        {p.pageNumber}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={pageIndex === pages.length - 1}
                    onClick={handleKeyNext}
                    className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase transition disabled:opacity-35 ${
                      isLight
                        ? 'border-2 border-ink bg-offwhite text-ink hover:bg-butter'
                        : 'border border-white/20 bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    <span>Next Page</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              /* MODE 2: All Pages Open Continuously with Per-Page 3D Act Triggers */
              <div className="flex flex-1 flex-col gap-4 overflow-y-auto pr-1">
                {pages.map((p, idx) => {
                  const active = idx === pageIndex;
                  return (
                    <article
                      key={p.pageNumber}
                      onClick={() => setPageIndex(idx)}
                      className={`cursor-pointer rounded-2xl border-2 p-5 transition ${
                        active
                          ? 'border-[#a9482a] bg-[#faf3e4] text-[#171310] shadow-lg'
                          : 'border-[#cfc2a8] bg-[#f4ebd9] text-[#2a221a] opacity-90 hover:opacity-100'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#a9482a]">
                          {p.chapterLabel} · Page {p.pageNumber}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPageIndex(idx);
                            setIsActing(true);
                          }}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[9px] font-bold uppercase transition ${
                            active
                              ? 'bg-[#a9482a] text-white'
                              : 'border border-[#171717]/25 bg-black/5 text-[#171717] hover:bg-[#a9482a] hover:text-white'
                          }`}
                        >
                          <Sparkles className="h-3 w-3" />
                          <span>{active ? `Acting (${p.gesture})` : `Have ${book.character?.name} Act`}</span>
                        </button>
                      </div>
                      <h4 className="mt-2 font-display text-xl font-bold uppercase tracking-tight">
                        {p.heading}
                      </h4>
                      <p className="mt-2 font-serif text-sm leading-relaxed text-[#2a221a] sm:text-base">
                        {p.body}
                      </p>
                      <p className="mt-3 border-l-2 border-[#a9482a]/60 pl-3 font-serif text-xs italic text-[#5c4a38]">
                        {book.character?.name}: &ldquo;{p.characterSpeech}&rdquo;
                      </p>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Footer Book Switcher */}
            <div
              className={`mt-4 flex items-center justify-between border-t pt-3 ${
                isLight ? 'border-ink/20' : 'border-white/10'
              }`}
            >
              <button
                type="button"
                onClick={onPrevBook}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  isLight ? 'border-2 border-ink bg-cream text-ink hover:bg-butter' : 'solid-pill text-white'
                }`}
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous Book</span>
              </button>
              <button
                type="button"
                onClick={onNextBook}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  isLight ? 'border-2 border-ink bg-cream text-ink hover:bg-butter' : 'solid-pill text-white'
                }`}
              >
                <span>Next Book</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
