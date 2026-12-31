/**
 * Detailed side-profile 1:64 scale Diecast Car Vector Renderer.
 * Mirrors silhouette geometry, tampo stripes, headlights, spoilers, and spinning wheels.
 */
export default function DiecastCarSvg({
  car,
  spinning = false,
  className = 'h-full w-full',
  forceFacing = null,
}) {
  if (!car) return null;

  const {
    silhouette = 'jdm',
    facing = 'right',
    bodyColor = '#ef4444',
    accentColor = '#ffffff',
    livery = 'solid',
    wheelStyle = 'chrome',
    decalNumber = '68',
  } = car;

  const flip = (forceFacing || facing) === 'left';
  const rimFill =
    wheelStyle === 'gold-lip'
      ? '#eab308'
      : wheelStyle === 'offroad'
        ? '#71717a'
        : wheelStyle === 'aero'
          ? '#cbd5e1'
          : '#e5e7eb';

  // Wheel geometry positions [cxRear, cy, rRear, cxFront, rFront] per silhouette
  const wheelCoords =
    silhouette === 'truck'
      ? [36, 48, 11.5, 118, 11.5]
      : silhouette === 'hotrod'
        ? [38, 46, 12, 122, 8.8]
        : silhouette === 'kei' || silhouette === 'tooned'
          ? [40, 49, 9.8, 114, 9.8]
          : silhouette === 'van'
            ? [38, 49, 10, 116, 10]
            : [36, 49, 10, 118, 10];

  const [rx, wy, rr, fx, rf] = wheelCoords;

  const renderBodyPath = () => {
    switch (silhouette) {
      case 'supercar':
        return 'M14 44 L18 32 L34 26 L56 17 L94 17 L128 31 L148 39 C150 43 148 47 142 47 L18 47 C13 47 12 45 14 44 Z';
      case 'endurance':
        return 'M10 38 L14 23 L24 23 L32 31 L56 18 L92 18 L128 34 L151 41 L149 47 L14 47 Z';
      case 'muscle':
        return 'M14 45 L17 28 L46 27 L64 16 L104 16 L122 28 L146 31 L146 46 L16 46 Z';
      case 'truck':
        return 'M14 44 L16 25 L68 25 L76 13 L112 13 L126 26 L146 29 L146 45 L15 45 Z';
      case 'van':
        return 'M18 47 L18 17 C18 14 22 12 28 12 L116 12 L134 26 L142 35 L142 47 Z';
      case 'kei':
        return 'M22 47 L22 30 L84 30 L84 15 L122 15 L136 28 L138 47 Z';
      case 'hotrod':
        return 'M18 44 L22 20 L74 20 L76 28 L134 30 L138 44 Z';
      case 'rally':
        return 'M16 46 L20 26 L44 16 L96 16 L122 28 L144 33 L144 46 Z';
      case 'classic':
        return 'M16 45 C18 30 34 22 52 16 C72 12 96 16 116 28 C132 30 144 36 144 45 Z';
      case 'tooned':
        return 'M24 47 C24 22 36 10 66 10 L96 10 C118 10 130 22 134 35 L134 47 Z';
      case 'jdm':
      default:
        return 'M14 45 L16 29 L22 24 L46 27 L64 16 L102 16 L124 28 L146 34 L146 46 Z';
    }
  };

  const renderWindowPath = () => {
    switch (silhouette) {
      case 'supercar':
        return 'M56 20 L92 20 L118 31 L52 29 Z';
      case 'endurance':
        return 'M60 21 L90 21 L112 31 L56 30 Z';
      case 'truck':
        return 'M80 16 L110 16 L121 26 L80 26 Z';
      case 'van':
        return 'M24 16 L44 16 L44 27 L24 27 Z M94 16 L114 16 L127 27 L94 27 Z';
      case 'kei':
        return 'M90 18 L118 18 L128 28 L90 28 Z';
      case 'tooned':
        return 'M42 15 L102 15 L114 29 L38 29 Z';
      case 'rally':
        return 'M48 19 L94 19 L114 29 L42 29 Z';
      case 'classic':
        return 'M54 19 C72 17 92 19 108 28 L46 28 Z';
      default:
        return 'M66 19 L100 19 L116 28 L58 28 Z';
    }
  };

  return (
    <svg viewBox="0 0 160 66" className={className} fill="none" aria-hidden="true">
      {/* Ground drop shadow under tires */}
      <ellipse cx="80" cy="58" rx="64" ry="4" fill="rgba(0,0,0,0.42)" />

      <g transform={flip ? 'translate(160 0) scale(-1 1)' : undefined}>
        {/* Optional Rear Wing / Spoiler */}
        {(silhouette === 'jdm' || silhouette === 'supercar' || silhouette === 'rally') && (
          <path d="M16 28 L22 18 L12 18 L14 24 Z" fill={accentColor} stroke="#111" strokeWidth="1" />
        )}

        {/* Exposed Hot Rod Chrome Blower Engine */}
        {silhouette === 'hotrod' && (
          <g>
            <rect x="92" y="19" width="22" height="12" rx="2" fill="#d1d5db" stroke="#111" strokeWidth="1.2" />
            <rect x="96" y="14" width="14" height="6" rx="1.5" fill="#9ca3af" stroke="#111" strokeWidth="1" />
          </g>
        )}

        {/* Main Diecast Metal Body Shell */}
        <path
          d={renderBodyPath()}
          fill={bodyColor}
          stroke="#111318"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* Gloss Enamel Highlight Reflection */}
        <path
          d="M42 29 L116 29"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Livery Tampos & Stripes */}
        {livery === 'gulf' && (
          <path d="M24 37 L142 37 L142 42 L24 42 Z" fill="#f97316" />
        )}
        {livery === 'racing-stripe' && (
          <path d="M20 35 L143 35 L143 40 L20 40 Z" fill={accentColor} />
        )}
        {livery === 'advan' && (
          <path d="M14 24 L56 44 L145 44 L145 47 L22 47 Z" fill={accentColor} />
        )}
        {livery === 'shell' && (
          <path d="M18 33 L142 33 L142 41 L18 41 Z" fill={accentColor} />
        )}
        {livery === 'flame' && (
          <path
            d="M118 34 C102 32 94 37 80 35 C92 40 100 39 114 42 L138 40 Z"
            fill={accentColor}
          />
        )}
        {livery === 'police' && (
          <>
            <rect x="64" y="30" width="38" height="15" fill="#ffffff" />
            <rect x="78" y="11" width="12" height="5" rx="1.5" fill="#ef4444" />
          </>
        )}

        {/* Side Racing Number Circle */}
        {decalNumber && decalNumber !== '00' && (
          <g transform="translate(82 37)">
            <circle r="5.8" fill="#ffffff" stroke="#111" strokeWidth="0.9" />
            <text
              x="0"
              y="2.2"
              textAnchor="middle"
              fontSize="6.5"
              fontWeight="bold"
              fontFamily="monospace"
              fill="#111"
            >
              {decalNumber}
            </text>
          </g>
        )}

        {/* Tinted Cabin Window */}
        <path
          d={renderWindowPath()}
          fill="#1f2937"
          stroke="#0f172a"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path d="M68 20 L78 27" stroke="rgba(255,255,255,0.28)" strokeWidth="2" />

        {/* Headlight & Taillight accents */}
        <circle cx="143" cy="37" r="2.2" fill="#fef08a" />
        <rect x="14" y="36" width="3.5" height="4" rx="1" fill="#dc2626" />

        {/* Rear & Front Diecast Wheels */}
        {[
          [rx, rr],
          [fx, rf],
        ].map(([cx, r], i) => (
          <g key={i} transform={`translate(${cx} ${wy})`}>
            {/* Rubber Tire */}
            <circle r={r} fill="#161618" stroke="#09090b" strokeWidth="1.2" />
            {/* Spinning Spoke Assembly */}
            <g className={spinning ? 'animate-spin' : ''} style={{ animationDuration: '0.28s' }}>
              <circle r={r * 0.62} fill={rimFill} stroke="#27272a" strokeWidth="1" />
              <line x1={-r * 0.5} y1="0" x2={r * 0.5} y2="0" stroke="#27272a" strokeWidth="1.2" />
              <line x1="0" y1={-r * 0.5} x2="0" y2={r * 0.5} stroke="#27272a" strokeWidth="1.2" />
              <circle r={r * 0.22} fill="#18181b" />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}
