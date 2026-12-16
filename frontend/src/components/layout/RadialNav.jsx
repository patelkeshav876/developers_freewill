import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Compass, Disc3, Home, User, Users, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMusic } from '../../context/MusicContext';
import { useTheme } from '../../context/ThemeContext';

const HOLD_OPEN_MS = 200;
const MOVE_CANCEL_BEFORE_OPEN_PX = 12;
const CANCEL_INNER_PX = 30;

const INTERACTIVE_SELECTOR = [
  'button',
  'a',
  'input',
  'textarea',
  'select',
  'option',
  'label',
  'iframe',
  'video',
  'audio',
  '[role="button"]',
  '[role="link"]',
  '[role="slider"]',
  '[role="menuitem"]',
  '[contenteditable="true"]',
  '[data-no-radial]',
].join(',');

/**
 * Zero-clutter Pinterest-style press-and-hold radial gesture navigation.
 * - Renders nothing visible when idle so the canvas/experience stays completely unobstructed.
 * - Press & hold anywhere on non-interactive space (desktop mouse/trackpad or mobile touch)
 *   for 200ms to bloom the radial menu right at the pointer.
 * - Drag toward any option and release to navigate; release in center/outside to close.
 * - Press `M` (when not typing) to toggle at screen center, or `Escape` to close.
 */
