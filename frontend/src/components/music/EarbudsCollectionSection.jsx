import { Component, Suspense, lazy, useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { Disc3, Headphones, Sparkles } from 'lucide-react';
import { EARBUD_CASES } from '../../data/earbudsPlaylists';
import { useTheme } from '../../context/ThemeContext';
import EarbudsPlaylistPopup from './EarbudsPlaylistPopup';

const EarbudsCaseStage3D = lazy(() => import('./EarbudsCaseStage3D'));

class StageBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Interactive 3D Earbuds Playlist Collection Section.
 * Displays 8 physical 3D charging cases in an exhibition gallery; clicking any case
 * opens its hinged lid, floats musical notes, and reveals its shared-audio playlist popup.
 */
export default function EarbudsCollectionSection() {
  const { isLight } = useTheme();
  const [selectedCase, setSelectedCase] = useState(null);
  const [hoveredCaseId, setHoveredCaseId] = useState(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const handleSelectCase = useCallback((item) => setSelectedCase(item), []);
  const handleWebGLError = useCallback(() => setWebglFailed(true), []);

  const hoveredCase = EARBUD_CASES.find((c) => c.id === hoveredCaseId);

  const fallbackGrid = (
    <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
      {EARBUD_CASES.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => setSelectedCase(item)}
          className={`group flex flex-col items-start rounded-3xl p-5 text-left transition hover:-translate-y-1 ${
            isLight
              ? 'border-2 border-ink bg-offwhite text-ink shadow-[5px_5px_0px_#171717]'
              : 'border border-white/15 bg-[#12151d] text-white hover:border-white/40'
          }`}
        >
          <div className="flex w-full items-center justify-between">
            <span
              className="h-9 w-9 rounded-2xl border border-black/20 shadow-inner"
              style={{ backgroundColor: item.caseColor }}
            />
            <span className="font-mono text-[10px] uppercase tracking-wider opacity-70">
              {item.finishLabel}
            </span>
          </div>
          <h3 className="mt-4 font-display text-xl font-bold uppercase">{item.name}</h3>
          <p className="mt-1 text-xs opacity-75">{item.tagline}</p>
        </button>
      ))}
    </div>
  );

  return (
    <section
      id="earbuds-collection"
      aria-label="3D Earbuds Playlist Collection"
      className={`pointer-events-auto relative z-10 px-4 py-16 sm:px-8 sm:py-24 ${
        isLight
          ? 'border-t-[3px] border-ink bg-offwhite/95 halftone-paper text-ink'
          : 'border-t border-white/15 bg-[#07090d]'
      }`}
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] ${
                isLight
                  ? 'border-2 border-ink bg-butter text-ink shadow-[3px_3px_0px_#171717]'
                  : 'border border-white/15 bg-white/5 text-auracyan'
              }`}
            >
              <Headphones className="h-3.5 w-3.5" />
              Physical Sound Vault
            </span>
            <h2
              className={`mt-3 text-3xl font-bold uppercase leading-[0.95] tracking-tight sm:text-5xl ${
                isLight ? 'font-poster text-ink' : 'font-display text-white'
              }`}
            >
              Every Case Holds a{' '}
              <span
                className={`font-normal italic lowercase ${
                  isLight ? 'font-editorial font-bold text-cobalt' : 'font-serif text-auragold'
                }`}
              >
                different vibe.
              </span>
            </h2>
          </div>

          <p className={`max-w-md text-xs leading-relaxed sm:text-sm ${isLight ? 'text-ink/80 font-medium' : 'text-silvermist'}`}>
            Tap or click any 3D charging case below to pop its hinged lid open, reveal the earbuds
            inside, and play tracks through FreeWill&apos;s unified studio deck.
          </p>
        </motion.div>

        {/* 3D Interactive Exhibition Viewport */}
        <div
          className={`relative mt-8 overflow-hidden rounded-[2.25rem] ${
            isLight
              ? 'border-[3px] border-ink bg-cream shadow-[10px_10px_0px_#171717]'
              : 'border border-white/15 bg-[radial-gradient(circle_at_50%_30%,#181e2c_0%,#0b0d12_70%,#06070a_100%)] shadow-[0_30px_90px_rgba(0,0,0,0.8)]'
          }`}
        >
          {/* Floating Live Hover Inspection Tag */}
          <div className="pointer-events-none absolute left-5 top-5 z-20 flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] ${
                isLight
                  ? 'border-2 border-ink bg-offwhite text-ink shadow-[2px_2px_0px_#171717]'
                  : 'border border-white/15 bg-black/50 text-ivory backdrop-blur-md'
              }`}
            >
              <Sparkles className="h-3 w-3 text-auragold" />
              {hoveredCase
                ? `${hoveredCase.name} — ${hoveredCase.finishLabel}`
                : 'Click any 3D case to open playlist'}
            </span>
          </div>

          <div className="relative h-[470px] w-full sm:h-[540px]">
            {webglFailed ? (
              fallbackGrid
            ) : (
              <StageBoundary fallback={fallbackGrid}>
                <Suspense
                  fallback={
                    <div className="flex h-full items-center justify-center font-mono text-xs uppercase tracking-widest opacity-60">
                      Loading 3D Earbuds Vault...
                    </div>
                  }
                >
                  <EarbudsCaseStage3D
                    selectedCaseId={selectedCase?.id || null}
                    hoveredCaseId={hoveredCaseId}
                    onHoverCase={setHoveredCaseId}
                    onSelectCase={handleSelectCase}
                    isLight={isLight}
                    onWebGLError={handleWebGLError}
                  />
                </Suspense>
              </StageBoundary>
            )}
          </div>
        </div>

        {/* Responsive Touch & Quick-Pick Case Shelf */}
        <div className="mt-6 flex gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-4 lg:grid-cols-8">
          {EARBUD_CASES.map((item) => {
            const active = selectedCase?.id === item.id;
            const hovered = hoveredCaseId === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setHoveredCaseId(item.id)}
                onMouseLeave={() => setHoveredCaseId(null)}
                onClick={() => setSelectedCase(item)}
                className={`group flex min-w-[140px] shrink-0 flex-col items-start rounded-2xl p-3 text-left transition sm:min-w-0 ${
                  isLight
                    ? active || hovered
                      ? 'border-2 border-ink bg-butter text-ink shadow-[4px_4px_0px_#171717] -translate-y-0.5'
                      : 'border-2 border-ink bg-offwhite text-ink shadow-[2px_2px_0px_#171717] hover:bg-cream'
                    : active || hovered
                      ? 'border border-white/45 bg-white/15 text-white -translate-y-0.5'
                      : 'border border-white/12 bg-white/[0.04] text-ivory/80 hover:border-white/30 hover:text-white'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className={`h-4 w-4 rounded-full border ${
                      isLight ? 'border-ink' : 'border-white/30'
                    }`}
                    style={{ backgroundColor: item.caseColor }}
                  />
                  <Disc3
                    className={`h-3.5 w-3.5 opacity-60 transition ${
                      active ? 'animate-spin opacity-100' : ''
                    }`}
                  />
                </div>
                <p className="mt-2.5 line-clamp-1 font-display text-sm font-bold uppercase">
                  {item.name}
                </p>
                <p className="font-mono text-[9.5px] uppercase tracking-wider opacity-65">
                  {item.finishLabel}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Emerging Playlist Popup */}
      <EarbudsPlaylistPopup
        selectedCase={selectedCase}
        onClose={() => setSelectedCase(null)}
      />
    </section>
  );
}
