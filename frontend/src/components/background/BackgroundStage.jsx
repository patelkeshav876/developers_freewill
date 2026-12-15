import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import CustomBackgroundLayer from '../../backgrounds/CustomBackgroundLayer';

/**
 * Full-screen cinematic background stage supporting:
 * 1. Interactive 3D Three.js meadows (`MeadowBlush` & `FloatingMeadow`)
 * 2. Crossfading HD track artwork with pointer parallax & dark readability overlays
 */
export default function BackgroundStage({
  activeTrack,
  isPlaying,
  backgroundMode = 'auto',
  enableParallax = true,
  dimStrength = 'default',
  fixed = true,
}) {
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });

  const resolvedScene =
    backgroundMode === 'auto' ? activeTrack?.scene || 'meadow-blush' : backgroundMode;
  const isArtworkMode = resolvedScene === 'artwork';

  useEffect(() => {
    if (!enableParallax || !isArtworkMode) return;

    const handleMove = (event) => {
      const nx = (event.clientX / window.innerWidth - 0.5) * 18;
      const ny = (event.clientY / window.innerHeight - 0.5) * 14;
      setPointerOffset({ x: -nx, y: -ny });
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [enableParallax, isArtworkMode]);

  const bgSrc = activeTrack?.backgroundImage || '/backgrounds/midnight-compile.svg';

  const overlayClass =
    dimStrength === 'heavy'
      ? 'from-obsidian/88 via-obsidian/78 to-obsidian/94'
      : dimStrength === 'immersive'
        ? 'from-obsidian/5 via-transparent to-obsidian/15'
        : isArtworkMode
          ? 'from-obsidian/75 via-obsidian/45 to-obsidian/90'
          : resolvedScene === 'glyph-meadow' || resolvedScene === 'butterfly-drift'
            ? 'from-obsidian/20 via-transparent to-obsidian/40'
            : 'from-obsidian/55 via-obsidian/20 to-obsidian/72';

  return (
    <div
      aria-hidden="true"
      className={`${fixed ? 'fixed' : 'absolute'} inset-0 z-0 overflow-hidden bg-obsidian`}
    >
      {/* Underlying HD track artwork (instant fallback + Studio Artwork mode) */}
      <AnimatePresence mode="sync">
        <motion.div
          key={bgSrc}
          initial={{ opacity: 0, scale: 1.07 }}
          animate={{
            opacity: 1,
            scale: isPlaying ? 1.045 : 1.025,
            x: isArtworkMode ? pointerOffset.x : 0,
            y: isArtworkMode ? pointerOffset.y : 0,
          }}
          exit={{ opacity: 0 }}
          transition={{
            opacity: { duration: 1.1, ease: [0.22, 1, 0.36, 1] },
            scale: { duration: 1.6, ease: 'easeOut' },
            x: { type: 'spring', stiffness: 45, damping: 24 },
            y: { type: 'spring', stiffness: 45, damping: 24 },
          }}
          className="pointer-events-none absolute -inset-6 bg-cover bg-center will-change-transform"
          style={{ backgroundImage: `url(${bgSrc})` }}
        />
      </AnimatePresence>

      {/* Interactive Three.js 3D Meadow Background */}
      <CustomBackgroundLayer
        activeTrack={activeTrack}
        isPlaying={isPlaying}
        backgroundMode={backgroundMode}
      />

      {/* Non-blocking readability gradient & atmospheric film grain */}
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-b transition-all duration-700 ${overlayClass}`}
      />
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
    </div>
  );
}
