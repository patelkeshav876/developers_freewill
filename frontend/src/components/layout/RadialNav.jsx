import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BookOpen, Compass, Disc3, Home, Moon, Sun, User, Users, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMusic } from '../../context/MusicContext';
import { useTheme } from '../../context/ThemeContext';

const HOLD_OPEN_MS = 160;
const MOVE_CANCEL_BEFORE_OPEN_PX = 12;
const CANCEL_INNER_PX = 26;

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
  'canvas',
  '[role="button"]',
  '[role="link"]',
  '[role="slider"]',
  '[role="menuitem"]',
  '[contenteditable="true"]',
  '[data-no-radial]',
].join(',');

/**
 * Clean minimal radial gesture menu inspired by clean white/black circular launcher UIs.
 * - Zero idle button on screen and zero pre-open circular charge animation.
 * - Press & hold (160ms) anywhere on non-interactive space to bloom options around the cursor.
 * - Drag onto any circular orb and release to navigate or switch visual design; release in center to close.
 * - Also supports G or / keyboard toggle and Escape to close.
 */
export default function RadialNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const { user } = useAuth();
  const { zenMode } = useMusic();
  const { isLight, toggleTheme } = useTheme();

  const [isOpen, setIsOpen] = useState(false);
  const [openMode, setOpenMode] = useState('hold'); // 'hold' | 'keyboard'
  const [menuCenter, setMenuCenter] = useState({ x: 0, y: 0 });
  const [activeIndex, setActiveIndex] = useState(null);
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

  const navOptions = useMemo(() => {
    const items = [
      {
        id: 'home',
        label: 'Home',
        to: '/',
        icon: Home,
        lightBg: 'bg-butter text-ink',
        darkAccent: '#67d4e4',
      },
      {
        id: 'music',
        label: 'Music Stage',
        to: '/music',
        icon: Disc3,
        lightBg: 'bg-cherry text-offwhite',
        darkAccent: '#1ed760',
      },
      {
        id: 'library',
        label: 'Library',
        to: '/library',
        icon: BookOpen,
        lightBg: 'bg-cream text-ink',
        darkAccent: '#e8c589',
      },
      {
        id: 'community',
        label: 'Community',
        to: '/community',
        icon: Users,
        lightBg: 'bg-cobalt text-offwhite',
        darkAccent: '#9c7cff',
      },
      {
        id: 'explore',
        label: 'Explore Gallery',
        to: '/explore',
        icon: Compass,
        lightBg: 'bg-tangerine text-ink',
        darkAccent: '#F47732',
      },
      {
        id: 'profile',
        label: user ? `@${user.username}` : 'Profile / Join',
        to: user ? `/profile/${encodeURIComponent(user.username)}` : '/join',
        icon: User,
        lightBg: 'bg-poppink text-ink',
        darkAccent: '#FF6BC9',
      },
      {
        id: 'theme',
        label: isLight ? 'Switch: Dark Cinema' : 'Switch: Gen-Z Light',
        action: 'theme',
        icon: isLight ? Moon : Sun,
        lightBg: 'bg-offwhite text-ink',
        darkAccent: '#FFF06A',
      },
    ];
    const step = 360 / items.length;
    return items.map((item, index) => ({
      ...item,
      angleDeg: -90 + index * step,
    }));
  }, [user, isLight]);

  const radius = viewport.width < 460 ? 102 : 120;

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
      const pad = radius + 72;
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
    setActiveIndex(null);
  }, []);

  const selectOption = useCallback(
    (option) => {
      if (!option) return;
      closeMenu();
      if (option.action === 'theme') {
        toggleTheme();
        return;
      }
      if (option.to) {
        navigate(option.to);
      }
    },
    [closeMenu, navigate, toggleTheme]
  );

  useEffect(() => {
    if (zenMode) {
      closeMenu();
    }
  }, [zenMode, closeMenu]);

  // Keyboard shortcuts: Escape to close, G or / to toggle centered launcher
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
      if (dist < CANCEL_INNER_PX || dist > radius + 125) return null;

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

  // Global press-and-hold listener (with zero pre-open circular charge animation)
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

      g.holdTimer = window.setTimeout(() => {
        if (!gestureRef.current.active || gestureRef.current.pointerId !== g.pointerId) return;
        g.opened = true;
        window.getSelection()?.removeAllRanges();
        document.body.style.userSelect = 'none';
        document.body.style.webkitUserSelect = 'none';
        setOpenMode('hold');
        setMenuCenter(g.center);
        setActiveIndex(null);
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
        }
        return;
      }

      const dx = e.clientX - g.center.x;
      const dy = e.clientY - g.center.y;
      setActiveIndex(findTargetedIndex(dx, dy));
    };

    const finishGesture = (e, cancelled = false) => {
      const g = gestureRef.current;
      if (!g.active || e.pointerId !== g.pointerId) return;
      window.clearTimeout(g.holdTimer);
      const wasOpened = g.opened;
      g.active = false;
      g.opened = false;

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
    if (!option.to) return false;
    if (option.id === 'home') return location.pathname === '/';
    if (option.id === 'profile') {
      return location.pathname.startsWith('/profile') || location.pathname === '/join';
    }
    return location.pathname === option.to;
  };

  const springTransition = shouldReduceMotion
    ? { duration: 0.1 }
    : { type: 'spring', stiffness: 480, damping: 30 };

  if (!isOpen) {
    return null;
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="radial-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.08 : 0.16 }}
          onClick={closeMenu}
          onContextMenu={(e) => e.preventDefault()}
          className="pointer-events-auto fixed inset-0 z-50 bg-black/25 backdrop-blur-[3px] select-none"
          style={{
            touchAction: 'none',
            WebkitUserSelect: 'none',
            WebkitTouchCallout: 'none',
          }}
        >
          {/* Radial Launcher Centered at Pointer (clamped inside viewport) */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              left: menuCenter.x,
              top: menuCenter.y,
            }}
            className="pointer-events-none fixed left-0 top-0 h-0 w-0"
          >
            {/* Center × Dismiss Button */}
            <motion.button
              type="button"
              onClick={closeMenu}
              aria-label="Close navigation menu"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
              transition={springTransition}
              className={`pointer-events-auto relative -left-[18px] -top-[18px] flex h-9 w-9 items-center justify-center rounded-full transition focus:outline-none focus:ring-2 ${
                isLight
                  ? 'border-2 border-ink bg-butter text-ink shadow-[4px_4px_0px_#171717] hover:bg-cherry hover:text-offwhite focus:ring-cobalt'
                  : 'border border-white/25 bg-[#12151e]/90 text-white shadow-[0_10px_28px_rgba(0,0,0,0.65)] backdrop-blur-md hover:border-white/55 focus:ring-white/60'
              }`}
            >
              <X className="h-4 w-4" strokeWidth={2.2} />
            </motion.button>

            {/* Colorful Circular Nodes with Shadows + Side Tooltip Bubble */}
            <div role="menu" aria-label="FreeWill radial navigation">
              {nodePositions.map((opt, idx) => {
                const Icon = opt.icon;
                const active = activeIndex === idx;
                const currentRoute = isRouteActive(opt);
                const tooltipOnLeft = opt.x < -12;

                return (
                  <motion.div
                    key={opt.id}
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0, x: opt.x, y: opt.y }
                        : { opacity: 0, x: 0, y: 0, scale: 0.5 }
                    }
                    animate={{
                      opacity: 1,
                      x: opt.x,
                      y: opt.y,
                      scale: active ? 1.14 : 1,
                    }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: 0, y: 0, scale: 0.5 }
                    }
                    transition={{
                      ...springTransition,
                      delay: shouldReduceMotion ? 0 : idx * 0.018,
                    }}
                    className="pointer-events-none absolute left-0 top-0 h-0 w-0"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onPointerEnter={() => setActiveIndex(idx)}
                      onPointerLeave={() => {
                        if (openMode === 'keyboard') setActiveIndex(null);
                      }}
                      onClick={() => selectOption(opt)}
                      aria-current={currentRoute ? 'page' : undefined}
                      style={
                        !isLight
                          ? {
                              borderColor: active ? opt.darkAccent : `${opt.darkAccent}55`,
                              boxShadow: active
                                ? `0 12px 30px ${opt.darkAccent}66, 0 6px 18px rgba(0,0,0,0.65)`
                                : `0 10px 24px rgba(0,0,0,0.65), 0 0 14px ${opt.darkAccent}26`,
                            }
                          : undefined
                      }
                      className={`pointer-events-auto relative -left-[22px] -top-[22px] flex h-11 w-11 items-center justify-center rounded-full transition-all duration-150 focus:outline-none focus:ring-2 ${
                        isLight
                          ? `border-2 border-ink ${opt.lightBg} ${
                              active
                                ? 'shadow-[6px_6px_0px_#171717]'
                                : 'shadow-[4px_4px_0px_#171717]'
                            } focus:ring-cobalt`
                          : active
                            ? 'border-2 bg-[#171b26] text-white focus:ring-white/60'
                            : 'border bg-[#10131c]/95 text-white backdrop-blur-md hover:bg-[#171b26] focus:ring-white/60'
                      }`}
                    >
                      <Icon
                        className="h-[18px] w-[18px]"
                        strokeWidth={2}
                        style={!isLight ? { color: active ? '#ffffff' : opt.darkAccent } : undefined}
                      />
                      {currentRoute && !active && (
                        <span
                          className={`absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full ${
                            isLight ? 'border border-ink bg-ink' : 'border border-[#10131c]'
                          }`}
                          style={!isLight ? { backgroundColor: opt.darkAccent } : undefined}
                        />
                      )}
                    </button>

                    {/* Colorful Speech-bubble side label */}
                    {active && (
                      <motion.div
                        initial={{ opacity: 0, x: tooltipOnLeft ? 6 : -6, scale: 0.94 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        transition={{ duration: 0.12 }}
                        className={`pointer-events-none absolute top-[-16px] z-20 whitespace-nowrap rounded-xl px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider ${
                          tooltipOnLeft ? 'right-[32px]' : 'left-[32px]'
                        } ${
                          isLight
                            ? 'border-2 border-ink bg-butter text-ink shadow-[4px_4px_0px_#171717]'
                            : 'border border-white/25 bg-[#12151e] text-white shadow-[0_12px_28px_rgba(0,0,0,0.6)]'
                        }`}
                      >
                        {opt.label}
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
