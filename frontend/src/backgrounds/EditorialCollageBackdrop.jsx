import { motion } from 'framer-motion';

/**
 * Oversized (128% viewport) Gen-Z Editorial Poster & Zine Collage Canvas
 * rendered inside BackgroundStage's GPU-accelerated translate3d panning layer.
 * Panning left/right/up/down reveals asymmetrical artwork, stickers, cutouts,
 * and typography living near every edge of the oversized canvas.
 */
export default function EditorialCollageBackdrop({ activeTrack, isPlaying }) {
  const coverSrc = activeTrack?.coverImage || '/covers/midnight-compile.svg';
  const bgSrc = activeTrack?.backgroundImage || '/backgrounds/midnight-compile.svg';
  const trackTitle = activeTrack?.title || 'Midnight Compile';

  return (
    <div className="relative h-full w-full overflow-hidden bg-offwhite halftone-paper select-none">
      {/* Subtle blended track artwork wash across the paper canvas */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-[0.12] mix-blend-multiply saturate-150 transition-all duration-1000"
        style={{ backgroundImage: `url(${bgSrc})` }}
      />

      {/* Oversized Electric Cobalt & Butter Yellow Poster Shapes positioned near edges */}
      <div
        className="absolute -left-[4%] -top-[6%] h-[46%] w-[42%] -rotate-6 rounded-[3.5rem] border-[3px] border-ink bg-cobalt shadow-[10px_10px_0px_#171717]"
        style={{ opacity: 0.94 }}
      />

      <div className="absolute -right-[3%] top-[4%] h-[38%] w-[34%] rotate-3 rounded-[4rem] border-[3px] border-ink bg-butter shadow-[10px_10px_0px_#171717]" />

      {/* Warm Cream + Cherry Red Bottom-Left / Bottom-Right Graphic Anchors */}
      <div className="absolute -bottom-[6%] left-[4%] h-[36%] w-[44%] rotate-2 rounded-t-[4rem] border-[3px] border-ink bg-cream shadow-[8px_8px_0px_#171717]" />

      <div className="absolute -bottom-[4%] -right-[2%] h-[42%] w-[36%] -rotate-3 rounded-tl-[5rem] border-[3px] border-ink bg-tangerine shadow-[10px_10px_0px_#171717]" />

      {/* Crisp Registration Grid Rules */}
      <div className="pointer-events-none absolute inset-[8%] border border-ink/15" />
      <div className="pointer-events-none absolute left-1/2 top-[6%] bottom-[6%] w-px bg-ink/10" />
      <div className="pointer-events-none absolute top-1/2 left-[6%] right-[6%] h-px bg-ink/10" />

      {/* Upper-Left Discovery Zone (revealed further when panning left/up) */}
      <div className="absolute left-[6%] top-[9%] flex flex-col gap-3">
        <span className="inline-flex w-fit -rotate-3 items-center gap-2 rounded-full border-2 border-ink bg-butter px-4 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-ink shadow-[4px_4px_0px_#171717]">
          ★ ISSUE 01 // ZINE EDITION
        </span>
        <span className="font-poster text-[5.5rem] leading-[0.82] tracking-tight text-offwhite/90 drop-shadow-[4px_4px_0px_#171717] sm:text-[7.5rem]">
          FREE
          <br />
          WILL.
        </span>
      </div>

      {/* Upper-Right Cutout Vinyl & Track Polaroid (revealed further when panning right/up) */}
      <motion.div
        animate={isPlaying ? { rotate: [3, 4.5, 3] } : { rotate: 3 }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute right-[7%] top-[10%] hidden w-52 rounded-2xl border-[3px] border-ink bg-offwhite p-3 shadow-[8px_8px_0px_#171717] sm:block md:w-60"
      >
        <div className="flex items-center justify-between pb-2 font-mono text-[9px] font-bold uppercase tracking-wider text-ink">
          <span>NOW SPINNING</span>
          <span className="rounded bg-cherry px-1.5 py-0.5 text-offwhite">REC</span>
        </div>
        <div className="relative overflow-hidden rounded-xl border-2 border-ink bg-ink">
          <img
            src={coverSrc}
            alt={trackTitle}
            className="aspect-square w-full object-cover"
          />
          <div className="absolute bottom-2 left-2 rounded-full border-2 border-ink bg-butter px-2.5 py-0.5 font-mono text-[10px] font-bold text-ink">
            {trackTitle}
          </div>
        </div>
      </motion.div>

      {/* Lower-Left Playful Sticker & Doodle Zone */}
      <div className="absolute bottom-[10%] left-[8%] flex items-center gap-4">
        <div className="-rotate-6 rounded-2xl border-2 border-ink bg-cherry px-4 py-2 font-zine text-sm font-extrabold uppercase tracking-wider text-offwhite shadow-[4px_4px_0px_#171717]">
          NO RULES ★ JUST CODE
        </div>
        <div className="hidden rotate-6 rounded-full border-2 border-ink bg-poppink px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase text-ink shadow-[3px_3px_0px_#171717] md:block">
          PAN TO EXPLORE ↗
        </div>
      </div>

      {/* Lower-Right Oversized Serif & Halftone Sticker Cluster */}
      <div className="absolute bottom-[9%] right-[7%] flex flex-col items-end text-right">
        <span className="rotate-2 rounded-lg border-2 border-ink bg-offwhite px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink shadow-[4px_4px_0px_#171717]">
          VOLUME // 2026
        </span>
        <p className="mt-2 font-editorial text-4xl font-bold italic leading-none text-ink sm:text-6xl">
          make some noise.
        </p>
      </div>

      {/* Hand-drawn Vector Doodles: 4-point stars, scribble loop & heart */}
      <svg
        viewBox="0 0 1200 800"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-90"
        preserveAspectRatio="none"
      >
        {/* 4-point star mid-left */}
        <path
          d="M190 420 Q204 420 206 404 Q208 420 222 420 Q208 420 206 436 Q204 420 190 420 Z"
          fill="#FFF06A"
          stroke="#171717"
          strokeWidth="2.5"
        />
        {/* 4-point star mid-right */}
        <path
          d="M995 450 Q1014 450 1018 430 Q1022 450 1040 450 Q1022 450 1018 470 Q1014 450 995 450 Z"
          fill="#FF6BC9"
          stroke="#171717"
          strokeWidth="2.5"
        />
        {/* Hand-drawn squiggle bottom center */}
        <path
          d="M 460 660 C 500 635, 535 680, 575 655 C 615 630, 650 675, 695 650"
          fill="none"
          stroke="#171717"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Dotted comic loop */}
        <circle
          cx="290"
          cy="240"
          r="26"
          fill="none"
          stroke="#171717"
          strokeWidth="2.5"
          strokeDasharray="6 6"
        />
      </svg>
    </div>
  );
}
