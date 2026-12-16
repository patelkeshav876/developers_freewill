import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BookOpen,
  Compass,
  Eye,
  EyeOff,
  Home,
  Moon,
  Pause,
  Play,
  Radio,
  SkipBack,
  SkipForward,
  Sparkles,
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
const CANCEL_INNER_PX = 32;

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
 * Radial Theme 1: Wave-Split Artwork Medallion Orb
 */
function MedallionOrb({ opt, active, currentRoute, isLight, isPlaying, progress, compact }) {
  const Icon = opt.icon;
  const arcTotal = 148;
  const arcFill = opt.isMusic ? Math.max(0.14, progress / 100) * arcTotal : arcTotal * 0.56;

  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded-full transition-all duration-200 ${
        isLight
          ? 'border-[2.5px] border-ink bg-offwhite'
          : 'border border-white/25 bg-[#191b20]'
      }`}
      style={{
        boxShadow: active
          ? isLight
            ? `0 12px 24px rgba(23,23,23,0.34), 0 0 0 3px ${opt.accent}`
            : `0 14px 30px rgba(0,0,0,0.85), 0 0 20px ${opt.accent}66`
          : isLight
            ? '0 8px 18px rgba(23,23,23,0.22)'
            : '0 10px 24px rgba(0,0,0,0.72)',
      }}
    >
      <div className="relative h-[58%] w-full overflow-hidden">
        {opt.isSplitTheme ? (
          <div
            className="h-full w-full"
            style={{
              background: isLight
                ? 'linear-gradient(135deg, #304FC5 0%, #FFF06A 55%, #F47732 100%)'
                : 'linear-gradient(135deg, #0b0e1a 0%, #304FC5 60%, #FFF06A 100%)',
            }}
          />
        ) : opt.isBrushedMetal ? (
          <div
            className="flex h-full w-full items-start justify-center pt-2"
            style={{
              background: isLight
                ? 'linear-gradient(145deg, #FFF0B5 0%, #e5e7eb 100%)'
                : 'linear-gradient(145deg, #2d323e 0%, #171920 100%)',
            }}
          >
            <div
              className={`h-2.5 w-9 rounded-full border ${
                isLight ? 'border-ink bg-butter' : 'border-white/35 bg-white/15'
              }`}
            />
          </div>
        ) : opt.isBooks ? (
          <div
            className={`flex h-full w-full items-end justify-center gap-1 px-3 pb-3 pt-2 ${
              isLight ? 'bg-cream' : 'bg-[#171922]'
            }`}
          >
            <span className="h-6 w-2 rounded-t-sm border border-black/30 bg-[#304FC5]" />
            <span className="h-7 w-2 rounded-t-sm border border-black/30 bg-[#E93632]" />
            <span className="h-5 w-2 rounded-t-sm border border-black/30 bg-[#FFF06A]" />
            <span className="h-7 w-2 rounded-t-sm border border-black/30 bg-[#F47732]" />
          </div>
        ) : (
          <>
            <img
              src={opt.artwork}
              alt=""
              className="h-full w-full object-cover object-center transition-transform duration-300"
              style={{ transform: active ? 'scale(1.1)' : 'scale(1.02)' }}
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: opt.isMusic
                  ? 'linear-gradient(180deg, rgba(0,0,0,0.05) 45%, rgba(0,0,0,0.35) 100%)'
                  : 'linear-gradient(180deg, rgba(16,18,24,0.12) 0%, rgba(16,18,24,0.45) 100%)',
              }}
            />
          </>
        )}
      </div>

      <svg
        viewBox="0 0 100 62"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 left-0 h-[56%] w-full"
        aria-hidden="true"
      >
        <path
          d="M0 18 Q 22 28 50 6 Q 78 28 100 18 L 100 62 L 0 62 Z"
          fill={isLight ? '#171717' : '#232222'}
        />
      </svg>

      <div className="relative z-10 -mt-1 flex h-[45%] flex-col items-center justify-center px-1.5 pb-1 text-center text-white">
        <p
          className={`max-w-full truncate font-sans font-bold leading-tight tracking-tight ${
            compact ? 'text-[8.5px]' : 'text-[9.5px]'
          }`}
        >
          {opt.shortTitle}
        </p>
        <p className={`max-w-full truncate opacity-65 ${compact ? 'text-[7px]' : 'text-[7.5px]'}`}>
          {opt.subtitle}
        </p>

        {opt.isMusic ? (
          <div className="mt-0.5 flex items-center justify-center gap-1.5">
            <SkipBack className="h-2 w-2 opacity-65" />
            <span
              className="flex items-center justify-center rounded-full shadow"
              style={{
                width: compact ? 14 : 17,
                height: compact ? 14 : 17,
                backgroundColor: opt.accent,
              }}
            >
              {isPlaying ? (
                <Pause className="h-2 w-2 fill-white text-white" />
              ) : (
                <Play className="ml-[1px] h-2 w-2 fill-white text-white" />
              )}
            </span>
            <SkipForward className="h-2 w-2 opacity-65" />
          </div>
        ) : (
          <div className="mt-0.5 flex items-center justify-center">
            <span
              className="flex items-center justify-center rounded-full shadow"
              style={{
                width: compact ? 14 : 17,
                height: compact ? 14 : 17,
                backgroundColor: opt.accent,
                color:
                  opt.accent === '#FFF06A' || opt.accent === '#FFF0B5' || opt.accent === '#e8c589'
                    ? '#171717'
                    : '#ffffff',
              }}
            >
              <Icon className="h-2.5 w-2.5" strokeWidth={2.4} />
            </span>
          </div>
        )}
      </div>

      <svg
        viewBox="0 0 100 100"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <path
          d="M 8 68 A 46 46 0 0 0 92 68"
          fill="none"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M 8 68 A 46 46 0 0 0 92 68"
          fill="none"
          stroke={opt.accent}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={`${arcFill} 200`}
        />
      </svg>

      {currentRoute && (
        <span
          className="absolute right-2 top-2 z-20 h-2.5 w-2.5 rounded-full border border-ink shadow"
          style={{ backgroundColor: opt.accent }}
        />
      )}
    </div>
  );
}

/**
 * Radial Theme 2: Tactile 3D Toy Sculpture Pucks & Stitched Cushions
 * Inspired by the plush yellow stitched buttons, coral concentric audio ring,
 * woodgrain carved disc, checkered compass puck, and lilac/pink velvet cushion.
 */
function ToySculptOrb({ opt, active, currentRoute, compact, isPlaying }) {
  const Icon = opt.icon;
  const iconCls = compact ? 'h-5 w-5' : 'h-6 w-6';
  const ringShadow = active
    ? '0 16px 32px rgba(0,0,0,0.45), 0 0 0 3px #FFF06A'
    : '0 12px 24px rgba(0,0,0,0.34), inset 0 -4px 8px rgba(0,0,0,0.2), inset 0 3px 6px rgba(255,255,255,0.45)';

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full transition-shadow duration-200"
      style={{ boxShadow: ringShadow }}
    >
      {opt.id === 'home' && (
        /* Plush Butter-Yellow Stitched Cushion with Home icon */
        <div
          className="relative flex h-full w-full items-center justify-center rounded-full border border-[#c79a1a]"
          style={{
            background: 'radial-gradient(circle at 32% 28%, #fff69e 0%, #f6cf45 58%, #cf9d17 100%)',
          }}
        >
          <span className="pointer-events-none absolute inset-1.5 rounded-full border border-dashed border-[#a57908]/45" />
          <Home className={`${iconCls} text-[#1d2b22] drop-shadow-sm`} strokeWidth={2.3} />
        </div>
      )}

      {opt.id === 'music' && (
        /* Glossy Coral-Red Concentric Ring Target Puck */
        <div
          className="relative flex h-full w-full items-center justify-center rounded-full border border-[#b91d2b]"
          style={{
            background: 'radial-gradient(circle at 32% 28%, #ff6368 0%, #eb343d 62%, #b91c26 100%)',
          }}
        >
          <div className="flex h-[74%] w-[74%] items-center justify-center rounded-full bg-[#f56b86] shadow-inner">
            <div className="flex h-[68%] w-[68%] items-center justify-center rounded-full border border-white/40 bg-[#ef3e4b] shadow">
              <Radio
                className={`h-4 w-4 text-white ${isPlaying ? 'animate-pulse' : ''}`}
                strokeWidth={2.5}
              />
            </div>
          </div>
        </div>
      )}

      {opt.id === 'library' && (
        /* Warm Natural Carved Woodgrain Puck with Sky-Blue Inlay */
        <div
          className="relative flex h-full w-full items-center justify-center rounded-full border border-[#9f7d58]"
          style={{
            background:
              'repeating-linear-gradient(12deg, #e3c8a6 0px, #d9b892 4px, #cea97e 7px, #e3c8a6 10px)',
          }}
        >
          <div className="flex h-[76%] w-[76%] items-center justify-center rounded-full border-[2.5px] border-[#5f9ad1] bg-[#e2c4a1]/90 shadow-inner">
            <BookOpen className={`${iconCls} text-[#7a5230]`} strokeWidth={2} />
          </div>
        </div>
      )}

      {opt.id === 'community' && (
        /* Deep Cobalt Felt Outer Ring + Woodgrain Center with Makers Icon */
        <div
          className="relative flex h-full w-full items-center justify-center rounded-full border border-[#143d70]"
          style={{
            background: 'radial-gradient(circle at 30% 25%, #2d73c4 0%, #1d559b 68%, #123a6e 100%)',
          }}
        >
          <div className="flex h-[64%] w-[64%] items-center justify-center rounded-full border border-[#a5845f] bg-[#dfc29e] shadow-[inset_0_2px_5px_rgba(0,0,0,0.3)]">
            <Users className="h-5 w-5 text-[#1d559b]" strokeWidth={2.4} />
          </div>
        </div>
      )}

      {opt.id === 'explore' && (
        /* Quad-Split Checkered / Orange / Lime Compass Toy Puck */
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border border-[#222222]">
          <div
            className="absolute inset-0"
            style={{
              background:
                'conic-gradient(from 0deg, #F47732 0deg 90deg, #9EE044 90deg 180deg, #F47732 180deg 270deg, #171717 270deg 360deg)',
            }}
          />
          {/* Tiny checkered corner in top-left quadrant */}
          <div
            className="absolute left-0 top-0 h-1/2 w-1/2 opacity-95"
            style={{
              backgroundImage:
                'linear-gradient(45deg, #ffffff 25%, transparent 25%), linear-gradient(-45deg, #ffffff 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ffffff 75%), linear-gradient(-45deg, transparent 75%, #ffffff 75%)',
              backgroundSize: '10px 10px',
              backgroundPosition: '0 0, 0 5px, 5px -5px, -5px 0',
              backgroundColor: '#171717',
            }}
          />
          <div className="relative z-10 flex h-[56%] w-[56%] items-center justify-center rounded-full border border-[#443d32] bg-[#f7f0dc] shadow-md">
            <Compass className="h-4 w-4 text-[#1f2922]" strokeWidth={2.4} />
          </div>
        </div>
      )}

      {opt.id === 'profile' && (
        /* Soft Lilac Bezel + Tufted Pink Velvet User Cushion */
        <div
          className="relative flex h-full w-full items-center justify-center rounded-full border border-[#9e74ba]"
          style={{
            background: 'radial-gradient(circle at 30% 30%, #dec0f2 0%, #bd93da 70%)',
          }}
        >
          <div
            className="flex h-[78%] w-[78%] items-center justify-center rounded-full border border-[#c95986] shadow-inner"
            style={{
              background: 'radial-gradient(circle at 35% 28%, #ff9fc2 0%, #f175a3 65%, #d15382 100%)',
            }}
          >
            <User className={`${iconCls} fill-[#b587d6]/70 text-[#6e3a8c]`} strokeWidth={2.1} />
          </div>
        </div>
      )}

      {opt.id === 'theme' && (
        /* Beveled Wood Ring + Warm Cream & Butter Crescent Dial */
        <div
          className="relative flex h-full w-full items-center justify-center rounded-full border border-[#b49573]"
          style={{
            background: 'linear-gradient(145deg, #e6ccb0 0%, #c8a784 100%)',
          }}
        >
          <div className="flex h-[78%] w-[78%] items-center justify-center rounded-full border border-[#e7d4a5] bg-[#faf4e4] shadow-inner">
            <Moon
              className={`${iconCls} fill-[#f6d96a] text-[#d6b33c]`}
              strokeWidth={2}
            />
          </div>
        </div>
      )}

      {opt.id === 'navbar' && (
        /* Sage-Mint Pastel Architectural Plinth Puck */
        <div
          className="relative flex h-full w-full items-center justify-center rounded-full border border-[#8ba992]"
          style={{
            background: 'linear-gradient(145deg, #d7e8d9 0%, #a5c4aa 100%)',
          }}
        >
          <div className="flex h-[70%] w-[70%] items-center justify-center rounded-full border border-[#729179]/40 bg-[#f5f8f5] shadow-inner">
            {opt.icon === EyeOff ? (
              <EyeOff className="h-4 w-4 text-[#2e4434]" strokeWidth={2.3} />
            ) : (
              <Eye className="h-4 w-4 text-[#2e4434]" strokeWidth={2.3} />
            )}
          </div>
        </div>
      )}

      {currentRoute && (
        <span className="absolute right-1.5 top-1.5 z-20 h-2.5 w-2.5 rounded-full border border-black/60 bg-white shadow" />
      )}
    </div>
  );
}

