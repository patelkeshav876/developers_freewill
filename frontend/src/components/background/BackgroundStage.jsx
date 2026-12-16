import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import CustomBackgroundLayer from '../../backgrounds/CustomBackgroundLayer';
import EditorialCollageBackdrop from '../../backgrounds/EditorialCollageBackdrop';
import { useTheme } from '../../context/ThemeContext';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * Full-screen interactive background stage supporting:
 * 1. Dual visual identity: Dark Cinematic 3D meadows/artwork & Light Gen-Z Editorial collage
 * 2. Smooth 60fps oversized pointer panning (`translate3d`) clamped strictly inside boundaries
 * 3. Touch drag exploration without blocking normal page scroll, plus reduced-motion support
 */
export default function BackgroundStage({
  activeTrack,
  isPlaying,
  backgroundMode = 'auto',
  enableParallax = true,
  dimStrength = 'default',
  fixed = true,
  panScale = 1.28,
  panIntensity = 0.88,
}) {
  const { isLight } = useTheme();
  const panLayerRef = useRef(null);
  const rafRef = useRef(null);
  const stateRef = useRef({
    curX: 0,
    curY: 0,
    targetX: 0,
    targetY: 0,
    touchStartX: 0,
    touchStartY: 0,
    touchBaseX: 0,
    touchBaseY: 0,
    touching: false,
  });

  const resolvedScene =
    backgroundMode === 'auto'
      ? isLight
        ? 'editorial'
        : activeTrack?.scene || 'meadow-blush'
      : isLight && backgroundMode === 'artwork'
        ? 'editorial'
        : backgroundMode;

  const isEditorial = resolvedScene === 'editorial';
  const isArtworkMode = resolvedScene === 'artwork';
  const shouldPanOversized = enableParallax && (isEditorial || isArtworkMode);

  useEffect(() => {
    const layer = panLayerRef.current;
    if (!layer) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (!shouldPanOversized || prefersReduced) {
      stateRef.current.curX = 0;
      stateRef.current.curY = 0;
      stateRef.current.targetX = 0;
      stateRef.current.targetY = 0;
      layer.style.transform = 'translate3d(0px, 0px, 0px)';
      return undefined;
    }

    const overhangRatio = Math.max(0, (panScale - 1) / 2) * 0.92;

    const getMaxBounds = () => ({
      maxX: window.innerWidth * overhangRatio,
      maxY: window.innerHeight * overhangRatio,
    });

    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') {
        if (!stateRef.current.touching) return;
        const { maxX, maxY } = getMaxBounds();
        const dx = (e.clientX - stateRef.current.touchStartX) * 0.55;
        const dy = (e.clientY - stateRef.current.touchStartY) * 0.55;
        stateRef.current.targetX = clamp(stateRef.current.touchBaseX + dx, -maxX, maxX);
        stateRef.current.targetY = clamp(stateRef.current.touchBaseY + dy, -maxY, maxY);
        return;
      }

      const { maxX, maxY } = getMaxBounds();
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;

      // Move background toward pointer edge, clamped within oversized canvas overhang
      stateRef.current.targetX = clamp(nx * maxX * panIntensity, -maxX, maxX);
      stateRef.current.targetY = clamp(ny * maxY * panIntensity, -maxY, maxY);
    };

    const onPointerDown = (e) => {
      if (e.pointerType !== 'touch') return;
      stateRef.current.touching = true;
      stateRef.current.touchStartX = e.clientX;
      stateRef.current.touchStartY = e.clientY;
      stateRef.current.touchBaseX = stateRef.current.targetX;
      stateRef.current.touchBaseY = stateRef.current.targetY;
    };

    const onTouchEnd = () => {
      if (!stateRef.current.touching) return;
      stateRef.current.touching = false;
      stateRef.current.targetX = 0;
      stateRef.current.targetY = 0;
    };

    const onPointerLeave = () => {
      stateRef.current.targetX = 0;
      stateRef.current.targetY = 0;
    };

    let active = true;
    const tick = () => {
      if (!active) return;
      const st = stateRef.current;
      const ease = 0.085;
      st.curX += (st.targetX - st.curX) * ease;
      st.curY += (st.targetY - st.curY) * ease;

      if (Math.abs(st.targetX - st.curX) < 0.05) st.curX = st.targetX;
      if (Math.abs(st.targetY - st.curY) < 0.05) st.curY = st.targetY;

      layer.style.transform = `translate3d(${st.curX.toFixed(2)}px, ${st.curY.toFixed(2)}px, 0px)`;
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onTouchEnd, { passive: true });
    window.addEventListener('pointercancel', onTouchEnd, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });

    return () => {
      active = false;
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onTouchEnd);
      window.removeEventListener('pointercancel', onTouchEnd);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, [shouldPanOversized, panScale, panIntensity]);

  const bgSrc = activeTrack?.backgroundImage || '/backgrounds/midnight-compile.svg';
  const overhangPct = ((panScale - 1) / 2) * 100;
  const oversizedStyle = shouldPanOversized
    ? {
        width: `${panScale * 100}%`,
        height: `${panScale * 100}%`,
        left: `${-overhangPct}%`,
        top: `${-overhangPct}%`,
      }
    : undefined;

  const overlayClass = isLight
    ? dimStrength === 'heavy'
      ? 'from-offwhite/85 via-offwhite/70 to-offwhite/90'
      : dimStrength === 'immersive'
        ? 'from-transparent via-transparent to-transparent'
        : 'from-offwhite/10 via-transparent to-offwhite/25'
    : dimStrength === 'heavy'
      ? 'from-obsidian/88 via-obsidian/78 to-obsidian/94'
      : dimStrength === 'immersive'
        ? 'from-obsidian/5 via-transparent to-obsidian/15'
        : isArtworkMode
          ? 'from-obsidian/75 via-obsidian/45 to-obsidian/90'
          : resolvedScene === 'glyph-meadow' ||
              resolvedScene === 'butterfly-drift' ||
              resolvedScene === 'lantern-lotus'
            ? 'from-obsidian/15 via-transparent to-obsidian/35'
            : 'from-obsidian/55 via-obsidian/20 to-obsidian/72';

  return (
    <div
      aria-hidden="true"
      className={`${fixed ? 'fixed' : 'absolute'} inset-0 z-0 overflow-hidden transition-colors duration-500 ${
        isLight ? 'bg-offwhite' : 'bg-obsidian'
      }`}
    >
      {/* Oversized GPU-translated Panning Stage */}
      <div
        ref={panLayerRef}
        className={`pointer-events-none absolute ${shouldPanOversized ? '' : 'inset-0'} will-change-transform`}
        style={oversizedStyle}
      >
        {isEditorial ? (
          <EditorialCollageBackdrop activeTrack={activeTrack} isPlaying={isPlaying} />
        ) : (
          <AnimatePresence mode="sync">
            <motion.div
              key={bgSrc}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{
                opacity: 1,
                scale: isPlaying ? 1.03 : 1,
              }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: 1.0, ease: [0.22, 1, 0.36, 1] },
                scale: { duration: 1.4, ease: 'easeOut' },
              }}
              className="pointer-events-none absolute inset-0 bg-cover bg-center will-change-transform"
              style={{ backgroundImage: `url(${bgSrc})` }}
            />
          </AnimatePresence>
        )}
      </div>

      {/* Interactive Three.js 3D Meadow Background (when active) */}
      {!isEditorial && (
        <CustomBackgroundLayer
          activeTrack={activeTrack}
          isPlaying={isPlaying}
          backgroundMode={backgroundMode}
        />
      )}

      {/* Non-blocking readability gradient & texture */}
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-b transition-all duration-700 ${overlayClass}`}
      />
      {!isLight && (
        <>
          <div
            className={`pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_38%,rgba(5,5,7,0.58)_100%)] transition-opacity duration-700 ${
              dimStrength === 'immersive' ? 'opacity-0' : 'opacity-100'
            }`}
          />
          <div
            className={`film-grain pointer-events-none absolute inset-0 transition-opacity duration-700 ${
              dimStrength === 'immersive' ? 'opacity-10' : 'opacity-30'
            }`}
          />
        </>
      )}
    </div>
  );
}
