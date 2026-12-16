import { Component, Suspense, lazy } from 'react';

const MeadowBlush = lazy(() => import('./MeadowBlush'));
const FloatingMeadow = lazy(() => import('./FloatingMeadow'));
const GlyphMeadow = lazy(() => import('./GlyphMeadow'));
const ButterflyDrift = lazy(() => import('./ButterflyDrift'));
const LanternLotus = lazy(() => import('./LanternLotus'));

class WebGLBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

/**
 * CustomBackgroundLayer
 * -----------------------------------------------------------------------------
 * Renders the user-provided interactive 3D/WebGL2 meadow scenes (`MeadowBlush`,
 * `FloatingMeadow`, and `GlyphMeadow`) synced to the active track and playback state.
 */
export default function CustomBackgroundLayer({
  activeTrack,
  isPlaying,
  backgroundMode = 'auto',
}) {
  const resolvedScene =
    backgroundMode === 'auto' ? activeTrack?.scene || 'meadow-blush' : backgroundMode;

  if (resolvedScene === 'artwork') {
    const accent = activeTrack?.accentColor || '#67d4e4';
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-1000"
        style={{ opacity: isPlaying ? 0.65 : 0.35 }}
      >
        <div
          className="absolute -top-32 left-1/2 h-[38rem] w-[62rem] -translate-x-1/2 rounded-full blur-[130px] transition-colors duration-1000"
          style={{ background: `radial-gradient(circle, ${accent}33 0%, transparent 68%)` }}
        />
      </div>
    );
  }

  const sceneCfg = activeTrack?.sceneConfig || {};

  return (
    <WebGLBoundary key={resolvedScene}>
      <Suspense fallback={null}>
        <div className="absolute inset-0 h-full w-full">
          {resolvedScene === 'meadow-blush' ? (
            <MeadowBlush
              sky={sceneCfg.sky}
              day={sceneCfg.day}
              flowers={sceneCfg.flowers ?? 4.2}
              grass={5.2}
              horizon={50}
              depthBlur={4.5}
              haze={sceneCfg.haze ?? 5}
              hover={10}
              wind={isPlaying ? 9 : 4.2}
              speed={isPlaying ? 8.5 : 3.5}
              cloudSpeed={isPlaying ? 3.2 : 1.4}
              style={{ width: '100%', height: '100%' }}
            />
          ) : resolvedScene === 'glyph-meadow' ? (
            <GlyphMeadow
              background="#05070A"
              colors={
                sceneCfg.colors || {
                  grass: '#4FC28A',
                  tips: activeTrack?.accentColor || '#F2D27A',
                  flowers: '#F07BB4',
                  fireflies: '#D9FF6E',
                  sky: '#8FB4FF',
                }
              }
              glyphSize={6}
              scale={62}
              look={{ glow: isPlaying ? 9.5 : 6.5, shimmer: 4.5, stars: 6 }}
              wind={isPlaying ? 6.5 : 2.8}
              interaction={{ brush: true, reach: 5.5, tap: true }}
              style={{ width: '100%', height: '100%', aspectRatio: 'auto' }}
            />
          ) : resolvedScene === 'lantern-lotus' ? (
            <LanternLotus
              background={sceneCfg.background || '#050507'}
              colors={sceneCfg.colors || { petal: '#FF9AAA', light: '#FFD08A', sheen: '#8C9CFF' }}
              flowerSize={sceneCfg.flowerSize ?? 165}
              glow={isPlaying ? 6.5 : 4.8}
              speed={isPlaying ? 6.5 : 3.5}
              spin={isPlaying ? 1.4 : 0.7}
              float={isPlaying ? 5 : 3}
              style={{ width: '100%', height: '100%' }}
            />
          ) : resolvedScene === 'butterfly-drift' ? (
            <ButterflyDrift
              background={sceneCfg.background || '#0A0D12'}
              baseColor={sceneCfg.baseColor || '#00FFE8'}
              accentColor={sceneCfg.accentColor || '#0046FF'}
              density={sceneCfg.density ?? 120}
              size={sceneCfg.size ?? 52}
              speed={isPlaying ? 100 : 52}
              flap={isPlaying ? 10 : 6}
              wander={22}
              depth={100}
              blur={0}
              hover={140}
              reach={22}
              vignette={85}
              style={{ width: '100%', height: '100%' }}
            />
          ) : (
            <FloatingMeadow
              palette={sceneCfg.palette || { sky: 'dusk', grass: 'emerald', flowers: 'blush' }}
              meadow={sceneCfg.meadow || { grass: 7, flowers: 6, trees: 6, butterflies: 5 }}
              look={sceneCfg.look || { glow: 5, rays: 5, grain: 2.5, vignette: 2.5 }}
              wind={isPlaying ? 6.8 : 3.2}
              grow
              pointer={{ brush: 5, spring: 5, swarm: true }}
              style={{ width: '100%', height: '100%', aspectRatio: 'auto' }}
            />
          )}
        </div>
      </Suspense>
    </WebGLBoundary>
  );
}