/**
 * Radial press-and-hold gesture launcher with TWO switchable circular design themes:
 * 1. `sculpt`: 3D Tactile Toy Sculpture Cushions + Chrome/Brass Orbital Wire Loops
 * 2. `medallion`: Wave-Split Album & Artwork Medallions
 */
export default function RadialNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const { user } = useAuth();
  const { zenMode, currentTrack, isPlaying, currentTime, duration } = useMusic();
  const {
    isLight,
    toggleTheme,
    showNavbar,
    toggleNavMode,
    radialStyle,
    toggleRadialStyle,
  } = useTheme();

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

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 45;

  const navOptions = useMemo(() => {
    const items = [
      {
        id: 'home',
        label: 'Home Canvas',
        shortTitle: 'Home',
        subtitle: isLight ? 'Zine World' : '3D Meadow',
        to: '/',
        icon: Home,
        artwork: '/backgrounds/midnight-compile.svg',
        accent: isLight ? '#304FC5' : '#67d4e4',
      },
      {
        id: 'music',
        label: currentTrack?.title ? `Music — ${currentTrack.title}` : 'Music Stage',
        shortTitle: currentTrack?.title || 'Music',
        subtitle: currentTrack?.artist || 'Studio Deck',
        to: '/music',
        icon: Play,
        isMusic: true,
        artwork: currentTrack?.coverImage || '/covers/midnight-compile.svg',
        accent: '#E93632',
      },
      {
        id: 'library',
        label: 'Reader Library',
        shortTitle: 'Library',
        subtitle: '5 Volumes',
        to: '/library',
        icon: BookOpen,
        isBooks: true,
        accent: isLight ? '#F47732' : '#e8c589',
      },
      {
        id: 'community',
        label: 'Community',
        shortTitle: 'Makers',
        subtitle: 'Showcase',
        to: '/community',
        icon: Users,
        artwork: '/covers/neon-solitude.svg',
        accent: isLight ? '#304FC5' : '#9c7cff',
      },
      {
        id: 'explore',
        label: 'Explore Gallery',
        shortTitle: 'Explore',
        subtitle: 'Creations',
        to: '/explore',
        icon: Compass,
        artwork: '/covers/horizon-zero.svg',
        accent: '#F47732',
      },
      {
        id: 'profile',
        label: user ? `@${user.username}` : 'Profile / Join',
        shortTitle: user ? `@${user.username}` : 'Profile',
        subtitle: user ? 'Creator' : 'Join Now',
        to: user ? `/profile/${encodeURIComponent(user.username)}` : '/join',
        icon: User,
        artwork: user?.avatar || '/covers/starlight-protocol.svg',
        accent: '#FF6BC9',
      },
      {
        id: 'theme',
        label: isLight ? 'Switch: Dark Cinema' : 'Switch: Gen-Z Light',
        shortTitle: isLight ? 'Dark' : 'Gen-Z',
        subtitle: 'Theme Mode',
        action: 'theme',
        icon: isLight ? Moon : Sun,
        isSplitTheme: true,
        accent: '#FFF06A',
      },
      {
        id: 'navbar',
        label: showNavbar ? 'Hide Top Bar' : 'Show Top Bar',
        shortTitle: showNavbar ? 'Hide Bar' : 'Show Bar',
        subtitle: 'Top Nav',
        action: 'navbar',
        icon: showNavbar ? EyeOff : Eye,
        isBrushedMetal: true,
        accent: isLight ? '#304FC5' : '#67d4e4',
      },
    ];
    const step = 360 / items.length;
    return items.map((item, index) => ({
      ...item,
      angleDeg: -90 + index * step,
    }));
  }, [user, isLight, showNavbar, currentTrack]);

  const radius = Math.min(
    176,
    Math.max(114, Math.floor(Math.min(viewport.width, viewport.height) * 0.3))
  );
  const compactOrbs = radius < 142;
  const orbPx = compactOrbs ? 64 : 76;
  const wireExtent = radius + 68;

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
      const pad = radius + orbPx / 2 + 16;
      const minX = Math.min(pad, viewport.width / 2);
      const maxX = Math.max(minX, viewport.width - pad);
      const minY = Math.min(pad, viewport.height / 2);
      const maxY = Math.max(minY, viewport.height - pad);
      return {
        x: Math.min(Math.max(x, minX), maxX),
        y: Math.min(Math.max(y, minY), maxY),
      };
    },
    [radius, orbPx, viewport]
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
      if (dist < CANCEL_INNER_PX || dist > radius + 150) return null;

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

  const isSculpt = radialStyle === 'sculpt';
  const springTransition = shouldReduceMotion
    ? { duration: 0.1 }
    : { type: 'spring', stiffness: 450, damping: 28 };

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
          className={`pointer-events-auto fixed inset-0 z-50 select-none backdrop-blur-[5px] ${
            isLight ? 'bg-offwhite/65' : 'bg-black/48'
          }`}
          style={{
            touchAction: 'none',
            WebkitUserSelect: 'none',
            WebkitTouchCallout: 'none',
          }}
        >
          {/* Floating Radial Orb Theme Switcher Chip (Bottom-Center of Overlay) */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="pointer-events-auto fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2"
          >
            <button
              type="button"
              onClick={toggleRadialStyle}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] transition ${
                isLight
                  ? 'border-2 border-ink bg-butter text-ink shadow-[4px_4px_0px_#171717] hover:bg-cream'
                  : 'border border-white/25 bg-[#12151e]/95 text-white shadow-xl hover:border-white/55'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-cherry" />
              <span>
                Nav Style: {isSculpt ? 'Toy Sculpt' : 'Wave Medallion'} (Switch)
              </span>
            </button>
          </div>

          {/* Radial Launcher Centered at Pointer */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              left: menuCenter.x,
              top: menuCenter.y,
            }}
            className="pointer-events-none fixed left-0 top-0 h-0 w-0"
          >
            {/* Chrome & Brass Orbital Wire Sculpture SVG (Only in Toy Sculpt mode) */}
            {isSculpt && (
              <svg
                width={wireExtent * 2}
                height={wireExtent * 2}
                viewBox={`${-wireExtent} ${-wireExtent} ${wireExtent * 2} ${wireExtent * 2}`}
                className="pointer-events-none absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="sculpt-brass" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#d9be7a" />
                    <stop offset="50%" stopColor="#8d7236" />
                    <stop offset="100%" stopColor="#e8d094" />
                  </linearGradient>
                  <linearGradient id="sculpt-chrome" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="45%" stopColor="#8b929d" />
                    <stop offset="100%" stopColor="#f3f4f6" />
                  </linearGradient>
                </defs>

                {/* Brass spoke rods connecting center to orbs */}
                {nodePositions.map((node) => (
                  <line
                    key={`spoke-${node.id}`}
                    x1={0}
                    y1={0}
                    x2={node.x}
                    y2={node.y}
                    stroke="url(#sculpt-brass)"
                    strokeWidth="2.5"
                    opacity="0.72"
                  />
                ))}

                {/* Outer Brass Circular Rail */}
                <circle
                  cx={0}
                  cy={0}
                  r={radius}
                  fill="none"
                  stroke="url(#sculpt-brass)"
                  strokeWidth="2.8"
                  opacity="0.78"
                />

                {/* Weaving Chrome Wire Ellipses */}
                <ellipse
                  cx={0}
                  cy={0}
                  rx={radius * 0.66}
                  ry={radius * 0.34}
                  transform="rotate(-24)"
                  fill="none"
                  stroke="url(#sculpt-chrome)"
                  strokeWidth="4.2"
                  opacity="0.92"
                />
                <ellipse
                  cx={0}
                  cy={0}
                  rx={radius * 0.72}
                  ry={radius * 0.32}
                  transform="rotate(36)"
                  fill="none"
                  stroke="url(#sculpt-chrome)"
                  strokeWidth="3"
                  opacity="0.72"
                />
              </svg>
            )}

            {/* Center × Dismiss Control */}
            <motion.button
              type="button"
              onClick={closeMenu}
              aria-label="Close navigation menu"
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
              transition={springTransition}
              style={
                isSculpt
                  ? {
                      background:
                        'radial-gradient(circle at 32% 28%, #fff69e 0%, #f5cd41 58%, #ca9714 100%)',
                      boxShadow:
                        '0 14px 30px rgba(0,0,0,0.42), inset 0 -4px 8px rgba(0,0,0,0.22), inset 0 3px 6px rgba(255,255,255,0.55)',
                    }
                  : undefined
              }
              className={`pointer-events-auto relative flex items-center justify-center rounded-full transition focus:outline-none focus:ring-2 ${
                isSculpt
                  ? '-left-8 -top-8 h-16 w-16 border-2 border-[#b5870d] text-[#1d2c22] hover:scale-105'
                  : `-left-[22px] -top-[22px] h-11 w-11 ${
                      isLight
                        ? 'border-2 border-ink bg-butter text-ink shadow-[4px_4px_0px_#171717] hover:bg-cherry hover:text-offwhite focus:ring-cobalt'
                        : 'border border-white/25 bg-[#1e1f24] text-white shadow-[0_12px_28px_rgba(0,0,0,0.68)] hover:border-white/55 focus:ring-white/60'
                    }`
              }`}
            >
              {isSculpt && (
                <span className="pointer-events-none absolute inset-1.5 rounded-full border border-dashed border-[#a57908]/45" />
              )}
              <X className={isSculpt ? 'h-6 w-6' : 'h-4 w-4'} strokeWidth={isSculpt ? 3 : 2.2} />
            </motion.button>

            {/* 8 Circular Buttons (Sculpt vs Wave Medallion) */}
            <div role="menu" aria-label="FreeWill radial navigation">
              {nodePositions.map((opt, idx) => {
                const active = activeIndex === idx;
                const currentRoute = isRouteActive(opt);
                const tooltipOnLeft = opt.x < -14;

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
                      aria-label={opt.label}
                      style={{
                        width: orbPx,
                        height: orbPx,
                        left: -orbPx / 2,
                        top: -orbPx / 2,
                      }}
                      className="pointer-events-auto relative block rounded-full focus:outline-none"
                    >
                      {isSculpt ? (
                        <ToySculptOrb
                          opt={opt}
                          active={active}
                          currentRoute={currentRoute}
                          compact={compactOrbs}
                          isPlaying={isPlaying}
                        />
                      ) : (
                        <MedallionOrb
                          opt={opt}
                          active={active}
                          currentRoute={currentRoute}
                          isLight={isLight}
                          isPlaying={isPlaying}
                          progress={progress}
                          compact={compactOrbs}
                        />
                      )}
                    </button>

                    {active && (
                      <motion.div
                        initial={{ opacity: 0, x: tooltipOnLeft ? 6 : -6, scale: 0.94 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        transition={{ duration: 0.12 }}
                        style={{
                          [tooltipOnLeft ? 'right' : 'left']: orbPx / 2 + 12,
                        }}
                        className={`pointer-events-none absolute top-[-16px] z-30 whitespace-nowrap rounded-xl px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider ${
                          isLight
                            ? 'border-2 border-ink bg-butter text-ink shadow-[4px_4px_0px_#171717]'
                            : 'border border-white/25 bg-[#12151e] text-white shadow-[0_12px_28px_rgba(0,0,0,0.72)]'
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
