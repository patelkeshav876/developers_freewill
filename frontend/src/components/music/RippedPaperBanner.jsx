import { Headphones } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

/**
 * Ripped Crimson Paper Banner with Curled Paper Scroll & Sunflowers (Reference 5)
 * Used as an expressive editorial divider revealing track/collection details.
 */
export default function RippedPaperBanner({ title = 'Every Case Holds A World', subtitle = '3D Soundstage · Open a Case Below', onAction }) {
  const { isLight } = useTheme();

  return (
    <section
      aria-label="FreeWill Editorial Section Divider"
      className={`crimson-paper-texture relative overflow-hidden py-10 sm:py-12 ${
        isLight ? 'border-y-[3px] border-ink' : 'border-y border-white/10'
      }`}
    >
      <div className="relative mx-auto flex max-w-5xl items-center justify-center px-4">
        <div className="relative flex w-full items-center">
          {/* Left Curled White Paper Scroll + Wrapped Sunflower Bouquet */}
          <div className="relative z-20 -mr-4 flex h-24 w-20 shrink-0 items-center justify-center rounded-l-2xl rounded-tr-lg bg-[linear-gradient(90deg,#d8d8d8_0%,#ffffff_55%,#e3e3e3_100%)] shadow-[8px_8px_18px_rgba(0,0,0,0.45)] sm:h-28 sm:w-24">
            <svg viewBox="0 0 90 110" className="h-24 w-20 drop-shadow-md" fill="none" aria-hidden="true">
              {/* Kraft cone wrap */}
              <polygon points="45,102 18,46 72,46" fill="#d9cab6" stroke="#806d57" strokeWidth="1.5" />
              <path d="M40 76 C45 78 51 78 55 76" stroke="#c89e64" strokeWidth="2.4" />
              {/* Bouquet Sunflowers */}
              {[
                [35, 42, 0.72],
                [56, 40, 0.72],
                [45, 28, 0.85],
              ].map(([cx, cy, s], idx) => (
                <g key={idx} transform={`translate(${cx} ${cy}) scale(${s})`}>
                  {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => (
                    <ellipse
                      key={a}
                      cx="0"
                      cy="-11"
                      rx="3.2"
                      ry="8.5"
                      transform={`rotate(${a})`}
                      fill="#e8a724"
                    />
                  ))}
                  <circle r="5.5" fill="#3b2615" />
                </g>
              ))}
            </svg>
          </div>

          {/* Ripped White Paper Reveal Window */}
          <div
            onClick={onAction}
            role={onAction ? 'button' : undefined}
            tabIndex={onAction ? 0 : undefined}
            onKeyDown={(e) => {
              if (onAction && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                onAction();
              }
            }}
            className="relative flex min-h-[84px] flex-1 items-center justify-between gap-4 rounded-r-full bg-[#fcfcfc] py-4 pl-8 pr-14 text-[#171717] shadow-[0_14px_30px_rgba(0,0,0,0.4)] sm:min-h-[96px] sm:pl-10"
            style={{
              clipPath:
                'polygon(0% 8%, 4% 2%, 9% 9%, 15% 3%, 22% 8%, 29% 2%, 37% 7%, 45% 2%, 53% 8%, 62% 2%, 70% 7%, 78% 3%, 86% 8%, 94% 4%, 99% 24%, 100% 54%, 98% 82%, 93% 95%, 85% 91%, 77% 97%, 69% 91%, 61% 96%, 52% 91%, 44% 97%, 35% 91%, 27% 96%, 19% 91%, 11% 97%, 5% 92%, 0% 94%)',
            }}
          >
            <div className="min-w-0">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#8d2424]">
                {subtitle}
              </p>
              <h2 className="truncate font-poster text-xl uppercase tracking-wide text-[#171717] sm:text-2xl">
                {title}
              </h2>
            </div>

            {onAction && (
              <span className="hidden shrink-0 items-center gap-1.5 rounded-full border-2 border-[#171717] bg-[#FFF06A] px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#171717] sm:inline-flex">
                <Headphones className="h-3.5 w-3.5" />
                Open Cases
              </span>
            )}
          </div>

          {/* Right Single Sunflower Accent */}
          <svg
            viewBox="0 0 80 80"
            className="pointer-events-none relative z-20 -ml-10 h-16 w-16 shrink-0 drop-shadow-[0_8px_12px_rgba(0,0,0,0.4)] sm:h-20 sm:w-20"
            fill="none"
            aria-hidden="true"
          >
            <g transform="translate(40 40)">
              {[0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5, 180, 202.5, 225, 247.5, 270, 292.5, 315, 337.5].map((a) => (
                <ellipse
                  key={a}
                  cx="0"
                  cy="-21"
                  rx="4.5"
                  ry="14"
                  transform={`rotate(${a})`}
                  fill="#d89b1e"
                />
              ))}
              <circle r="11" fill="#2c190a" />
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