export default function RadialNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const { user } = useAuth();
  const { sourceMode, zenMode } = useMusic();
  const { isLight } = useTheme();

  const [isOpen, setIsOpen] = useState(false);
  const [openMode, setOpenMode] = useState('hold'); // 'hold' | 'keyboard'
  const [pressPos, setPressPos] = useState(null); // { x, y } while holding before open
  const [menuCenter, setMenuCenter] = useState({ x: 0, y: 0 });
  const [activeIndex, setActiveIndex] = useState(null);
  const [pointerVec, setPointerVec] = useState(null); // { dx, dy }
  const [viewport, setViewport] = useState(() =>
    typeof window !== 'undefined'
      ? { width: window.innerWidth, height: window.innerHeight }
      : { width: 1200, height: 800 }
  );

  const gestureRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    opened: false,
    holdTimer: null,
    center: { x: 0, y: 0 },
  });

  const navOptions = useMemo(
    () => [
      { id: 'home', label: 'Home', to: '/', icon: Home, angleDeg: -90 },
      { id: 'music', label: 'Music', to: '/music', icon: Disc3, angleDeg: -18 },
      { id: 'community', label: 'Community', to: '/community', icon: Users, angleDeg: 54 },
      { id: 'explore', label: 'Explore', to: '/explore', icon: Compass, angleDeg: 126 },
      {
        id: 'profile',
        label: user ? `@${user.username}` : 'Profile',
        to: user ? `/profile/${encodeURIComponent(user.username)}` : '/join',
        icon: User,
        angleDeg: 198,
      },
    ],
    [user]
  );

  const radius = viewport.width < 460 ? 104 : 124;

  const nodePositions = useMemo(
    () =>
      navOptions.map((opt) => {
        const rad = (opt.angleDeg * Math.PI) / 180;
        return {
          ...opt,
          x: Math.cos(rad) * radius,
          y: Math.sin(rad) * radius,
        };
      }),
    [navOptions, radius]
  );

  const clampCenter = useCallback(
    (x, y) => {
      const pad = radius + 68;
      const minX = Math.min(pad, viewport.width / 2);
      const maxX = Math.max(minX, viewport.width - pad);
      const minY = Math.min(pad, viewport.height / 2);
      const maxY = Math.max(minY, viewport.height - pad);
      return {
        x: Math.min(Math.max(x, minX), maxX),
        y: Math.min(Math.max(y, minY), maxY),
      };
    },
    [radius, viewport]
  );

  useEffect(() => {
    const onResize = () =>
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const closeMenu = useCallback(() => {
    window.clearTimeout(gestureRef.current.holdTimer);
    gestureRef.current.active = false;
    gestureRef.current.opened = false;
    document.body.style.userSelect = '';
    document.body.style.webkitUserSelect = '';
    setIsOpen(false);
    setPressPos(null);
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

  // Close cleanly if zen immersion hides UI
  useEffect(() => {
    if (zenMode) {
      closeMenu();
    }
  }, [zenMode, closeMenu]);

  // Keyboard shortcuts: Escape to close, M (outside inputs) to toggle centered menu
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        closeMenu();
        return;
      }
      if (
        (e.key === '/' || e.key.toLowerCase() === 'g') &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !zenMode
      ) {
        const tag = e.target?.tagName?.toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) {
          return;
        }
        e.preventDefault();
        if (isOpen) {
          closeMenu();
        } else {
          setOpenMode('keyboard');
          setMenuCenter({ x: viewport.width / 2, y: viewport.height / 2 });
          setActiveIndex(null);
          setPointerVec(null);
          setIsOpen(true);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, zenMode, viewport, closeMenu]);

  const findTargetedIndex = useCallback(
    (dx, dy) => {
      const dist = Math.hypot(dx, dy);
      if (dist < CANCEL_INNER_PX || dist > radius + 130) return null;

      const thetaDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      let bestIdx = null;
      let bestDelta = Infinity;
      nodePositions.forEach((node, idx) => {
        const delta = Math.abs(((thetaDeg - node.angleDeg + 540) % 360) - 180);
        if (delta < bestDelta) {
          bestDelta = delta;
          bestIdx = idx;
        }
      });
      return bestIdx;
    },
    [nodePositions, radius]
  );

  // Global press-and-hold listener across the entire screen
  useEffect(() => {
    const onPointerDown = (e) => {
      if (zenMode || isOpen) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      const target = e.target;
      if (target instanceof Element && target.closest(INTERACTIVE_SELECTOR)) {
        return;
      }

      window.clearTimeout(gestureRef.current.holdTimer);
      const center = clampCenter(e.clientX, e.clientY);

      const g = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        opened: false,
        holdTimer: null,
        center,
      };
      gestureRef.current = g;
      setPressPos({ x: e.clientX, y: e.clientY });

      g.holdTimer = window.setTimeout(() => {
        if (!gestureRef.current.active || gestureRef.current.pointerId !== g.pointerId) return;
        g.opened = true;
        window.getSelection()?.removeAllRanges();
        document.body.style.userSelect = 'none';
        document.body.style.webkitUserSelect = 'none';
        setPressPos(null);
        setOpenMode('hold');
        setMenuCenter(g.center);
        setActiveIndex(null);
        setPointerVec({ dx: g.startX - g.center.x, dy: g.startY - g.center.y });
        setIsOpen(true);
      }, HOLD_OPEN_MS);
    };

    const onPointerMove = (e) => {
      const g = gestureRef.current;
      if (!g.active || e.pointerId !== g.pointerId) return;

      if (!g.opened) {
        const moveDist = Math.hypot(e.clientX - g.startX, e.clientY - g.startY);
        if (moveDist > MOVE_CANCEL_BEFORE_OPEN_PX) {
          window.clearTimeout(g.holdTimer);
          g.active = false;
          setPressPos(null);
        }
        return;
      }

      const dx = e.clientX - g.center.x;
      const dy = e.clientY - g.center.y;
      setPointerVec({ dx, dy });
      setActiveIndex(findTargetedIndex(dx, dy));
    };

    const finishGesture = (e, cancelled = false) => {
      const g = gestureRef.current;
      if (!g.active || e.pointerId !== g.pointerId) return;
      window.clearTimeout(g.holdTimer);
      const wasOpened = g.opened;
      g.active = false;
      g.opened = false;
      setPressPos(null);

      if (wasOpened) {
        const blockClick = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
        };
        window.addEventListener('click', blockClick, true);
        window.setTimeout(() => window.removeEventListener('click', blockClick, true), 120);

        if (!cancelled) {
          const dx = e.clientX - g.center.x;
          const dy = e.clientY - g.center.y;
          const finalIdx = findTargetedIndex(dx, dy);
          if (finalIdx !== null && nodePositions[finalIdx]) {
            selectOption(nodePositions[finalIdx]);
            return;
          }
        }
        closeMenu();
      }
    };

    const onPointerUp = (e) => finishGesture(e, false);
    const onPointerCancel = (e) => finishGesture(e, true);

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);

    return () => {
      window.clearTimeout(gestureRef.current.holdTimer);
      document.body.style.userSelect = '';
      document.body.style.webkitUserSelect = '';
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
    };
  }, [zenMode, isOpen, clampCenter, findTargetedIndex, nodePositions, selectOption, closeMenu]);

  const isRouteActive = (option) => {
    if (option.id === 'home') return location.pathname === '/';
    if (option.id === 'profile') {
      return location.pathname.startsWith('/profile') || location.pathname === '/join';
    }
    return location.pathname === option.to;
  };

  const isSpotify = sourceMode === 'spotify-sdk' || sourceMode === 'spotify-embed';
  const accentHex = isLight ? '#304FC5' : isSpotify ? '#1ed760' : '#67d4e4';
  const activeNode = activeIndex !== null ? nodePositions[activeIndex] : null;
  const springTransition = shouldReduceMotion
    ? { duration: 0.12 }
    : { type: 'spring', stiffness: 440, damping: 28 };

  const svgExtent = radius + 60;

  if (!pressPos && !isOpen) {
    return null;
  }

  return (
    <>
      {/* Subtle Hold-Charge Ring at Cursor/Finger before radial bloom */}
      <AnimatePresence>
        {pressPos && !isOpen && (
          <motion.svg
            key="hold-charge-ring"
            width="60"
            height="60"
            viewBox="0 0 60 60"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.12 }}
            style={{
              left: pressPos.x - 30,
              top: pressPos.y - 30,
            }}
            className="pointer-events-none fixed z-50"
            aria-hidden="true"
          >
            <circle
              cx="30"
              cy="30"
              r="22"
              fill={isLight ? 'rgba(255,240,106,0.85)' : 'rgba(12,14,20,0.35)'}
              stroke={isLight ? '#171717' : 'rgba(255,255,255,0.18)'}
              strokeWidth="1.5"
            />
            <motion.circle
              cx="30"
              cy="30"
              r="22"
              fill="none"
              stroke={isLight ? '#E93632' : accentHex}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeDasharray="138.2"
              initial={{ strokeDashoffset: 138.2 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0.05 : HOLD_OPEN_MS / 1000,
                ease: 'linear',
              }}
            />
          </motion.svg>
        )}
      </AnimatePresence>

      {/* Atmospheric Backdrop + Radial Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="radial-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.1 : 0.18 }}
            onClick={closeMenu}
            onContextMenu={(e) => e.preventDefault()}
            className={`pointer-events-auto fixed inset-0 z-50 select-none backdrop-blur-sm ${
              isLight ? 'bg-offwhite/65' : 'bg-black/45'
            }`}
            style={{
              touchAction: 'none',
              WebkitUserSelect: 'none',
              WebkitTouchCallout: 'none',
            }}
          >
            {/* Radial Constellation Centered at Pointer (clamped inside viewport) */}
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                left: menuCenter.x,
                top: menuCenter.y,
              }}
              className="pointer-events-none fixed left-0 top-0 h-0 w-0"
            >
              {/* Orbital Ring & Live Pointer Vector */}
              <svg
                width={svgExtent * 2}
                height={svgExtent * 2}
                viewBox={`${-svgExtent} ${-svgExtent} ${svgExtent * 2} ${svgExtent * 2}`}
                className="pointer-events-none absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 overflow-visible"
                aria-hidden="true"
              >
                <circle
                  cx={0}
                  cy={0}
                  r={radius}
                  fill="none"
                  stroke={isLight ? 'rgba(23,23,23,0.28)' : 'rgba(255,255,255,0.14)'}
                  strokeWidth={isLight ? '1.5' : '1'}
                  strokeDasharray="4 6"
                />
                <circle
                  cx={0}
                  cy={0}
                  r={CANCEL_INNER_PX}
                  fill={isLight ? 'rgba(255,240,181,0.72)' : 'rgba(12,14,20,0.45)'}
                  stroke={isLight ? '#171717' : 'rgba(255,255,255,0.18)'}
                  strokeWidth={isLight ? '1.5' : '1'}
                />
                {(activeNode || (openMode === 'hold' && pointerVec)) && (
                  <line
                    x1={0}
                    y1={0}
                    x2={activeNode ? activeNode.x : pointerVec.dx}
                    y2={activeNode ? activeNode.y : pointerVec.dy}
                    stroke={
                      activeNode
                        ? accentHex
                        : isLight
                          ? 'rgba(23,23,23,0.45)'
                          : 'rgba(255,255,255,0.3)'
                    }
                    strokeWidth={activeNode ? '2.5' : '1.5'}
                    strokeLinecap="round"
                  />
                )}
              </svg>

              {/* Center Hub Indicator */}
              <div
                className={`pointer-events-auto relative -left-5 -top-5 flex h-10 w-10 items-center justify-center rounded-full shadow-lg ${
                  isLight
                    ? 'border-2 border-ink bg-butter text-ink shadow-[3px_3px_0px_#171717]'
                    : 'border border-white/25 bg-[#0e1118]/80 text-white/75 backdrop-blur-xl'
                }`}
              >
                {openMode === 'keyboard' ? (
                  <button
                    type="button"
                    onClick={closeMenu}
                    aria-label="Close navigation menu"
                    className={`flex h-full w-full items-center justify-center rounded-full focus:outline-none focus:ring-2 ${
                      isLight ? 'focus:ring-cobalt' : 'hover:text-white focus:ring-white/60'
                    }`}
                  >
                    <X className="h-4 w-4" strokeWidth={2} />
                  </button>
                ) : (
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: activeNode
                        ? accentHex
                        : isLight
                          ? '#171717'
                          : 'rgba(255,255,255,0.45)',
                    }}
                  />
                )}
              </div>

              {/* 5 Orbital Menu Items */}
              <div role="menu" aria-label="FreeWill radial navigation">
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
                        delay: shouldReduceMotion ? 0 : idx * 0.025,
                      }}
                      className="pointer-events-none absolute left-0 top-0 h-0 w-0"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onPointerEnter={() => {
                          if (openMode === 'keyboard') setActiveIndex(idx);
                        }}
                        onPointerLeave={() => {
                          if (openMode === 'keyboard') setActiveIndex(null);
                        }}
                        onClick={() => selectOption(opt)}
                        aria-current={currentRoute ? 'page' : undefined}
                        className={`pointer-events-auto relative -left-6 -top-6 flex h-12 w-12 items-center justify-center rounded-full transition-colors duration-150 focus:outline-none focus:ring-2 ${
                          isLight
                            ? active
                              ? 'border-2 border-ink bg-cherry text-offwhite shadow-[4px_4px_0px_#171717] focus:ring-cobalt'
                              : currentRoute
                                ? 'border-2 border-ink bg-cobalt text-offwhite shadow-[4px_4px_0px_#171717] focus:ring-cobalt'
                                : 'border-2 border-ink bg-offwhite text-ink shadow-[4px_4px_0px_#171717] hover:bg-butter focus:ring-cobalt'
                            : active
                              ? 'border border-white/80 bg-white/25 text-white shadow-[0_0_28px_rgba(103,212,228,0.45)] backdrop-blur-xl focus:ring-white/60'
                              : currentRoute
                                ? 'border border-white/50 bg-white/15 text-white shadow-[0_10px_28px_rgba(0,0,0,0.55)] backdrop-blur-xl focus:ring-white/60'
                                : 'border border-white/25 bg-[#0e1118]/80 text-ivory/85 shadow-[0_10px_28px_rgba(0,0,0,0.65)] backdrop-blur-xl hover:border-white/50 hover:text-white focus:ring-white/60'
                        }`}
                      >
                        <Icon className="h-[18px] w-[18px]" strokeWidth={isLight ? 2.1 : 1.8} />
                        {currentRoute && (
                          <span
                            className={`absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full ${
                              isLight ? 'border border-ink bg-butter' : 'border border-obsidian'
                            }`}
                            style={!isLight ? { backgroundColor: accentHex } : undefined}
                          />
                        )}
                        <span
                          className={`pointer-events-none absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.16em] transition ${
                            isLight
                              ? active
                                ? 'border-2 border-ink bg-butter font-bold text-ink shadow-[2px_2px_0px_#171717]'
                                : 'border-2 border-ink bg-offwhite font-bold text-ink shadow-[2px_2px_0px_#171717]'
                              : active
                                ? 'border border-white/55 bg-white font-semibold text-obsidian shadow-lg backdrop-blur-md'
                                : 'border border-white/15 bg-[#0d0f15]/85 text-ivory/90 backdrop-blur-md'
                          }`}
                        >
                          {opt.label}
                        </span>
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
