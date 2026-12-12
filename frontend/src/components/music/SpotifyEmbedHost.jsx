import { useLocation } from 'react-router-dom';
import { ChevronDown, Radio, X } from 'lucide-react';
import { useMusic } from '../../context/MusicContext';

/**
 * Single persistent Spotify iFrame container mounted inside AppShell so Embed
 * audio continues uninterrupted when navigating across Home, Library, Explore, and Music.
 */
export default function SpotifyEmbedHost() {
  const location = useLocation();
  const { sourceMode, switchSourceMode, zenMode, spotifyEmbed } = useMusic();

  const isEmbedMode = sourceMode === 'spotify-embed';
  const isVisible = isEmbedMode && !zenMode && spotifyEmbed.embedDockExpanded;
  const onMusicPage = location.pathname === '/music';

  if (!isEmbedMode) return null;

  return (
    <div
      inert={!isVisible ? '' : undefined}
      className={`fixed z-40 w-[calc(100%-2rem)] max-w-[360px] transition-all duration-500 ${
        isVisible
          ? 'pointer-events-auto translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-6 opacity-0 [&_*]:!pointer-events-none'
      } ${onMusicPage ? 'bottom-5 right-5' : 'bottom-24 right-4 sm:bottom-28 sm:right-6'}`}
      aria-hidden={!isVisible}
    >
      <div className="overflow-hidden rounded-[1.75rem] liquid-glass p-3">
        <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
          <div className="flex min-w-0 items-center gap-2">
            <Radio className="h-3.5 w-3.5 shrink-0 text-[#1ed760]" />
            <div className="min-w-0">
              <p className="truncate font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/75">
                {spotifyEmbed.activeEmbed?.name || 'Spotify Embed'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => spotifyEmbed.setEmbedDockExpanded(false)}
              title="Minimize Spotify widget (audio continues)"
              aria-label="Minimize Spotify embed"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/5 text-ivory/80 hover:bg-white/15 hover:text-white"
            >
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => switchSourceMode('local')}
              title="Switch back to Studio Local audio"
              aria-label="Close Spotify embed mode"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/5 text-ivory/80 hover:bg-white/15 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Dedicated untouched mount container for Spotify IFrameAPI */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/50">
          <div ref={spotifyEmbed.setMountNode} className="min-h-[152px] w-full" />
        </div>
      </div>
    </div>
  );
}
