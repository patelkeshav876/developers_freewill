import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BookOpen,
  Compass,
  Disc3,
  Eye,
  EyeOff,
  Home,
  Moon,
  Sun,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMusic } from '../../context/MusicContext';
import { useTheme } from '../../context/ThemeContext';

const HOLD_OPEN_MS = 160;
const MOVE_CANCEL_BEFORE_OPEN_PX = 12;
const CANCEL_INNER_PX = 28;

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
 * Larger tactile radial gesture menu with graphic artwork fitted inside each circular orb
 * (including a rotating grooved vinyl disc + active album artwork inside the Music orb).
 * Works alongside the top Navbar AND when the top Navbar is hidden:
 * - Press & hold (160ms) anywhere on non-interactive space, or press G / / to toggle.
 */
export default function RadialNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const { user } = useAuth();
  const { zenMode, currentTrack, isPlaying } = useMusic();
  const { isLight, toggleTheme, showNavbar, toggleNavMode } = useTheme();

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
        artwork: '/backgrounds/midnight-compile.svg',
        accent: '#67d4e4',
        ringColor: '#FFF06A',
      },
      {
        id: 'music',
        label: isPlaying ? `Playing: ${currentTrack?.title || 'Music'}` : 'Music Turntable',
        to: '/music',
        icon: Disc3,
        isVinylOrb: true,
        artwork: currentTrack?.coverImage || '/covers/midnight-compile.svg',
        accent: '#1ed760',
        ringColor: '#E93632',
      },
      {
        id: 'library',
        label: 'Library',
        to: '/library',
        icon: BookOpen,
        artwork: '/covers/obsidian-drift.svg',
        accent: '#e8c589',
        ringColor: '#FFF0B5',
      },
      {
        id: 'community',
        label: 'Community',
        to: '/community',
        icon: Users,
        artwork: '/covers/neon-solitude.svg',
        accent: '#9c7cff',
        ringColor: '#304FC5',
      },
      {
        id: 'explore',
        label: 'Explore Gallery',
        to: '/explore',
        icon: Compass,
        artwork: '/covers/horizon-zero.svg',
        accent: '#F47732',
        ringColor: '#F47732',
      },
      {
        id: 'profile',
        label: user ? `@${user.username}` : 'Profile / Join',
        to: user ? `/profile/${encodeURIComponent(user.username)}` : '/join',
        icon: User,
        artwork: user?.avatar || '/covers/starlight-protocol.svg',
        accent: '#FF6BC9',
        ringColor: '#FF6BC9',
      },
      {
        id: 'theme',
        label: isLight ? 'Switch: Dark Cinema' : 'Switch: Gen-Z Light',
        action: 'theme',
        icon: isLight ? Moon : Sun,
        isSplitTheme: true,
        accent: '#FFF06A',
        ringColor: '#FFF06A',
      },
      {
        id: 'navbar',
        label: showNavbar ? 'Hide Top Bar' : 'Show Top Bar',
        action: 'navbar',
        icon: showNavbar ? EyeOff : Eye,
        isBrushedMetal: true,
        accent: '#67d4e4',
        ringColor: '#304FC5',
      },
    ];
    const step = 360 / items.length;
    return items.map((item, index) => ({
      ...item,
      angleDeg: -90 + index * step,
    }));
  }, [user, isLight, showNavbar, isPlaying, currentTrack]);

  const radius = viewport.width < 460 ? 118 : 146;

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
      const pad = radius + 82;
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
      if (option.action === 'navbar') {
        toggleNavMode();
        return;
      }
      if (option.to) {
        navigate(option.to);
      }
    },
    [closeMenu, navigate, toggleTheme, toggleNavMode]
  );

  useEffect(() => {
    if (zenMode) {
      closeMenu();
    }
  }, [zenMode, closeMenu]);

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
      if (dist < CANCEL_INNER_PX || dist > radius + 135) return null;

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
    : { type: 'spring', stiffness: 460, damping: 28 };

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
          className={`pointer-events-auto fixed inset-0 z-50 select-none backdrop-blur-[4px] ${
            isLight ? 'bg-offwhite/55' : 'bg-black/40'
          }`}
          style={{
            touchAction: 'none',
            WebkitUserSelect: 'none',
            WebkitTouchCallout: 'none',
          }}
        >
          {/* Radial Launcher Centered at Pointer */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              left: menuCenter.x,
              top: menuCenter.y,
            }}
            className="pointer-events-none fixed left-0 top-0 h-0 w-0"
          >
            {/* Larger Brushed Center × Dismiss Disc */}
            <motion.button
              type="button"
              onClick={closeMenu}
              aria-label="Close navigation menu"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
              transition={springTransition}
              className={`pointer-events-auto relative -left-[22px] -top-[22px] flex h-11 w-11 items-center justify-center rounded-full transition focus:outline-none focus:ring-2 ${
                isLight
                  ? 'border-2 border-ink bg-butter text-ink shadow-[4px_4px_0px_#171717] hover:bg-cherry hover:text-offwhite focus:ring-cobalt'
                  : 'border border-white/30 bg-[radial-gradient(circle_at_30%_30%,#2d3240,#11141c)] text-white shadow-[0_12px_30px_rgba(0,0,0,0.65)] hover:border-white/60 focus:ring-white/60'
              }`}
            >
              <X className="h-4 w-4" strokeWidth={2.2} />
            </motion.button>

            {/* Larger Circular Orbs with Fitted Artwork & Rotating Vinyl Inside */}
            <div role="menu" aria-label="FreeWill radial navigation">
              {nodePositions.map((opt, idx) => {
                const Icon = opt.icon;
                const active = activeIndex === idx;
                const currentRoute = isRouteActive(opt);
                const tooltipOnLeft = opt.x < -14;

                return (
                  <motion.div
                    key={opt.id}
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0, x: opt.x, y: opt.y }
                        : { opacity: 0, x: 0, y: 0, scale: 0.48 }
                    }
                    animate={{
                      opacity: 1,
                      x: opt.x,
                      y: opt.y,
                      scale: active ? 1.15 : 1,
                    }}
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: 0, y: 0, scale: 0.48 }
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
                              borderColor: active ? opt.accent : `${opt.accent}70`,
                              boxShadow: active
                                ? `0 12px 32px ${opt.accent}66, 0 8px 20px rgba(0,0,0,0.72)`
                                : `0 10px 24px rgba(0,0,0,0.68), 0 0 14px ${opt.accent}28`,
                            }
                          : undefined
                      }
                      className={`pointer-events-auto relative -left-[28px] -top-[28px] flex h-14 w-14 items-center justify-center overflow-hidden rounded-full transition-all duration-150 focus:outline-none focus:ring-2 ${
                        isLight
                          ? `border-2 border-ink ${
                              active
                                ? 'shadow-[6px_6px_0px_#171717]'
                                : 'shadow-[4px_4px_0px_#171717]'
                            } focus:ring-cobalt`
                          : 'border-2 bg-[#11131a] focus:ring-white/60'
                      }`}
                    >
                      {/* Fitted Circular Design Inside Each Element */}
                      {opt.isVinylOrb ? (
                        /* Grooved Vinyl + Rotating Track Cover Artwork inside Music Orb (Screenshot 2) */
                        <div
                          className="animate-vinyl-slow absolute inset-0 flex items-center justify-center rounded-full"
                          style={{
                            animationPlayState: isPlaying ? 'running' : 'paused',
                            background:
                              'repeating-radial-gradient(circle at center, #0e0f12 0px, #0e0f12 2px, #21242b 3px, #0b0c0f 4px)',
                          }}
                        >
                          <div className="h-[58%] w-[58%] overflow-hidden rounded-full border border-black/80 shadow">
                            <img
                              src={opt.artwork}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <span className="absolute h-2 w-2 rounded-full border border-black/70 bg-white" />
                        </div>
                      ) : opt.isSplitTheme ? (
                        /* Diagonal Dark/Light Graphic Disc */
                        <div
                          className="absolute inset-0"
                          style={{
                            background:
                              'linear-gradient(135deg, #171717 0%, #171717 50%, #FFF06A 50%, #FFF06A 100%)',
                          }}
                        />
                      ) : opt.isBrushedMetal ? (
                        /* Brushed Metallic Turntable Switch Look */
                        <div
                          className="absolute inset-0"
                          style={{
                            background: isLight
                              ? 'linear-gradient(145deg, #e5e7eb 0%, #bfc5ce 100%)'
                              : 'linear-gradient(145deg, #2d313d 0%, #161820 100%)',
                          }}
                        />
                      ) : (
                        /* Fitted Cover Artwork + Tactile Ring Frame */
                        <>
                          <img
                            src={opt.artwork}
                            alt=""
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300"
                            style={{ transform: active ? 'scale(1.12)' : 'scale(1.02)' }}
                          />
                          <span
                            className="absolute inset-0"
                            style={{
                              background:
                                'radial-gradient(circle, rgba(12,14,20,0.35) 20%, rgba(12,14,20,0.72) 100%)',
                            }}
                          />
                          <span
                            className="pointer-events-none absolute inset-1 rounded-full border border-white/25"
                            style={{ borderColor: `${opt.ringColor}66` }}
                          />
                        </>
                      )}

                      {/* Crisp Center Icon Lens */}
                      {!opt.isVinylOrb && (
                        <span
                          className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full shadow-md backdrop-blur-sm transition ${
                            opt.isSplitTheme
                              ? 'border border-ink bg-white/90 text-ink'
                              : opt.isBrushedMetal
                                ? isLight
                                  ? 'border border-ink bg-white/90 text-ink'
                                  : 'border border-white/25 bg-black/50 text-white'
                                : 'border border-white/30 bg-black/45 text-white'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" strokeWidth={2.2} />
                        </span>
                      )}

                      {currentRoute && (
                        <span
                          className="absolute right-1 top-1 z-20 h-2.5 w-2.5 rounded-full border border-ink shadow"
                          style={{ backgroundColor: opt.accent }}
                        />
                      )}
                    </button>

                    {/* Speech-Bubble Side Label */}
                    {active && (
                      <motion.div
                        initial={{ opacity: 0, x: tooltipOnLeft ? 6 : -6, scale: 0.94 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        transition={{ duration: 0.12 }}
                        className={`pointer-events-none absolute top-[-16px] z-20 whitespace-nowrap rounded-xl px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider ${
                          tooltipOnLeft ? 'right-[36px]' : 'left-[36px]'
                        } ${
                          isLight
                            ? 'border-2 border-ink bg-butter text-ink shadow-[4px_4px_0px_#171717]'
                            : 'border border-white/25 bg-[#12151e] text-white shadow-[0_12px_28px_rgba(0,0,0,0.65)]'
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
