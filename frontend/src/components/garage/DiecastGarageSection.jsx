import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, Flag, Gauge, Info, Layers, Search, Sparkles, Trophy, X } from 'lucide-react';
import { DIECAST_CARS, DIECAST_CATEGORIES } from '../../data/diecastCars';
import { useTheme } from '../../context/ThemeContext';
import DiecastCarSvg from './DiecastCarSvg';
import DiecastRaceTrack from './DiecastRaceTrack';

/**
 * Fiery HotWheels-inspired FreeWill Wheels Wall Crest matching Reference 2.
 */
function FreeWillWheelsMarquee() {
  return (
    <div className="relative mx-auto -mb-3 flex w-fit flex-col items-center select-none z-20">
      <div className="relative flex items-center justify-center rounded-full bg-[linear-gradient(135deg,#e92020_0%,#c81010_55%,#f97316_100%)] px-8 py-2.5 shadow-[0_14px_26px_rgba(0,0,0,0.48)] ring-4 ring-[#facc15] sm:px-12 sm:py-3">
        {/* Flame tip accent */}
        <svg viewBox="0 0 80 30" className="absolute -left-7 -top-3 h-8 w-16 -rotate-12 text-[#e92020]" fill="currentColor" aria-hidden="true">
          <path d="M80 28 C55 24 38 14 22 2 C32 16 20 22 2 18 C22 28 52 30 80 28Z" />
        </svg>
        <span
          className="font-poster text-2xl font-black italic uppercase tracking-wider text-[#FFF06A] sm:text-4xl"
          style={{
            textShadow: '3px 3px 0px #991b1b, 5px 5px 0px #171717',
          }}
        >
          FREEWILL WHEELS
        </span>
      </div>
    </div>
  );
}

