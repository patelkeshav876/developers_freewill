import { motion } from 'framer-motion';
import { Check, Disc3, Pause, Play } from 'lucide-react';
import { useMusic } from '../../context/MusicContext';

export const PICTURE_DISCS_12 = [
  {
    id: 'daisy-meadow',
    title: 'Daisy Meadow',
    subtitle: 'Wildflowers & Butterfly',
    labelColor: '#dfd2b5',
  },
  {
    id: 'tangerine-roses',
    title: 'Tangerine Roses',
    subtitle: 'Amber & Cream Blooms',
    labelColor: '#163d29',
  },
  {
    id: 'starlight-jasmine',
    title: 'Starlight Jasmine',
    subtitle: 'Night Blossoms & Stars',
    labelColor: '#214763',
  },
  {
    id: 'woodland-ferns',
    title: 'Woodland Ferns',
    subtitle: 'Moss & Forest Canopy',
    labelColor: '#566a38',
  },
  {
    id: 'emerald-ivy',
    title: 'Emerald Ivy',
    subtitle: 'Trailing Evergreen',
    labelColor: '#1f3a27',
  },
  {
    id: 'sakura-blossom',
    title: 'Sakura Branch',
    subtitle: 'Cherry Blossom Drift',
    labelColor: '#cb8789',
  },
  {
    id: 'songbird-blossom',
    title: 'Apple Blossom Finch',
    subtitle: 'Songbird Perch',
    labelColor: '#5c6b41',
  },
  {
    id: 'swallow-clouds',
    title: 'Twin Swallows',
    subtitle: 'Golden Dusk Clouds',
    labelColor: '#203a61',
  },
  {
    id: 'lotus-dragonflies',
    title: 'Lotus & Dragonflies',
    subtitle: 'Twilight Pond Glaze',
    labelColor: '#175055',
  },
  {
    id: 'koi-pond',
    title: 'Twin Koi Sanctuary',
    subtitle: 'Kohaku & Lily Pads',
    labelColor: '#165156',
  },
  {
    id: 'luna-moth-moon',
    title: 'Luna Moth Moon',
    subtitle: 'Lavender Night Sky',
    labelColor: '#4c375d',
  },
  {
    id: 'autumn-fungi',
    title: 'Autumn Toadstools',
    subtitle: 'Oak Leaves & Berries',
    labelColor: '#8c3e16',
  },
];

