import { useState } from 'react';
import {
  Check,
  Copy,
  Disc3,
  ExternalLink,
  Link2,
  Loader2,
  LogOut,
  Music2,
  Plus,
  Radio,
  Upload,
} from 'lucide-react';
import { useMusic } from '../../context/MusicContext';
import GooeyDeleteConfirm from '../common/GooeyDeleteConfirm';

const SOURCE_TABS = [
  { id: 'local', label: 'Studio Audio', shortLabel: 'Local' },
  { id: 'spotify-sdk', label: 'Spotify Account', shortLabel: 'Account' },
  { id: 'spotify-embed', label: 'Playlist Link', shortLabel: 'Embed' },
];

export default function SpotifyConsole({ compact = false }) {
  const {
    sourceMode,
    switchSourceMode,
    spotifySdk,
    spotifyEmbed,
    playlists,
    filteredTracks,
    activePlaylistId,
    currentTrack,
    isPlaying,
    playTrack,
    selectPlaylist,
    addLocalTracks,
    removeCustomTrack,
    enterZenMode,
  } = useMusic();

  const [embedUrlInput, setEmbedUrlInput] = useState('');
  const [embedLabelInput, setEmbedLabelInput] = useState('');
  const [copiedRedirect, setCopiedRedirect] = useState(false);

  const handleCopyRedirect = async () => {
    try {
      await navigator.clipboard.writeText(spotifySdk.redirectUri);
      setCopiedRedirect(true);
      window.setTimeout(() => setCopiedRedirect(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleEmbedSubmit = (e) => {
    e.preventDefault();
    const added = spotifyEmbed.addEmbedFromInput(embedUrlInput, embedLabelInput);
    if (added) {
      setEmbedUrlInput('');
      setEmbedLabelInput('');
      switchSourceMode('spotify-embed');
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Segmented Source Selector */}
      <div
        role="tablist"
        aria-label="Audio source mode"
        className="grid grid-cols-3 gap-1 rounded-full border border-white/15 bg-black/35 p-1"
      >
        {SOURCE_TABS.map((tab) => {
          const active =
            tab.id === 'local'
              ? sourceMode === 'local' || sourceMode === 'youtube'
              : sourceMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => switchSourceMode(tab.id)}
              className={`rounded-full px-2.5 py-1.5 text-center text-xs font-medium transition ${
                active
                  ? 'solid-lens text-white'
                  : 'text-ivory/65 hover:text-white'
              }`}
            >
              {compact ? tab.shortLabel : tab.label}
            </button>
          );
        })}
      </div>

      {/* PANEL 1: STUDIO LOCAL & STREAM AUDIO */}
      {(sourceMode === 'local' || sourceMode === 'youtube') && (
        <div className="mt-4 flex min-h-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {playlists.map((pl) => {
                const active = activePlaylistId === pl.id;
                return (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => selectPlaylist(pl.id)}
                    className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
                      active
                        ? 'bg-white text-obsidian'
                        : 'border border-white/15 bg-white/[0.04] text-ivory/75 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    {pl.name}
                  </button>
                );
              })}
            </div>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full solid-lens px-3 py-1 text-[11px] font-semibold text-white transition hover:border-white/50">
              <Upload className="h-3 w-3" />
              <span>Add Audio</span>
              <input
                type="file"
                accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac,.aac"
                multiple
                onChange={(e) => {
                  if (e.target.files?.length) {
                    addLocalTracks(e.target.files);
                    e.target.value = '';
                  }
                }}
                className="sr-only"
              />
            </label>
          </div>

          <div className="mt-3 flex-1 space-y-1.5 overflow-y-auto pr-1">
            {filteredTracks.map((track, idx) => {
              const isCurrent = track.id === currentTrack?.id;
              return (
                <div
                  key={track.id}
                  className={`group flex items-center gap-2 rounded-2xl border px-3 py-2.5 transition ${
                    isCurrent
                      ? 'border-white/30 bg-white/[0.11]'
                      : 'border-white/[0.06] bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.06]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => playTrack(track.id)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span className="w-6 shrink-0 font-mono text-[11px] text-ivory/60">
                      {isCurrent && isPlaying ? '●' : String(idx + 1).padStart(2, '0')}
                    </span>
                    <img
                      src={track.coverImage}
                      alt={track.title}
                      className="h-10 w-10 shrink-0 rounded-xl object-cover ring-1 ring-white/20"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-bold text-white">
                        {track.title}
                      </p>
                      <p className="truncate text-xs text-ivory/65">
                        <span className="font-serif italic text-sm text-ivory/80">
                          {track.artist}
                        </span>
                        <span className="mx-1.5 text-white/25">/</span>
                        <span className="font-mono text-[10px] uppercase">{track.mood}</span>
                      </p>
                    </div>
                  </button>

                  {track.isCustom && (
                    <GooeyDeleteConfirm
                      align="right"
                      size={28}
                      confirmText="Delete"
                      cancelText="Keep"
                      accent="#fa7319"
                      ariaLabel={`Delete ${track.title}`}
                      title="Remove custom track"
                      onConfirm={() => removeCustomTrack(track.id)}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PANEL 2: SPOTIFY OAUTH PKCE + WEB PLAYBACK SDK */}
      {sourceMode === 'spotify-sdk' && (
        <div className="mt-4 flex min-h-0 flex-1 flex-col overflow-y-auto pr-1">
          {!spotifySdk.isAuthenticated ? (
            <div className="space-y-4 rounded-2xl border border-white/15 bg-black/30 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/60">
                    Option 02 // Web Playback SDK
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-white">
                    Connect Your Spotify Account
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ivory/70">
                    Stream your personal Spotify playlists directly through FreeWill&apos;s transport
                    controls using OAuth PKCE. Requires Spotify Premium and your Spotify Developer
                    App Client ID.
                  </p>
                </div>
                <Disc3 className="h-5 w-5 shrink-0 text-[#1ed760]" />
              </div>

              {spotifySdk.sdkError && (
                <div className="rounded-xl border border-amber-300/30 bg-amber-300/10 px-3 py-2 text-xs text-amber-100">
                  {spotifySdk.sdkError}
                </div>
              )}

              <div>
                <div className="mb-1.5 flex items-center justify-between text-[11px] text-ivory/70">
                  <span className="font-mono uppercase tracking-wider">1. Redirect URI</span>
                  <button
                    type="button"
                    onClick={handleCopyRedirect}
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[10px] font-medium text-white hover:bg-white/15"
                  >
                    {copiedRedirect ? (
                      <>
                        <Check className="h-3 w-3 text-[#1ed760]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy URI</span>
                      </>
                    )}
                  </button>
                </div>
                <code className="block truncate rounded-xl border border-white/10 bg-black/45 px-3 py-2 font-mono text-[11px] text-ivory/85">
                  {spotifySdk.redirectUri}
                </code>
              </div>

              <div>
                <label
                  htmlFor="spotify-client-id"
                  className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ivory/70"
                >
                  2. Spotify Client ID
                </label>
                <input
                  id="spotify-client-id"
                  type="text"
                  value={spotifySdk.clientIdInput}
                  onChange={(e) => spotifySdk.setClientIdInput(e.target.value)}
                  placeholder="Paste your 32-character Spotify Client ID"
                  className="w-full rounded-xl border border-white/15 bg-black/45 px-3 py-2 font-mono text-xs text-white placeholder:text-ivory/35 focus:border-white/40 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={spotifySdk.connecting}
                  onClick={() => spotifySdk.connectAccount()}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-obsidian transition hover:scale-[1.02] disabled:opacity-60"
                >
                  {spotifySdk.connecting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Music2 className="h-3.5 w-3.5" />
                  )}
                  <span>Authorize Spotify</span>
                </button>

                <button
                  type="button"
                  onClick={() => switchSourceMode('spotify-embed')}
                  className="rounded-full border border-white/20 bg-white/[0.05] px-4 py-2.5 text-xs font-medium text-ivory hover:bg-white/10"
                >
                  Use Embed Instead
                </button>
              </div>

              <p className="border-t border-white/10 pt-2.5 text-[11px] leading-relaxed text-ivory/55">
                Note: Spotify Personal Mode allows up to 5 manually allowlisted Premium accounts per
                Client ID. Public visitors without Premium can always use Playlist Link mode.
              </p>
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col space-y-3">
              {/* Connected User Strip */}
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/15 bg-white/[0.05] p-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  {spotifySdk.profile?.images?.[0]?.url ? (
                    <img
                      src={spotifySdk.profile.images[0].url}
                      alt={spotifySdk.profile.display_name || 'Spotify User'}
                      className="h-9 w-9 rounded-full object-cover ring-1 ring-white/30"
                    />
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1ed760]/20 text-[#1ed760]">
                      <Music2 className="h-4 w-4" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-white">
                      {spotifySdk.profile?.display_name || 'Connected Account'}
                    </p>
                    <p className="flex items-center gap-1.5 font-mono text-[10px] text-ivory/65">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          spotifySdk.sdkReady ? 'bg-[#1ed760]' : 'bg-amber-300'
                        }`}
                      />
                      <span>
                        {spotifySdk.sdkReady ? 'SDK Device Active' : 'Initializing Player'} •{' '}
                        {spotifySdk.isPremium ? 'Premium' : 'Free Tier'}
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={spotifySdk.disconnectAccount}
                  title="Disconnect Spotify"
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-ivory/80 hover:bg-white/15 hover:text-white"
                >
                  <LogOut className="h-3 w-3" />
                  <span>Disconnect</span>
                </button>
              </div>

              {spotifySdk.sdkError && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300/30 bg-amber-300/10 px-3 py-2 text-xs text-amber-100">
                  <span>{spotifySdk.sdkError}</span>
                  <button
                    type="button"
                    onClick={() => switchSourceMode('spotify-embed')}
                    className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-obsidian"
                  >
                    Switch to Embed
                  </button>
                </div>
              )}

              {/* Playlists Selector Strip */}
              <div>
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/55">
                  Your Playlists
                </p>
                {spotifySdk.loadingPlaylists ? (
                  <div className="flex items-center gap-2 py-3 text-xs text-ivory/65">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Loading Spotify playlists...</span>
                  </div>
                ) : spotifySdk.playlists.length === 0 ? (
                  <p className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs text-ivory/65">
                    No playlists found on this account yet.
                  </p>
                ) : (
                  <div className="flex gap-2 overflow-x-auto pb-1.5">
                    {spotifySdk.playlists.map((pl) => {
                      const active = spotifySdk.selectedPlaylist?.id === pl.id;
                      return (
                        <button
                          key={pl.id}
                          type="button"
                          onClick={() => spotifySdk.selectPlaylist(pl)}
                          className={`flex w-36 shrink-0 items-center gap-2 rounded-2xl border p-2 text-left transition ${
                            active
                              ? 'border-white/35 bg-white/[0.13]'
                              : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                          }`}
                        >
                          {pl.image ? (
                            <img
                              src={pl.image}
                              alt={pl.name}
                              className="h-9 w-9 shrink-0 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                              <Disc3 className="h-4 w-4 text-ivory/70" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-white">{pl.name}</p>
                            <p className="font-mono text-[10px] text-ivory/55">
                              {pl.trackCount} tracks
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Selected Playlist Tracks */}
              <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1">
                {spotifySdk.loadingTracks ? (
                  <div className="flex items-center gap-2 py-4 text-xs text-ivory/65">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Loading tracks...</span>
                  </div>
                ) : (
                  spotifySdk.playlistTracks.map((track, idx) => {
                    const isCurrent = spotifySdk.sdkCurrentTrack?.uri === track.uri;
                    return (
                      <button
                        key={`${track.id}-${idx}`}
                        type="button"
                        onClick={() => {
                          spotifySdk.playTrackInPlaylist(
                            spotifySdk.selectedPlaylist?.uri,
                            track.uri
                          );
                          enterZenMode();
                        }}
                        className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-2 text-left transition ${
                          isCurrent
                            ? 'border-white/30 bg-white/[0.12]'
                            : 'border-white/[0.06] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.06]'
                        }`}
                      >
                        <span className="w-5 shrink-0 font-mono text-[11px] text-ivory/55">
                          {isCurrent && isPlaying ? '●' : String(idx + 1).padStart(2, '0')}
                        </span>
                        <img
                          src={track.coverImage}
                          alt={track.title}
                          className="h-9 w-9 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-white">{track.title}</p>
                          <p className="truncate text-[11px] text-ivory/65">{track.artist}</p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* PANEL 3: PUBLIC SPOTIFY PLAYLIST LINK / IFRAME EMBED */}
      {sourceMode === 'spotify-embed' && (
        <div className="mt-4 flex min-h-0 flex-1 flex-col space-y-3 overflow-y-auto pr-1">
          <form
            onSubmit={handleEmbedSubmit}
            className="space-y-2.5 rounded-2xl border border-white/15 bg-black/30 p-3.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/65">
                Option 01 // Any Public Spotify Link
              </span>
              <Radio className="h-3.5 w-3.5 text-[#1ed760]" />
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ivory/45" />
                <input
                  type="text"
                  value={embedUrlInput}
                  onChange={(e) => setEmbedUrlInput(e.target.value)}
                  placeholder="https://open.spotify.com/playlist/..."
                  className="w-full rounded-xl border border-white/15 bg-black/45 py-2 pl-8 pr-3 text-xs text-white placeholder:text-ivory/35 focus:border-white/40 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-obsidian transition hover:scale-[1.02]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Load</span>
              </button>
            </div>

            <input
              type="text"
              value={embedLabelInput}
              onChange={(e) => setEmbedLabelInput(e.target.value)}
              placeholder="Optional playlist label (e.g. Late Night Synth)"
              className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-1.5 text-xs text-ivory placeholder:text-ivory/35 focus:border-white/30 focus:outline-none"
            />

            {spotifyEmbed.embedError && (
              <p className="text-xs text-amber-200">{spotifyEmbed.embedError}</p>
            )}
          </form>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/55">
                Curated &amp; Saved Sessions
              </p>
              <button
                type="button"
                onClick={() => spotifyEmbed.setEmbedDockExpanded((prev) => !prev)}
                className="font-mono text-[10px] text-ivory/75 underline hover:text-white"
              >
                {spotifyEmbed.embedDockExpanded ? 'Hide Embed Deck' : 'Show Embed Deck'}
              </button>
            </div>

            {spotifyEmbed.allEmbeds.map((item, idx) => {
              const active = spotifyEmbed.activeEmbed?.uri === item.uri;
              return (
                <div
                  key={item.id}
                  className={`flex items-center gap-2 rounded-2xl border px-3 py-2.5 transition ${
                    active
                      ? 'border-white/30 bg-white/[0.11]'
                      : 'border-white/[0.06] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.06]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      spotifyEmbed.selectEmbed(item);
                      spotifyEmbed.setEmbedDockExpanded(true);
                      enterZenMode();
                    }}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span className="w-5 font-mono text-[11px] text-ivory/55">
                      {active ? '●' : String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">{item.name}</p>
                      <p className="truncate font-mono text-[10px] uppercase text-ivory/60">
                        {item.mood}
                      </p>
                    </div>
                  </button>

                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${item.name} in Spotify`}
                      className="rounded-full p-1.5 text-ivory/60 hover:bg-white/10 hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}

                  {item.isCustom && (
                    <GooeyDeleteConfirm
                      align="right"
                      size={28}
                      confirmText="Remove"
                      cancelText="Keep"
                      accent="#fa7319"
                      ariaLabel={`Remove ${item.name}`}
                      title="Remove saved Spotify playlist"
                      onConfirm={() => spotifyEmbed.removeCustomEmbed(item.id)}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