export default function DiecastGarageSection() {
  const { isLight } = useTheme();
  const [frameStyle, setFrameStyle] = useState('wood'); // 'wood' (Screenshot 2) | 'acrylic' (Screenshot 3)
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedCar, setSelectedCar] = useState(null);
  const [racer1, setRacer1] = useState(DIECAST_CARS[0]);
  const [racer2, setRacer2] = useState(DIECAST_CARS[3]);
  const [showTrack, setShowTrack] = useState(true);
  const [winsById, setWinsById] = useState({});

  const filteredCars = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DIECAST_CARS.filter((car) => {
      if (category !== 'All' && car.category !== category && car.rarity !== category) {
        return false;
      }
      if (!q) return true;
      return (
        car.name.toLowerCase().includes(q) ||
        car.series.toLowerCase().includes(q) ||
        car.engine.toLowerCase().includes(q) ||
        String(car.year).includes(q)
      );
    });
  }, [category, search]);

  useEffect(() => {
    if (!selectedCar) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedCar(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedCar]);

  const handleRecordResult = (winnerId) => {
    setWinsById((prev) => ({
      ...prev,
      [winnerId]: (prev[winnerId] || 0) + 1,
    }));
  };

  return (
    <section
      aria-label="FreeWill Diecast Collection Wall and Drag Track"
      className="relative z-10 mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-8"
    >
      {/* Controls & Collection Filters */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] ${
              isLight
                ? 'border-2 border-ink bg-butter text-ink shadow-[2px_2px_0px_#171717]'
                : 'solid-pill text-ivory'
            }`}
          >
            <Trophy className="h-3.5 w-3.5 text-tangerine" />
            1:64 Collector Display Wall · {DIECAST_CARS.length} Castings
          </span>
          <h1
            className={`mt-3 text-3xl font-bold uppercase tracking-tight sm:text-5xl ${
              isLight ? 'font-poster text-ink' : 'font-display text-white'
            }`}
          >
            Collector Diecast{' '}
            <span className={isLight ? 'font-editorial font-bold italic lowercase text-cherry' : 'font-serif italic'}>
              garage.
            </span>
          </h1>
          <p
            className={`mt-1.5 max-w-2xl text-xs sm:text-sm ${
              isLight ? 'font-medium text-ink/80' : 'text-ivory/75'
            }`}
          >
            Tap any model inside the plywood shadowbox compartments to inspect full engineering
            specs &amp; casting trivia, or line any two cars up on the twin-lane orange booster track.
          </p>
        </div>

        {/* Display Wall Style & Track Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className={`flex rounded-full p-0.5 ${
              isLight ? 'border-2 border-ink bg-cream' : 'border border-white/15 bg-black/40'
            }`}
          >
            <button
              type="button"
              onClick={() => setFrameStyle('wood')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-mono text-[10px] font-bold uppercase transition ${
                frameStyle === 'wood'
                  ? 'bg-[#caa469] text-[#17120c] shadow'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              <Layers className="h-3 w-3" />
              <span>Wood Shelf</span>
            </button>
            <button
              type="button"
              onClick={() => setFrameStyle('acrylic')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-mono text-[10px] font-bold uppercase transition ${
                frameStyle === 'acrylic'
                  ? 'bg-white text-[#111] shadow'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              <span>Crystal Case</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowTrack((p) => !p)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
              showTrack
                ? 'bg-[#ff5a00] text-white shadow-[0_0_20px_rgba(255,90,0,0.4)]'
                : isLight
                  ? 'border-2 border-ink bg-offwhite text-ink hover:bg-butter'
                  : 'solid-pill text-white'
            }`}
          >
            <Flag className="h-3.5 w-3.5" />
            <span>{showTrack ? 'Hide Orange Track' : 'Open Race Track'}</span>
          </button>
        </div>
      </div>

      {/* Collapsible Twin-Lane Orange Drag Track Arena */}
      <AnimatePresence>
        {showTrack && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="mb-10"
          >
            <DiecastRaceTrack
              racer1={racer1}
              racer2={racer2}
              allCars={DIECAST_CARS}
              onSelectRacer1={setRacer1}
              onSelectRacer2={setRacer2}
              onRecordResult={handleRecordResult}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search + Category Pills */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {DIECAST_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
                  active
                    ? isLight
                      ? 'border-2 border-ink bg-cherry text-offwhite shadow-[2px_2px_0_#171717]'
                      : 'bg-white text-[#111]'
                    : isLight
                      ? 'border-2 border-ink bg-offwhite text-ink hover:bg-butter'
                      : 'border border-white/15 bg-white/5 text-ivory/75 hover:bg-white/15'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className={`pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${
              isLight ? 'text-ink/60' : 'text-ivory/60'
            }`}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Find Porsche, GT-R, Gulf..."
            aria-label="Search diecast cars"
            className={`w-full rounded-full py-1.5 pl-9 pr-4 text-xs focus:outline-none ${
              isLight
                ? 'border-2 border-ink bg-offwhite text-ink placeholder:text-ink/50'
                : 'border border-white/20 bg-white/10 text-white placeholder:text-white/50'
            }`}
          />
        </div>
      </div>

      {/* WALL DISPLAY CABINET (Exact Screenshot 2 Birch Wood Cubby Wall OR Screenshot 3 Crystal Shelf) */}
      <div
        className={`rounded-[2.25rem] px-3 py-8 sm:px-8 sm:py-10 ${
          frameStyle === 'wood'
            ? 'bg-[radial-gradient(circle_at_top,#e7e2d9_0%,#d4cec4_100%)] shadow-[0_24px_60px_rgba(0,0,0,0.4)]'
            : 'bg-[linear-gradient(145deg,#ffffff_0%,#eceef2_100%)] shadow-[0_24px_60px_rgba(0,0,0,0.3)]'
        }`}
      >
        <FreeWillWheelsMarquee />

        {/* Recessed Wall Shadowbox Case */}
        <div
          className={`mx-auto max-w-5xl rounded-md p-2.5 sm:p-3.5 ${
            frameStyle === 'wood'
              ? 'border-[10px] border-[#d6be92] bg-[#c7ab79] shadow-[0_26px_45px_rgba(0,0,0,0.35),inset_0_2px_6px_rgba(255,255,255,0.45)]'
              : 'border-[8px] border-[#e2e8f0] bg-[#f8fafc] shadow-[0_24px_45px_rgba(0,0,0,0.22),inset_0_2px_8px_rgba(255,255,255,0.9)]'
          }`}
        >
          {/* 5-Column Compartmentalized Grid Matching Wall Showcase */}
          <div
            className={`grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-5 ${
              frameStyle === 'wood' ? 'bg-[#b99b68]' : 'bg-[#cbd5e1]'
            }`}
          >
            {filteredCars.map((car) => {
              const isRacer1 = racer1?.id === car.id;
              const isRacer2 = racer2?.id === car.id;
              const winCount = winsById[car.id] || 0;

              return (
                <motion.button
                  key={car.id}
                  type="button"
                  whileHover={{ scale: 1.04, zIndex: 10 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setSelectedCar(car)}
                  aria-label={`Inspect ${car.name}`}
                  className={`group relative flex h-24 flex-col items-center justify-center overflow-hidden px-2 py-1.5 text-left transition ${
                    frameStyle === 'wood'
                      ? 'bg-[linear-gradient(180deg,#ebe3d4_0%,#f7f3eb_72%,#ddd1bc_100%)] shadow-[inset_0_7px_12px_rgba(120,92,52,0.28),inset_0_-3px_0_#d8c298]'
                      : 'bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_78%,#e2e8f0_100%)] shadow-[inset_0_4px_10px_rgba(148,163,184,0.22)]'
                  } ${
                    isRacer1
                      ? 'ring-2 ring-emerald-500'
                      : isRacer2
                        ? 'ring-2 ring-amber-500'
                        : ''
                  }`}
                >
                  {/* Tiny Top Badges: Racer Lane or Rarity Star */}
                  <div className="pointer-events-none absolute left-1.5 right-1.5 top-1 flex items-center justify-between">
                    <span className="font-mono text-[8px] font-bold text-black/45">
                      {car.number.split('/')[0]}
                    </span>

                    <div className="flex items-center gap-1">
                      {winCount > 0 && (
                        <span className="rounded bg-yellow-400 px-1 font-mono text-[7px] font-black text-[#111]">
                          {winCount}W
                        </span>
                      )}
                      {isRacer1 && (
                        <span className="rounded bg-emerald-600 px-1 font-mono text-[7px] font-bold text-white">
                          P1
                        </span>
                      )}
                      {isRacer2 && (
                        <span className="rounded bg-amber-600 px-1 font-mono text-[7px] font-bold text-white">
                          P2
                        </span>
                      )}
                      {car.rarity.includes('Treasure') && (
                        <span
                          title={car.rarity}
                          className="h-2 w-2 rounded-full bg-amber-500 ring-1 ring-black/40"
                        />
                      )}
                    </div>
                  </div>

                  {/* Diecast Model Rendering */}
                  <div className="h-14 w-[92%] drop-shadow-[0_4px_5px_rgba(0,0,0,0.25)] transition-transform duration-200 group-hover:scale-105">
                    <DiecastCarSvg car={car} />
                  </div>

                  {/* Hover Name Strip */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/80 px-2 py-0.5 text-[8px] font-bold text-white opacity-0 transition group-hover:opacity-100">
                    <span className="truncate">{car.name}</span>
                    <Info className="h-2.5 w-2.5 shrink-0 text-[#FFF06A]" />
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive Detailed Car Spec Sheet & Race Selector Modal */}
      <AnimatePresence>
        {selectedCar && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCar(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedCar.name} Details`}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className={`relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] p-6 shadow-2xl sm:p-8 ${
                isLight
                  ? 'border-[3px] border-ink bg-offwhite text-ink'
                  : 'border border-white/20 bg-[#12151e] text-white'
              }`}
            >
              <button
                type="button"
                onClick={() => setSelectedCar(null)}
                aria-label="Close car details"
                className={`absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full transition ${
                  isLight
                    ? 'border-2 border-ink bg-cherry text-offwhite'
                    : 'border border-white/20 bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <X className="h-4 w-4" />
              </button>

              {/* Header */}
              <div className="flex flex-wrap items-center gap-2 pr-10">
                <span className="rounded-full bg-[#ff5a00] px-3 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
                  #{selectedCar.number} · {selectedCar.series}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    selectedCar.rarity.includes('Super')
                      ? 'bg-amber-400 text-[#111]'
                      : isLight
                        ? 'border border-ink bg-butter text-ink'
                        : 'border border-white/20 bg-white/10 text-ivory'
                  }`}
                >
                  <Award className="h-3 w-3" />
                  {selectedCar.rarity}
                </span>
              </div>

              <h2 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight sm:text-4xl">
                {selectedCar.name}
              </h2>
              <p className="mt-1 font-mono text-xs opacity-70">
                {selectedCar.year} Casting · Designed by {selectedCar.designer}
              </p>

              {/* Showcase Pedestal */}
              <div
                className="relative mt-5 flex h-44 items-center justify-center overflow-hidden rounded-3xl border border-black/15 p-6 shadow-inner"
                style={{
                  background: `radial-gradient(circle at 50% 35%, ${selectedCar.bodyColor}33, #111319 85%)`,
                }}
              >
                <div className="w-full max-w-[290px] drop-shadow-[0_18px_22px_rgba(0,0,0,0.6)]">
                  <DiecastCarSvg car={selectedCar} forceFacing="right" />
                </div>
                <span className="absolute bottom-3 right-4 font-mono text-[10px] uppercase tracking-widest text-white/55">
                  Scale 1:64 · {selectedCar.weightGrams}g Diecast
                </span>
              </div>

              {/* Engineering Specifications Grid */}
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  ['Engine', selectedCar.engine],
                  ['Horsepower', selectedCar.horsepower],
                  ['Real Top Speed', `${selectedCar.topSpeedMph} MPH`],
                  ['0–60 MPH', selectedCar.zeroToSixty],
                  ['Chassis / Paint', selectedCar.chassisMaterial],
                  ['Race Wins', `${winsById[selectedCar.id] || 0} Wins`],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className={`rounded-2xl p-3 ${
                      isLight ? 'border border-ink/20 bg-cream' : 'border border-white/10 bg-white/[0.04]'
                    }`}
                  >
                    <p className="font-mono text-[9px] font-bold uppercase tracking-wider opacity-60">
                      {k}
                    </p>
                    <p className="mt-1 text-xs font-bold leading-snug">{v}</p>
                  </div>
                ))}
              </div>

              {/* Orange Track Stat Bars */}
              <div className="mt-5 space-y-2.5">
                <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest opacity-75">
                  <Gauge className="h-3.5 w-3.5 text-[#ff5a00]" />
                  <span>Orange Track Ratings</span>
                </div>
                {[
                  ['Top Speed', selectedCar.speedStat, '#ef4444'],
                  ['Launch Accel', selectedCar.accelStat, '#f59e0b'],
                  ['Nitro Boost', selectedCar.boostStat, '#3b82f6'],
                  ['Track Grip', selectedCar.gripStat, '#10b981'],
                ].map(([label, val, col]) => (
                  <div key={label} className="flex items-center gap-3 text-xs">
                    <span className="w-24 font-mono text-[10px] font-bold uppercase">{label}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/20">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${val}%`, backgroundColor: col }}
                      />
                    </div>
                    <span className="w-7 text-right font-mono text-[11px] font-bold">{val}</span>
                  </div>
                ))}
              </div>

              {/* Collector Trivia */}
              <p
                className={`mt-5 rounded-2xl border-l-4 p-4 text-xs leading-relaxed sm:text-sm ${
                  isLight
                    ? 'border-cherry bg-butter/45 text-ink'
                    : 'border-[#ff5a00] bg-white/[0.05] text-ivory/85'
                }`}
              >
                {selectedCar.trivia}
              </p>

              {/* Race Actions */}
              <div className="mt-6 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setRacer1(selectedCar);
                    setShowTrack(true);
                    setSelectedCar(null);
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2.5 font-mono text-xs font-bold uppercase text-white transition hover:bg-emerald-500"
                >
                  <Flag className="h-3.5 w-3.5" />
                  <span>Set as Your Racer (P1)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRacer2(selectedCar);
                    setShowTrack(true);
                    setSelectedCar(null);
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#ff5a00] px-4 py-2.5 font-mono text-xs font-bold uppercase text-white transition hover:bg-[#ff7426]"
                >
                  <span>Challenge as P2</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