export function PictureDiscArtSvg({ discId, className = 'h-full w-full' }) {
  switch (discId) {
    case 'daisy-meadow':
      return (
        <svg viewBox="0 0 200 200" className={className} fill="none" aria-hidden="true">
          {/* Yellow butterfly top-left */}
          <g transform="translate(52 44) rotate(-25)">
            <ellipse cx="-5" cy="-3" rx="6" ry="4" fill="#f7d66b" />
            <ellipse cx="5" cy="-3" rx="6" ry="4" fill="#f7d66b" />
            <rect x="-1" y="-5" width="2" height="9" rx="1" fill="#3a2f1d" />
          </g>
          {/* Meadow grasses & stems */}
          <path d="M22 128 C38 148 56 172 95 182 C136 174 162 152 178 122" stroke="#53723d" strokeWidth="2" />
          {/* Purple lavender stalks */}
          {[[32, 108], [44, 96], [156, 100], [166, 114]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <line x1="0" y1="0" x2="0" y2="34" stroke="#567a41" strokeWidth="1.5" />
              {[0, 5, 10, 15].map((dy) => (
                <circle key={dy} cx={dy % 2 ? -2.5 : 2.5} cy={dy} r="2.8" fill="#a884d9" />
              ))}
            </g>
          ))}
          {/* White daisies along lower meadow */}
          {[[66, 152, 0.95], [100, 166, 1.05], [134, 150, 0.9], [46, 134, 0.72]].map(([x, y, s], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
              {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((a) => (
                <ellipse key={a} cx="0" cy="-9" rx="2.4" ry="7" transform={`rotate(${a})`} fill="#faf7ef" />
              ))}
              <circle r="4" fill="#e2a829" />
            </g>
          ))}
          {/* Pink & yellow buttercups */}
          {[[118, 142, '#d870a2'], [84, 140, '#f2c641'], [150, 132, '#f2c641']].map(([x, y, c], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 5} cy={Math.sin((a * Math.PI) / 180) * 5} r="3.5" fill={c} />
              ))}
              <circle r="2.5" fill="#fff3c2" />
            </g>
          ))}
        </svg>
      );

    case 'tangerine-roses':
      return (
        <svg viewBox="0 0 200 200" className={className} fill="none" aria-hidden="true">
          {/* Rose foliage ring */}
          {[[52, 52, -30], [148, 56, 35], [160, 138, 115], [40, 138, -120], [98, 174, 180]].map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx="14" ry="7" transform={`rotate(${r} ${x} ${y})`} fill="#3b6e35" />
          ))}
          {/* Lush tangerine & cream roses */}
          {[
            [44, 118, '#de5d1d', '#f5994d', 1.2],
            [74, 58, '#f0d8bd', '#fae9d7', 1.05],
            [138, 142, '#f2d9bf', '#fff2e3', 1.1],
            [80, 32, '#e06722', '#f79c52', 0.85],
            [108, 168, '#d4511a', '#f2873d', 0.82],
            [156, 86, '#d9581d', '#f49547', 0.78],
          ].map(([cx, cy, c1, c2, s], idx) => (
            <g key={idx} transform={`translate(${cx} ${cy}) scale(${s})`}>
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <ellipse key={a} cx={Math.cos((a * Math.PI) / 180) * 8} cy={Math.sin((a * Math.PI) / 180) * 8} rx="11" ry="8" transform={`rotate(${a})`} fill={c1} />
              ))}
              {[30, 90, 150, 210, 270, 330].map((a) => (
                <ellipse key={a} cx={Math.cos((a * Math.PI) / 180) * 4} cy={Math.sin((a * Math.PI) / 180) * 4} rx="7" ry="5" transform={`rotate(${a})`} fill={c2} />
              ))}
              <circle r="4.5" fill={c1} />
            </g>
          ))}
        </svg>
      );

    case 'starlight-jasmine':
      return (
        <svg viewBox="0 0 200 200" className={className} fill="none" aria-hidden="true">
          {/* Vines sweeping diagonals */}
          <path d="M126 18 C156 32 178 66 176 96" stroke="#537d44" strokeWidth="2.2" />
          <path d="M24 108 C32 146 66 174 108 176" stroke="#537d44" strokeWidth="2.2" />
          {/* 4-point Golden Stars */}
          {[[60, 38, 1], [156, 138, 0.9], [42, 74, 0.65], [148, 114, 0.55]].map(([x, y, s], i) => (
            <path
              key={i}
              d={`M${x} ${y - 10 * s} L${x + 2.5 * s} ${y - 2.5 * s} L${x + 10 * s} ${y} L${x + 2.5 * s} ${y + 2.5 * s} L${x} ${y + 10 * s} L${x - 2.5 * s} ${y + 2.5 * s} L${x - 10 * s} ${y} L${x - 2.5 * s} ${y - 2.5 * s} Z`}
              fill="#f3cf72"
            />
          ))}
          {/* White star jasmine blossoms */}
          {[[136, 46, 1], [164, 72, 0.85], [52, 134, 1], [86, 158, 0.82]].map(([cx, cy, s], i) => (
            <g key={i} transform={`translate(${cx} ${cy}) scale(${s})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx="0" cy="-9" rx="3.4" ry="8" transform={`rotate(${a})`} fill="#faf7ef" />
              ))}
              <circle r="3" fill="#e8bf5a" />
            </g>
          ))}
        </svg>
      );

    case 'woodland-ferns':
      return (
        <svg viewBox="0 0 200 200" className={className} fill="none" aria-hidden="true">
          {/* Fern main fronds arching left & right */}
          <path d="M98 164 C62 128 38 78 52 24" stroke="#6c9646" strokeWidth="2.5" strokeLinecap="round" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const y = 140 - i * 14;
            const x = 86 - i * 4.8;
            return (
              <g key={i}>
                <ellipse cx={x - 10} cy={y - 3} rx="12" ry="3.2" transform={`rotate(-25 ${x - 10} ${y - 3})`} fill="#73a14c" />
                <ellipse cx={x + 8} cy={y + 2} rx="10" ry="3" transform={`rotate(22 ${x + 8} ${y + 2})`} fill="#547a36" />
              </g>
            );
          })}
          {/* Smaller fern on right */}
          <path d="M126 164 C150 140 166 108 162 72" stroke="#5d853d" strokeWidth="2" strokeLinecap="round" />
          {/* Woodland mushrooms bottom center */}
          <g transform="translate(110 156)">
            <rect x="-2" y="0" width="4" height="10" rx="2" fill="#e8dcc4" />
            <path d="M-9 2 C-9 -6 9 -6 9 2 Z" fill="#c9935b" />
          </g>
          {/* Moss dots */}
          {[[60, 162], [78, 170], [134, 164], [148, 152]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="4.5" fill="#46692c" />
          ))}
        </svg>
      );

    case 'emerald-ivy':
      return (
        <svg viewBox="0 0 200 200" className={className} fill="none" aria-hidden="true">
          <path
            d="M100 18 C148 22 182 58 182 104 C182 152 146 184 96 182 C46 180 18 144 22 96 C26 48 64 20 100 18 Z"
            stroke="#3f6b32"
            strokeWidth="2.8"
          />
          {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const r = idx % 2 === 0 ? 74 : 58;
            const cx = 100 + Math.cos(rad) * r;
            const cy = 100 + Math.sin(rad) * r;
            return (
              <path
                key={deg}
                d="M0,-12 L6,-3 L11,3 L0,9 L-11,3 L-6,-3 Z"
                transform={`translate(${cx} ${cy}) rotate(${deg + 45})`}
                fill={idx % 2 === 0 ? '#5b8a42' : '#325a27'}
              />
            );
          })}
        </svg>
      );

    case 'sakura-blossom':
      return (
        <svg viewBox="0 0 200 200" className={className} fill="none" aria-hidden="true">
          {/* Dark cherry wood branch sweeping in from right */}
          <path d="M188 86 C158 76 132 62 110 38 C98 25 84 22 72 24" stroke="#53372f" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M148 72 C136 98 118 134 92 162" stroke="#53372f" strokeWidth="2.4" strokeLinecap="round" />
          {/* 5-petal sakura blooms */}
          {[
            [114, 42, 1.05],
            [150, 68, 0.95],
            [172, 88, 0.85],
            [140, 128, 1.0],
            [98, 160, 0.9],
            [78, 28, 0.72],
          ].map(([cx, cy, s], i) => (
            <g key={i} transform={`translate(${cx} ${cy}) scale(${s})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <path
                  key={a}
                  d="M0 0 C-5 -6 -5 -13 -1 -14 L0 -12 L1 -14 C5 -13 5 -6 0 0Z"
                  transform={`rotate(${a})`}
                  fill="#fad9e2"
                />
              ))}
              <circle r="2.8" fill="#d9587a" />
            </g>
          ))}
          {/* Falling petals */}
          {[[42, 66, 25], [34, 118, -40], [56, 154, 15]].map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx="4" ry="2.2" transform={`rotate(${r} ${x} ${y})`} fill="#f7c4d2" />
          ))}
        </svg>
      );

    case 'songbird-blossom':
      return (
        <svg viewBox="0 0 200 200" className={className} fill="none" aria-hidden="true">
          {/* Blossom Branch */}
          <path d="M18 122 C52 104 92 128 134 148 C156 158 176 146 184 134" stroke="#614331" strokeWidth="3.5" strokeLinecap="round" />
          {/* Perched Blue/Peach Songbird upper-left */}
          <g transform="translate(64 78)">
            <path d="M-24 14 L-38 22 L-16 8 Z" fill="#3a4c6b" />
            <ellipse cx="0" cy="4" rx="18" ry="12" transform="rotate(-12)" fill="#d98c5f" />
            <path d="M-12 -2 C-4 -14 14 -12 18 -2 C8 6 -6 4 -12 -2Z" fill="#46729c" />
            <circle cx="14" cy="-8" r="8.5" fill="#232933" />
            <ellipse cx="14" cy="-5" rx="5.5" ry="4" fill="#f7f4eb" />
            <circle cx="17" cy="-9" r="1.6" fill="#111" />
            <polygon points="22,-8 28,-6 22,-4" fill="#333" />
          </g>
          {/* Apple blossoms */}
          {[[138, 60, 0.95], [156, 114, 1.05], [108, 152, 0.95], [46, 126, 0.85]].map(([cx, cy, s], i) => (
            <g key={i} transform={`translate(${cx} ${cy}) scale(${s})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx="0" cy="-9" rx="5" ry="7.5" transform={`rotate(${a})`} fill="#fcf7ef" />
              ))}
              <circle r="3.5" fill="#d9a13c" />
            </g>
          ))}
        </svg>
      );

    case 'swallow-clouds':
      return (
        <svg viewBox="0 0 200 200" className={className} fill="none" aria-hidden="true">
          {/* Golden filigree swirl clouds */}
          <path d="M22 146 C48 134 72 152 94 144 C118 136 144 162 174 148" stroke="#d5af72" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M120 34 C146 28 168 46 182 62" stroke="#d5af72" strokeWidth="2" strokeLinecap="round" />
          {/* Two Swooping Swallows */}
          {[
            [62, 74, -22, 1],
            [138, 122, 18, 0.92],
          ].map(([x, y, rot, s], idx) => (
            <g key={idx} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
              {/* Swept wings */}
              <path d="M0 0 C-18 -26 -38 -36 -46 -32 C-30 -16 -14 -4 0 0Z" fill="#2c4e7c" />
              <path d="M0 2 C12 -20 32 -32 42 -26 C26 -10 10 0 0 2Z" fill="#3a6399" />
              {/* Cream belly + forked tail */}
              <ellipse cx="0" cy="4" rx="8" ry="14" fill="#f7eed9" />
              <path d="M-3 14 L-14 34 L-2 22 L10 34 L3 14 Z" fill="#1e3554" />
              <circle cx="0" cy="-10" r="5" fill="#1e3554" />
              <circle cx="1.5" cy="-7" r="2.2" fill="#d96b38" />
            </g>
          ))}
        </svg>
      );

    case 'lotus-dragonflies':
      return (
        <svg viewBox="0 0 200 200" className={className} fill="none" aria-hidden="true">
          {/* Pond water ripples */}
          <ellipse cx="100" cy="146" rx="70" ry="22" stroke="#428588" strokeWidth="1.2" opacity="0.55" />
          {/* Twin Dragonflies */}
          {[
            [68, 48, -24, 1],
            [154, 72, 20, 0.92],
          ].map(([x, y, rot, s], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
              <ellipse cx="-16" cy="-5" rx="16" ry="4.5" transform="rotate(-14 -16 -5)" fill="#8ce0dd" opacity="0.82" />
              <ellipse cx="16" cy="-5" rx="16" ry="4.5" transform="rotate(14 16 -5)" fill="#8ce0dd" opacity="0.82" />
              <ellipse cx="-14" cy="3" rx="14" ry="3.8" transform="rotate(12 -14 3)" fill="#d6b46b" opacity="0.72" />
              <ellipse cx="14" cy="3" rx="14" ry="3.8" transform="rotate(-12 14 3)" fill="#d6b46b" opacity="0.72" />
              <rect x="-1.5" y="-8" width="3" height="32" rx="1.5" fill="#4aa09d" />
            </g>
          ))}
          {/* Waterlilies + lily pads */}
          {[[60, 146, 0.95], [142, 148, 0.9]].map(([x, y, s], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
              <ellipse cx="0" cy="10" rx="26" ry="8" fill="#3b6e52" />
              <path d="M0 8 C-14 2 -18 -10 -7 -16 L0 8Z" fill="#e26e95" />
              <path d="M0 8 C14 2 18 -10 7 -16 L0 8Z" fill="#ee8cab" />
              <path d="M0 10 C-7 0 -7 -16 0 -22 C7 -16 7 0 0 10Z" fill="#fbd2df" />
            </g>
          ))}
        </svg>
      );

    case 'koi-pond':
      return (
        <svg viewBox="0 0 200 200" className={className} fill="none" aria-hidden="true">
          {/* Ripples */}
          <circle cx="100" cy="100" r="68" stroke="#367a7e" strokeWidth="1" opacity="0.5" />
          <circle cx="100" cy="100" r="82" stroke="#367a7e" strokeWidth="1" opacity="0.35" />
          {/* Two circling Koi */}
          {[
            [42, 112, -40],
            [154, 86, 138],
          ].map(([x, y, rot], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
              {/* Flowing tail */}
              <path d="M-24 0 L-40 -10 L-35 0 L-40 10 Z" fill="#f7f4ec" opacity="0.9" />
              <ellipse cx="0" cy="0" rx="24" ry="9.5" fill="#f7f4ec" />
              <ellipse cx="8" cy="-2" rx="9" ry="6" fill="#e85826" />
              <ellipse cx="-8" cy="2" rx="7" ry="5" fill="#e85826" />
              <circle cx="1" cy="-3" r="3.2" fill="#1b1c20" />
            </g>
          ))}
          {/* Lily pads & small pink lotuses */}
          {[[104, 34], [108, 166], [42, 52]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle r="13" fill="#467a58" />
              {i < 2 && <circle r="6" fill="#f398b6" />}
            </g>
          ))}
        </svg>
      );

    case 'luna-moth-moon':
      return (
        <svg viewBox="0 0 200 200" className={className} fill="none" aria-hidden="true">
          {/* Glowing full moon top-right */}
          <circle cx="136" cy="48" r="22" fill="#efe6ca" />
          <circle cx="130" cy="44" r="5" fill="#dcd1b2" opacity="0.6" />
          {/* Two pastel luna/herald moths */}
          {[
            [48, 72, -18, 1],
            [148, 118, 22, 0.92],
          ].map(([x, y, rot, s], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
              <path d="M0 -4 C-16 -18 -26 -8 -20 6 C-12 12 -4 6 0 -4Z" fill="#d9c6a3" />
              <path d="M0 -4 C16 -18 26 -8 20 6 C12 12 4 6 0 -4Z" fill="#d9c6a3" />
              <circle cx="-11" cy="-2" r="2.5" fill="#4c375d" />
              <circle cx="11" cy="-2" r="2.5" fill="#4c375d" />
              <ellipse cx="0" cy="0" rx="2.5" ry="9" fill="#5e4633" />
            </g>
          ))}
          {/* Lavender spikes bottom */}
          {[46, 62, 134, 152].map((x, idx) => (
            <g key={idx} transform={`translate(${x} 136)`}>
              <line x1="0" y1="0" x2="0" y2="34" stroke="#53784a" strokeWidth="1.8" />
              {[0, 6, 12, 18].map((dy) => (
                <circle key={dy} cx={dy % 2 ? -2.2 : 2.2} cy={dy} r="3" fill="#9a7ed1" />
              ))}
            </g>
          ))}
          <g transform="translate(96 156)">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <ellipse key={a} cx="0" cy="-7" rx="2" ry="5" transform={`rotate(${a})`} fill="#f5efe0" />
            ))}
            <circle r="3" fill="#d8a238" />
          </g>
        </svg>
      );

    case 'autumn-fungi':
    default:
      return (
        <svg viewBox="0 0 200 200" className={className} fill="none" aria-hidden="true">
          {/* Autumn Oak & Maple Leaves */}
          {[
            [52, 54, -30, '#cf6a26'],
            [144, 48, 28, '#d98c2b'],
            [156, 124, 95, '#b8481d'],
            [42, 132, -80, '#d98c2b'],
          ].map(([x, y, r, c], i) => (
            <path
              key={i}
              d="M0 -18 L6 -6 L16 -8 L9 2 L14 12 L0 9 L-14 12 L-9 2 L-16 -8 L-6 -6 Z"
              transform={`translate(${x} ${y}) rotate(${r})`}
              fill={c}
            />
          ))}
          {/* Red-spotted Fly Agaric Toadstools */}
          {[
            [68, 146, 1.15],
            [116, 158, 0.72],
          ].map(([x, y, s], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
              <rect x="-5" y="-2" width="10" height="22" rx="4" fill="#f3e6d0" />
              <path d="M-22 2 C-22 -18 22 -18 22 2 Z" fill="#cb2d1b" />
              <circle cx="-8" cy="-7" r="2.6" fill="#fcf5e6" />
              <circle cx="5" cy="-10" r="2.2" fill="#fcf5e6" />
              <circle cx="11" cy="-3" r="2" fill="#fcf5e6" />
            </g>
          ))}
          {/* Scarlet Rosehip Berries */}
          {[[148, 86], [156, 94], [142, 98], [132, 146]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="4.2" fill="#d4351c" />
          ))}
        </svg>
      );
  }
}

/**
 * Exact 3x4 Collector Vinyl Exhibition Sheet matching uploaded Reference 1 (`BotanicalVinylWall12`).
 * Displayed directly in `/music` — clicking any record spins it and applies it to the turntable stage.
 */
export default function BotanicalVinylWall12({ onSelectForTurntable }) {
  const {
    isPlaying,
    selectedPictureDiscId,
    setSelectedPictureDiscId,
    togglePlay,
  } = useMusic();

  const handleDiscClick = (discId) => {
    if (selectedPictureDiscId === discId) {
      togglePlay();
    } else {
      setSelectedPictureDiscId(discId);
      if (!isPlaying) {
        togglePlay();
      }
      onSelectForTurntable?.(discId);
    }
  };

  return (
    <section
      aria-label="Twelve Illustrated Botanical Picture Disc Vinyl Collection"
      className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-16 pt-4 sm:px-8"
    >
      {/* Clean White Exhibition Sheet exactly matching the collector sticker-sheet aesthetic */}
      <div className="overflow-hidden rounded-[2.25rem] border-[3px] border-[#171717] bg-[#fbfbfa] px-5 py-8 text-[#171717] shadow-[0_28px_70px_rgba(0,0,0,0.45)] sm:px-10 sm:py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-black/10 pb-5">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#555]">
              Collector Pressing · 12 Illustrated Picture Discs
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold uppercase tracking-tight text-[#111] sm:text-3xl">
              Botanical Picture-Disc Series
            </h2>
          </div>

          <p className="max-w-xs font-mono text-[10.5px] leading-relaxed text-[#555]">
            Tap any vinyl record to spin it live and press its botanical sleeve onto the main turntable.
          </p>
        </div>

        {/* 3x4 Vinyl Picture-Disc Matrix */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 sm:gap-x-7 sm:gap-y-9">
          {PICTURE_DISCS_12.map((disc, idx) => {
            const isSelected = selectedPictureDiscId === disc.id;
            const spinning = isSelected && isPlaying;

            return (
              <motion.div
                key={disc.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.35, delay: (idx % 3) * 0.05 }}
                className="group flex flex-col items-center text-center"
              >
                <button
                  type="button"
                  onClick={() => handleDiscClick(disc.id)}
                  aria-label={`Play ${disc.title} vinyl picture disc`}
                  className={`relative aspect-square w-full max-w-[210px] rounded-full bg-[#090a0d] p-0.5 transition duration-300 focus:outline-none ${
                    isSelected
                      ? 'scale-[1.03] ring-4 ring-[#171717] shadow-[0_18px_36px_rgba(0,0,0,0.38)]'
                      : 'hover:scale-[1.03] shadow-[0_12px_26px_rgba(0,0,0,0.28)]'
                  }`}
                >
                  {/* Spinning Grooves + Label + Custom Botanical Illustration */}
                  <div
                    className="animate-vinyl-slow relative flex h-full w-full items-center justify-center rounded-full"
                    style={{ animationPlayState: spinning ? 'running' : 'paused' }}
                  >
                    {/* Grooved Glossy Vinyl Surface */}
                    <div
                      className="absolute inset-0 rounded-full"
                      style={{
                        background:
                          'repeating-radial-gradient(circle at center, #08090c 0px, #08090c 2.5px, #191c22 3.5px, #060709 5.5px)',
                      }}
                    />
                    <div
                      className="pointer-events-none absolute inset-0 rounded-full opacity-40"
                      style={{
                        background:
                          'conic-gradient(from 40deg, transparent 0deg, rgba(255,255,255,0.45) 24deg, transparent 58deg, transparent 190deg, rgba(255,255,255,0.3) 216deg, transparent 250deg)',
                      }}
                    />

                    {/* Custom 12-Disc Illustration */}
                    <PictureDiscArtSvg discId={disc.id} className="relative z-10 h-full w-full" />

                    {/* Center Record Label Circle */}
                    <div
                      className="absolute z-20 flex h-[28%] w-[28%] items-center justify-center rounded-full border border-white/25 shadow-inner"
                      style={{ backgroundColor: disc.labelColor }}
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-[#fbfbfa] ring-1 ring-black/40" />
                    </div>
                  </div>

                  {/* Subtle Hover / Active Play Pill */}
                  <span
                    className={`absolute bottom-2 right-2 z-30 flex h-7 w-7 items-center justify-center rounded-full shadow-md transition ${
                      isSelected
                        ? 'bg-[#1ed760] text-[#111]'
                        : 'bg-[#171717]/90 text-white opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    {spinning ? (
                      <Pause className="h-3.5 w-3.5 fill-current" />
                    ) : isSelected ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                    )}
                  </span>
                </button>

                <div className="mt-3">
                  <p className="font-display text-sm font-bold uppercase tracking-tight text-[#141414]">
                    {disc.title}
                  </p>
                  <p className="font-mono text-[10px] text-[#666]">{disc.subtitle}</p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Clean Collector Edition Signature Matching Screenshot Print Mark */}
        <div className="mt-10 flex items-center justify-center gap-2 border-t border-black/10 pt-6 font-serif text-sm italic text-[#3a3a3a]">
          <Disc3 className="h-4 w-4 text-[#171717]" />
          <span>FreeWill Press · Botanical Collector Edition</span>
        </div>
      </div>
    </section>
  );
}
