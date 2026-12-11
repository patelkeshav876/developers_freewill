import { useEffect, useRef } from 'react';

/**
 * Real-time animated audio spectrum / harmonic wave visualization.
 * Connects to Web Audio API AnalyserNode when available and smoothly
 * interpolates organic motion when idle or paused.
 */
export default function AudioVisualizer({
  analyserRef,
  isPlaying,
  accentColor = '#67d4e4',
  bars = 44,
  height = 56,
  compact = false,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId = null;
    let phase = 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
    };

    resize();
    window.addEventListener('resize', resize);

    const smoothed = new Float32Array(bars).fill(0.12);
    const freqBuffer = new Uint8Array(64);

    const render = () => {
      phase += isPlaying ? 0.055 : 0.018;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const analyser = analyserRef?.current;
      let hasLiveAudio = false;
      if (analyser && isPlaying) {
        analyser.getByteFrequencyData(freqBuffer);
        let energy = 0;
        for (let i = 0; i < freqBuffer.length; i += 1) {
          energy += freqBuffer[i];
        }
        hasLiveAudio = energy > 24;
      }

      const gap = (compact ? 2.5 : 4) * dpr;
      const totalGap = gap * (bars - 1);
      const barWidth = Math.max(2 * dpr, (w - totalGap) / bars);
      const centerY = h / 2;

      for (let i = 0; i < bars; i += 1) {
        let target = 0.08;
        if (hasLiveAudio) {
          const binIndex = Math.floor((i / bars) * (freqBuffer.length * 0.72));
          const raw = freqBuffer[binIndex] / 255;
          const harmonic = 0.12 * Math.sin(phase * 1.4 + i * 0.35) + 0.12;
          target = Math.min(1, Math.max(0.1, raw * 0.92 + harmonic * 0.35));
        } else if (isPlaying) {
          // Graceful ambient organic pulse if audio frequency data hasn't warmed up
          const bell = Math.sin((i / (bars - 1)) * Math.PI);
          const wave1 = Math.sin(phase + i * 0.32) * 0.5 + 0.5;
          const wave2 = Math.cos(phase * 0.7 - i * 0.18) * 0.5 + 0.5;
          target = (0.16 + 0.56 * wave1 * wave2) * (0.45 + 0.55 * bell);
        } else {
          const idleBell = Math.sin((i / (bars - 1)) * Math.PI);
          target = 0.08 + 0.06 * Math.sin(phase + i * 0.28) * idleBell;
        }

        smoothed[i] += (target - smoothed[i]) * 0.18;
        const barH = Math.max(3 * dpr, smoothed[i] * (h * 0.86));
        const x = i * (barWidth + gap);
        const y = centerY - barH / 2;
        const radius = barWidth / 2;

        const alpha = isPlaying ? 0.35 + smoothed[i] * 0.65 : 0.24;
        ctx.fillStyle = accentColor;
        ctx.globalAlpha = alpha;

        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barH, radius);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [analyserRef, isPlaying, accentColor, bars, height, compact]);

  return (
    <canvas
      ref={canvasRef}
      style={{ height: `${height}px` }}
      className="w-full block"
      aria-label="Audio waveform visualization"
    />
  );
}
