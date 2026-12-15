import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Compass, Disc3, Home, Navigation, User, Users, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMusic } from '../../context/MusicContext';

const HOLD_OPEN_MS = 180;
const DRAG_OPEN_PX = 10;
const CANCEL_INNER_PX = 36;

/**
 * Floating Pinterest-inspired press-and-hold radial gesture navigation.
 * Supports:
 * - Desktop & mobile press-and-hold -> drag toward an option -> release to navigate
 * - Release in center or outside arc -> closes cleanly without navigating
 * - Accessible tap/click toggle + hover/click selection + Escape/Tab/Enter keyboard navigation
 */
export default function RadialNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const { user } = useAuth();
  const { sourceMode, isPlaying, zenMode } = useMusic();

  const [isOpen, setIsOpen] = useState(false);
  const [openMode, setOpenMode] = useState('click'); // 'hold' | 'click'
  const [isPressing, setIsPressing] = useState(false);
  const [activeIndex, setActiveIndex] = useState(null);
  const [pointerVec, setPointerVec] = useState(null); // { dx, dy } during active drag
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );

  const triggerRef = useRef(null);
  const suppressNextClickRef = useRef(false);
  const cleanupListenersRef = useRef(null);
  const gestureRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    openedByGesture: false,
    holdTimer: null,
    center: { x: 0, y: 0 },
  });

  const navOptions = useMemo(
    () => [
      { id: 'home', label: 'Home', to: '/', icon: Home, angleDeg: -74 },
      { id: 'music', label: 'Music', to: '/music', icon: Disc3, angleDeg: -37 },
      { id: 'community', label: 'Community', to: '/community', icon: Users, angleDeg: 0 },
      { id: 'explore', label: 'Explore', to: '/explore', icon: Compass, angleDeg: 37 },
      {
        id: 'profile',
        label: user ? `@${user.username}` : 'Profile',
        to: user ? `/profile/${encodeURIComponent(user.username)}` : '/join',
        icon: User,
        angleDeg: 74,
      },
    ],
    [user]
  );

  const radius = viewportWidth < 460 ? 114 : 138;

  const nodePositions = useMemo(
    () =>
      navOptions.map((opt) => {
        const rad = (opt.angleDeg * Math.PI) / 180;
        return {
          ...opt,
          x: -Math.cos(rad) * radius,
          y: Math.sin(rad) * radius,
        };
      }),
    [navOptions, radius]
  );

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Close cleanly if zen immersion hides UI
  useEffect(() => {
    if (zenMode) {
      setIsOpen(false);
      setIsPressing(false);
      setActiveIndex(null);
      setPointerVec(null);
    }
  }, [zenMode]);

  // Global Escape handler when open
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsOpen(false);
        setActiveIndex(null);
        setPointerVec(null);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const closeMenu = useCallback(() => {
    setIsOpen(false);
    setIsPressing(false);
    setActiveIndex(null);
    setPointerVec(null);
  }, []);

  const selectOption = useCallback(
    (option) => {
      if (!option) return;
      closeMenu();
      navigate(option.to);
    },
    [closeMenu, navigate]
  );

  const findTargetedIndex = useCallback(
    (dx, dy) => {
      const dist = Math.hypot(dx, dy);
      if (dist < CANCEL_INNER_PX || dist > radius + 125) return null;

      const thetaDeg = (Math.atan2(dy, -dx) * 180) / Math.PI;
      if (Math.abs(thetaDeg) > 98) return null;

      let bestIdx = null;
      let bestDelta = Infinity;
      nodePositions.forEach((node, idx) => {
        const delta = Math.abs(thetaDeg - node.angleDeg);
        if (delta < bestDelta) {
          bestDelta = delta;
          bestIdx = idx;
        }
      });
      return bestIdx;
    },
    [nodePositions, radius]
  );

  const clearGestureListeners = useCallback(() => {
    cleanupListenersRef.current?.();
    cleanupListenersRef.current = null;
  }, []);

  useEffect(() => clearGestureListeners, [clearGestureListeners]);

  const handleTriggerPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const center = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };

    clearGestureListeners();
    window.clearTimeout(gestureRef.current.holdTimer);

    const g = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      openedByGesture: false,
      holdTimer: null,
      center,
    };
    gestureRef.current = g;
    setIsPressing(true);

    g.holdTimer = window.setTimeout(() => {
      if (!gestureRef.current.active) return;
      gestureRef.current.openedByGesture = true;
      setIsPressing(false);
      setOpenMode('hold');
      setActiveIndex(null);
      setIsOpen(true);
    }, HOLD_OPEN_MS);

    const onMove = (ev) => {
      if (ev.pointerId !== g.pointerId || !g.active) return;
      const moveDist = Math.hypot(ev.clientX - g.startX, ev.clientY - g.startY);

      if (!g.openedByGesture && moveDist >= DRAG_OPEN_PX) {
        window.clearTimeout(g.holdTimer);
        g.openedByGesture = true;
        setIsPressing(false);
        setOpenMode('hold');
        setIsOpen(true);
      }

      if (g.openedByGesture) {
        const dx = ev.clientX - g.center.x;
        const dy = ev.clientY - g.center.y;
        setPointerVec({ dx, dy });
        setActiveIndex(findTargetedIndex(dx, dy));
      }
    };

    const finishGesture = (ev, cancelled = false) => {
      if (ev.pointerId !== g.pointerId || !g.active) return;
      window.clearTimeout(g.holdTimer);
      g.active = false;
      clearGestureListeners();
      setIsPressing(false);

      if (g.openedByGesture) {
        suppressNextClickRef.current = true;
        window.setTimeout(() => {
          suppressNextClickRef.current = false;
        }, 160);

        if (!cancelled) {
          const dx = ev.clientX - g.center.x;
          const dy = ev.clientY - g.center.y;
          const finalIdx = findTargetedIndex(dx, dy);
          if (finalIdx !== null && nodePositions[finalIdx]) {
            selectOption(nodePositions[finalIdx]);
            return;
          }
        }
        closeMenu();
      }
    };

    const onUp = (ev) => finishGesture(ev, false);
    const onCancel = (ev) => finishGesture(ev, true);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);

    cleanupListenersRef.current = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
  };

  const handleTriggerClick = () => {
    if (suppressNextClickRef.current) return;
    if (isOpen) {
      closeMenu();
    } else {
      setOpenMode('click');
      setActiveIndex(null);
      setPointerVec(null);
      setIsOpen(true);
    }
  };

  const isRouteActive = (option) => {
    if (option.id === 'home') return location.pathname === '/';
    if (option.id === 'profile') {
      return location.pathname.startsWith('/profile') || location.pathname === '/join';
    }
    return location.pathname === option.to;
  };

  const isSpotify = sourceMode === 'spotify-sdk' || sourceMode === 'spotify-embed';
  const accentHex = isSpotify ? '#1ed760' : '#67d4e4';
  const activeNode = activeIndex !== null ? nodePositions[activeIndex] : null;
  const springTransition = shouldReduceMotion
    ? { duration: 0.12 }
    : { type: 'spring', stiffness: 420, damping: 28 };

  // Compute subtle orbital arc path endpoints (-74° to +74° left semicircle)
  const arcStartRad = (-74 * Math.PI) / 180;
  const arcEndRad = (74 * Math.PI) / 180;
  const ax0 = -Math.cos(arcStartRad) * radius;
  const ay0 = Math.sin(arcStartRad) * radius;
  const ax1 = -Math.cos(arcEndRad) * radius;
  const ay1 = Math.sin(arcEndRad) * radius;

  const svgExtent = radius + 60;

  return (
    <>
      {/* Translucent Atmospheric Scrim when radial menu is open */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="radial-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.1 : 0.22 }}
            onClick={closeMenu}
            onContextMenu={(e) => e.preventDefault()}
            className="pointer-events-auto fixed inset-0 z-40 bg-black/45 backdrop-blur-sm select-none"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Floating Radial Trigger + Orbital Constellation */}
      <div
        onContextMenu={(e) => e.preventDefault()}
        className="pointer-events-none fixed right-4 top-[46%] z-50 -translate-y-1/2 select-none sm:right-7"
        style={{ WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }}
      >
        <div className="relative flex items-center justify-center">
          {/* Orbital Arc & Active Vector Line */}
          <AnimatePresence>
            {isOpen && (
              <motion.svg
                key="radial-orbit-svg"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: shouldReduceMotion ? 0.1 : 0.2 }}
                width={svgExtent * 2}
                height={svgExtent * 2}
                viewBox={`${-svgExtent} ${-svgExtent} ${svgExtent * 2} ${svgExtent * 2}`}
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="radial-tether-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.2" />
                    <stop offset="100%" stopColor={accentHex} stopOpacity="0.95" />
                  </linearGradient>
                </defs>

                {/* Faint Orbital Track Arc */}
                <path
                  d={`M ${ax0} ${ay0} A ${radius} ${radius} 0 0 0 ${ax1} ${ay1}`}
                  fill="none"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="1"
                  strokeDasharray="3 5"
                />

                {/* Inner Cancel Zone Ring */}
                <circle
                  cx={0}
                  cy={0}
                  r={CANCEL_INNER_PX}
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="1"
                />

                {/* Active Drag Pointer / Option Tether */}
                {(activeNode || (openMode === 'hold' && pointerVec)) && (
                  <line
                    x1={0}
                    y1={0}
                    x2={activeNode ? activeNode.x : pointerVec.dx}
                    y2={activeNode ? activeNode.y : pointerVec.dy}
                    stroke={activeNode ? accentHex : 'rgba(255,255,255,0.28)'}
                    strokeWidth={activeNode ? '2' : '1.25'}
                    strokeLinecap="round"
                  />
                )}
              </motion.svg>
            )}
          </AnimatePresence>

          {/* Radial Menu Options */}
          <AnimatePresence>
            {isOpen && (
              <div
                role="menu"
                aria-label="FreeWill radial navigation"
                className="pointer-events-none absolute left-1/2 top-1/2"
              >
                {nodePositions.map((opt, idx) => {
                  const Icon = opt.icon;
                  const active = activeIndex === idx;
                  const currentRoute = isRouteActive(opt);

                  return (
                    <motion.div
                      key={opt.id}
                      initial={
                        shouldReduceMotion
                          ? { opacity: 0, x: opt.x, y: opt.y }
                          : { opacity: 0, x: 0, y: 0, scale: 0.45 }
                      }
                      animate={{
                        opacity: 1,
                        x: opt.x,
                        y: opt.y,
                        scale: active ? 1.16 : 1,
                      }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, x: 0, y: 0, scale: 0.45 }
                      }
                      transition={{
                        ...springTransition,
                        delay: shouldReduceMotion ? 0 : idx * 0.028,
                      }}
                      className="pointer-events-none absolute left-0 top-0 h-0 w-0"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onPointerEnter={() => {
                          if (openMode === 'click') setActiveIndex(idx);
                        }}
                        onPointerLeave={() => {
                          if (openMode === 'click') setActiveIndex(null);
                        }}
                        onClick={() => selectOption(opt)}
                        aria-current={currentRoute ? 'page' : undefined}
                        className={`pointer-events-auto relative -left-6 -top-6 flex h-12 w-12 items-center justify-center rounded-full border backdrop-blur-xl transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-white/60 ${
                          active
                            ? 'border-white/80 bg-white/25 text-white shadow-[0_0_28px_rgba(103,212,228,0.45)]'
                            : currentRoute
                              ? 'border-white/50 bg-white/15 text-white shadow-[0_10px_28px_rgba(0,0,0,0.55)]'
                              : 'border-white/25 bg-[#0e1118]/80 text-ivory/85 shadow-[0_10px_28px_rgba(0,0,0,0.65)] hover:border-white/50 hover:text-white'
                        }`}
                      >
                        <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                        {currentRoute && (
                          <span
                            className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border border-obsidian"
                            style={{ backgroundColor: accentHex }}
                          />
                        )}
                        <span
                          className={`pointer-events-none absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.16em] backdrop-blur-md transition ${
                            active
                              ? 'border-white/55 bg-white font-semibold text-obsidian shadow-lg'
                              : 'border-white/15 bg-[#0d0f15]/85 text-ivory/90'
                          }`}
                        >
                          {opt.label}
                        </span>
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </AnimatePresence>

          {/* Central Floating Trigger Orb */}
          <div className="relative flex items-center justify-center">
            {/* Hold-to-open animated ring */}
            <AnimatePresence>
              {isPressing && !isOpen && (
                <motion.svg
                  key="hold-progress-ring"
                  width="68"
                  height="68"
                  viewBox="0 0 68 68"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="pointer-events-none absolute -inset-2"
                  aria-hidden="true"
                >
                  <motion.circle
                    cx="34"
                    cy="34"
                    r="29"
                    fill="none"
                    stroke={accentHex}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray="182"
                    initial={{ strokeDashoffset: 182 }}
                    animate={{ strokeDashoffset: 0 }}
                    transition={{
                      duration: shouldReduceMotion ? 0.05 : HOLD_OPEN_MS / 1000,
                      ease: 'linear',
                    }}
                  />
                </motion.svg>
              )}
            </AnimatePresence>

            <motion.button
              ref={triggerRef}
              type="button"
              onPointerDown={handleTriggerPointerDown}
              onClick={handleTriggerClick}
              onContextMenu={(e) => e.preventDefault()}
              whileHover={shouldReduceMotion ? undefined : { scale: 1.07 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
              aria-label={isOpen ? 'Close navigation menu' : 'Press and hold or tap to navigate'}
              aria-expanded={isOpen}
              aria-haspopup="menu"
              title="Hold & drag to navigate, or tap to open"
              style={{
                touchAction: 'none',
                WebkitUserSelect: 'none',
                WebkitTouchCallout: 'none',
              }}
              className={`group relative flex h-12 w-12 items-center justify-center rounded-full border backdrop-blur-2xl transition-shadow duration-300 focus:outline-none focus:ring-2 focus:ring-white/60 sm:h-14 sm:w-14 ${
                isOpen
                  ? 'border-white/55 bg-white/20 text-white shadow-[0_0_32px_rgba(255,255,255,0.28)]'
                  : 'liquid-glass-pill text-white shadow-[0_14px_38px_rgba(0,0,0,0.68)] hover:border-white/50'
              }`}
            >
              {/* Soft outer ambient glow */}
              <span
                className={`pointer-events-none absolute inset-0 rounded-full transition-opacity duration-500 ${
                  isOpen || isPlaying ? 'opacity-100' : 'opacity-45 group-hover:opacity-85'
                }`}
                style={{
                  boxShadow: `0 0 24px ${isSpotify ? 'rgba(30,215,96,0.32)' : 'rgba(103,212,228,0.28)'}`,
                }}
              />

              {isOpen ? (
                <X className="relative z-10 h-5 w-5" strokeWidth={1.8} />
              ) : (
                <div className="relative z-10 flex items-center justify-center">
                  <Navigation className="h-[18px] w-[18px] -rotate-12 transition-transform duration-300 group-hover:rotate-0" strokeWidth={1.8} />
                  <span
                    className={`absolute -right-1.5 -top-1.5 h-2 w-2 rounded-full ${
                      isPlaying ? 'animate-pulse' : ''
                    }`}
                    style={{ backgroundColor: accentHex }}
                  />
                </div>
              )}
            </motion.button>

            {/* Live Center Feedback Caption when Open */}
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.16 }}
                  className="pointer-events-none absolute top-full mt-2.5 whitespace-nowrap rounded-full border border-white/15 bg-[#0d0f15]/90 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-ivory/80 backdrop-blur-md"
                >
                  {activeNode
                    ? openMode === 'hold'
                      ? `Release → ${activeNode.label}`
                      : activeNode.label
                    : openMode === 'hold'
                      ? 'Drag to select'
                      : 'Pick or Esc'}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </>
  );
}
