import { useCallback, useEffect, useRef, useState } from 'react';
import { Flag, Flame, RotateCcw, Shuffle, Trophy, Zap } from 'lucide-react';
import DiecastCarSvg from './DiecastCarSvg';

export default function DiecastRaceTrack({
  racer1,
  racer2,
  allCars,
  onSelectRacer1,
  onSelectRacer2,
  onRecordResult,
}) {
  const [raceState, setRaceState] = useState('idle'); // 'idle' | 'countdown' | 'racing' | 'finished'
  const [countdown, setCountdown] = useState(3);
  const [pos1, setPos1] = useState(0); // 0 to 100
  const [pos2, setPos2] = useState(0);
  const [speed1, setSpeed1] = useState(0);
  const [speed2, setSpeed2] = useState(0);
  const [boostsLeft, setBoostsLeft] = useState(2);
  const [boosting, setBoosting] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [result, setResult] = useState(null);

  const physicsRef = useRef({
    p1: 0,
    p2: 0,
    v1: 0,
    v2: 0,
    boostTimer: 0,
    cpuBoostUsed: false,
    startTime: 0,
    t1Finish: null,
    t2Finish: null,
  });
  const rafRef = useRef(null);
  const countdownTimerRef = useRef(null);

  const cleanupTimers = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
  }, []);

  useEffect(() => cleanupTimers, [cleanupTimers]);

  const fireBoost = useCallback(() => {
    if (raceState !== 'racing') return;
    if (boostsLeft <= 0 || physicsRef.current.boostTimer > 0.15) return;
    setBoostsLeft((b) => Math.max(0, b - 1));
    setBoosting(true);
    physicsRef.current.boostTimer = 0.85;
    window.setTimeout(() => setBoosting(false), 850);
  }, [raceState, boostsLeft]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === 'Space' && raceState === 'racing') {
        e.preventDefault();
        fireBoost();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [raceState, fireBoost]);

  const startRace = () => {
    if (!racer1 || !racer2) return;
    cleanupTimers();
    setPos1(0);
    setPos2(0);
    setSpeed1(0);
    setSpeed2(0);
    setElapsedSec(0);
    setBoostsLeft(2);
    setBoosting(false);
    setResult(null);
    setCountdown(3);
    setRaceState('countdown');

    let step = 3;
    countdownTimerRef.current = setInterval(() => {
      step -= 1;
      if (step > 0) {
        setCountdown(step);
      } else {
        clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
        beginHeat();
      }
    }, 620);
  };

  const beginHeat = () => {
    setRaceState('racing');
    const now = performance.now();
    physicsRef.current = {
      p1: 0,
      p2: 0,
      v1: 4 + (racer1.accelStat || 80) * 0.06,
      v2: 4 + (racer2.accelStat || 80) * 0.06,
      boostTimer: 0,
      cpuBoostUsed: false,
      startTime: now,
      t1Finish: null,
      t2Finish: null,
    };

    let last = now;
    const tick = (ts) => {
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      const st = physicsRef.current;
      const elapsed = (ts - st.startTime) / 1000;

      if (st.boostTimer > 0) {
        st.boostTimer = Math.max(0, st.boostTimer - dt);
      }

      // Booster track gate around 52%-58%
      const gate1 = st.p1 > 52 && st.p1 < 59 ? 1.18 : 1;
      const gate2 = st.p2 > 52 && st.p2 < 59 ? 1.18 : 1;

      if (!st.cpuBoostUsed && st.p2 > 42 && Math.random() < 0.08) {
        st.cpuBoostUsed = true;
        st.v2 += 3.5;
      }

      const max1 = 22 + (racer1.speedStat || 85) * 0.16;
      const max2 = 22 + (racer2.speedStat || 85) * 0.16;

      const accel1 = (12 + (racer1.accelStat || 85) * 0.18) * gate1 * (st.boostTimer > 0 ? 1.75 : 1);
      const accel2 = (12 + (racer2.accelStat || 85) * 0.18) * gate2 * (0.97 + Math.random() * 0.06);

      st.v1 = Math.min(max1 * (st.boostTimer > 0 ? 1.32 : 1), st.v1 + accel1 * dt);
      st.v2 = Math.min(max2, st.v2 + accel2 * dt);

      if (st.t1Finish === null) {
        st.p1 = Math.min(100, st.p1 + st.v1 * dt);
        if (st.p1 >= 100) st.t1Finish = elapsed;
      }
      if (st.t2Finish === null) {
        st.p2 = Math.min(100, st.p2 + st.v2 * dt);
        if (st.p2 >= 100) st.t2Finish = elapsed;
      }

      setPos1(st.p1);
      setPos2(st.p2);
      setSpeed1(Math.round(st.v1 * 5.2));
      setSpeed2(Math.round(st.v2 * 5.2));
      setElapsedSec(elapsed);

      if (st.t1Finish !== null && st.t2Finish !== null) {
        const winnerLane = st.t1Finish <= st.t2Finish ? 1 : 2;
        const gap = Math.abs(st.t1Finish - st.t2Finish);
        const winnerCar = winnerLane === 1 ? racer1 : racer2;
        setResult({
          winnerLane,
          winnerName: winnerCar.name,
          t1: st.t1Finish,
          t2: st.t2Finish,
          gap,
        });
        setRaceState('finished');
        onRecordResult?.(winnerCar.id, winnerLane === 1);
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const resetRace = () => {
    cleanupTimers();
    setRaceState('idle');
    setPos1(0);
    setPos2(0);
    setSpeed1(0);
    setSpeed2(0);
    setElapsedSec(0);
    setResult(null);
  };

  const randomizeOpponent = () => {
    const candidates = allCars.filter((c) => c.id !== racer1?.id);
    if (candidates.length === 0) return;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    onSelectRacer2(pick);
    resetRace();
  };

  return (
    <div className="rounded-[2rem] border-[3px] border-[#171717] bg-[#161820] p-5 text-white shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-7">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ff5a00] text-[#111] shadow-[0_0_20px_rgba(255,90,0,0.5)]">
            <Flag className="h-5 w-5 fill-current" />
          </div>
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff934f]">
              Twin-Lane Diecast Booster Strip
            </span>
            <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-white">
              Orange Track Drag Race
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={randomizeOpponent}
            disabled={raceState === 'racing' || raceState === 'countdown'}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-white transition hover:bg-white/20 disabled:opacity-40"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Random Challenger</span>
          </button>

          {raceState === 'racing' && (
            <button
              type="button"
              onClick={fireBoost}
              disabled={boostsLeft === 0}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF06A] px-4 py-1.5 font-mono text-xs font-bold uppercase text-[#171717] shadow-[0_0_24px_rgba(255,240,106,0.55)] transition hover:scale-105 disabled:opacity-40"
            >
              <Zap className="h-4 w-4 fill-current text-[#E93632]" />
              <span>Nitro Boost ({boostsLeft}) · Space</span>
            </button>
          )}

          {raceState !== 'racing' && raceState !== 'countdown' && (
            <button
              type="button"
              onClick={startRace}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#ff5a00] px-5 py-1.5 font-mono text-xs font-bold uppercase text-white shadow-[0_0_20px_rgba(255,90,0,0.45)] transition hover:bg-[#ff7224]"
            >
              <Flame className="h-4 w-4 fill-current" />
              <span>{raceState === 'finished' ? 'Race Again' : 'Drop Gate & Race'}</span>
            </button>
          )}

          {raceState === 'finished' && (
            <button
              type="button"
              onClick={resetRace}
              aria-label="Reset track"
              className="rounded-full border border-white/20 bg-white/10 p-2 text-white hover:bg-white/20"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Lane Selectors */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-2.5">
          <div className="min-w-0">
            <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-emerald-300">
              Lane 1 · Your Car
            </span>
            <select
              value={racer1?.id || ''}
              disabled={raceState === 'racing' || raceState === 'countdown'}
              onChange={(e) => {
                const found = allCars.find((c) => c.id === e.target.value);
                if (found) onSelectRacer1(found);
              }}
              aria-label="Select Lane 1 car"
              className="mt-0.5 block w-full truncate bg-transparent font-display text-sm font-bold text-white focus:outline-none"
            >
              {allCars.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#181a22] text-white">
                  {c.name} ({c.speedStat} SPD)
                </option>
              ))}
            </select>
          </div>
          <span className="shrink-0 font-mono text-xs font-bold text-emerald-300">
            {speed1} MPH
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-2xl border border-amber-400/35 bg-amber-500/10 px-3.5 py-2.5">
          <div className="min-w-0">
            <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-amber-300">
              Lane 2 · Challenger
            </span>
            <select
              value={racer2?.id || ''}
              disabled={raceState === 'racing' || raceState === 'countdown'}
              onChange={(e) => {
                const found = allCars.find((c) => c.id === e.target.value);
                if (found) onSelectRacer2(found);
              }}
              aria-label="Select Lane 2 car"
              className="mt-0.5 block w-full truncate bg-transparent font-display text-sm font-bold text-white focus:outline-none"
            >
              {allCars.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#181a22] text-white">
                  {c.name} ({c.speedStat} SPD)
                </option>
              ))}
            </select>
          </div>
          <span className="shrink-0 font-mono text-xs font-bold text-amber-300">
            {speed2} MPH
          </span>
        </div>
      </div>

      {/* Signature Orange Diecast Twin-Lane Track Canvas */}
      <div className="relative mt-5 overflow-hidden rounded-2xl border-2 border-[#ff823d] bg-[#ff5a00] px-4 py-6 shadow-[inset_0_8px_22px_rgba(0,0,0,0.35)]">
        {/* Track Booster Pad Highlight at 52%-59% */}
        <div
          className="pointer-events-none absolute bottom-0 top-0 z-0 flex items-center justify-center bg-yellow-300/25 border-x-2 border-dashed border-yellow-200/70"
          style={{ left: '52%', width: '7%' }}
        >
          <span className="rotate-90 font-mono text-[8px] font-bold uppercase tracking-widest text-yellow-100">
            BOOST
          </span>
        </div>

        {/* Finish Line Checkered Strip at Right */}
        <div
          className="pointer-events-none absolute bottom-0 right-6 top-0 z-0 w-4 opacity-90"
          style={{
            backgroundImage:
              'linear-gradient(45deg, #111 25%, #fff 25%, #fff 50%, #111 50%, #111 75%, #fff 75%, #fff 100%)',
            backgroundSize: '12px 12px',
          }}
        />

        {/* Countdown Overlay */}
        {raceState === 'countdown' && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/55">
            <span className="font-poster text-6xl text-[#FFF06A] drop-shadow-[4px_4px_0_#171717]">
              {countdown}
            </span>
          </div>
        )}

        {/* Lane 1 Rail */}
        <div className="relative z-10 flex h-14 items-center border-b-4 border-[#c94200]">
          <span className="font-mono text-[9px] font-bold uppercase text-white/75">LANE 1</span>
          <div
            className="absolute top-1/2 -translate-y-1/2 transition-none"
            style={{
              left: `calc(${Math.min(pos1, 94)}% * 0.85)`,
              width: 94,
              height: 44,
            }}
          >
            {boosting && (
              <span className="absolute -left-5 top-1/2 -translate-y-1/2 rounded-full bg-yellow-300 px-1.5 py-0.5 font-mono text-[8px] font-bold text-[#111] shadow-[0_0_12px_#FFF06A]">
                NITRO
              </span>
            )}
            <DiecastCarSvg car={racer1} forceFacing="right" spinning={raceState === 'racing'} />
          </div>
        </div>

        {/* Center Blue Track Connector Stripe */}
        <div className="relative z-10 my-1.5 h-2 rounded-full bg-[#1d4ed8] shadow-inner" />

        {/* Lane 2 Rail */}
        <div className="relative z-10 flex h-14 items-center border-b-4 border-[#c94200]">
          <span className="font-mono text-[9px] font-bold uppercase text-white/75">LANE 2</span>
          <div
            className="absolute top-1/2 -translate-y-1/2 transition-none"
            style={{
              left: `calc(${Math.min(pos2, 94)}% * 0.85)`,
              width: 94,
              height: 44,
            }}
          >
            <DiecastCarSvg car={racer2} forceFacing="right" spinning={raceState === 'racing'} />
          </div>
        </div>
      </div>

      {/* Live Stopwatch & Checkered Result Podium */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-ivory/80">
        <span>Elapsed: {elapsedSec.toFixed(2)}s</span>

        {result ? (
          <div className="flex items-center gap-2 rounded-full border border-yellow-300/50 bg-yellow-400/15 px-4 py-1 text-yellow-200">
            <Trophy className="h-4 w-4 text-yellow-300" />
            <span className="font-bold">
              Lane {result.winnerLane} ({result.winnerName}) Wins by +{result.gap.toFixed(2)}s!
            </span>
          </div>
        ) : (
          <span className="text-[11px] opacity-70">
            Pick two cars from the collector shelf or dropdowns above to run the strip!
          </span>
        )}
      </div>
    </div>
  );
}
