/**
 * Curated Spotify playlists & parser for Option 1 (Spotify iFrame Embed API).
 * Works cleanly for all visitors without requiring Spotify app quota review.
 */

export const SPOTIFY_EMBED_PRESETS = [
  {
    id: 'enigma-child-in-us',
    name: 'The Child in Us — Enigma',
    mood: 'Devotional Lotus Sacred',
    uri: 'spotify:track:6bl2cA03RSC3uodBpq66Jt',
    url: 'https://open.spotify.com/track/6bl2cA03RSC3uodBpq66Jt',
  },
  {
    id: 'lofi-beats',
    name: 'Lofi Coding Beats',
    mood: 'Late-Night Focus',
    uri: 'spotify:playlist:37i9dQZF1DWWQRwui0ExPn',
    url: 'https://open.spotify.com/playlist/37i9dQZF1DWWQRwui0ExPn',
  },
  {
    id: 'deep-focus',
    name: 'Deep Focus Session',
    mood: 'Ambient Minimal',
    uri: 'spotify:playlist:37i9dQZF1DWZeKCadgRdKQ',
    url: 'https://open.spotify.com/playlist/37i9dQZF1DWZeKCadgRdKQ',
  },
  {
    id: 'synthwave-night',
    name: 'Night Rider Synth',
    mood: 'Analog Pulse',
    uri: 'spotify:playlist:37i9dQZF1DXdLEN7aqioXM',
    url: 'https://open.spotify.com/playlist/37i9dQZF1DXdLEN7aqioXM',
  },
  {
    id: 'brain-food',
    name: 'Atmospheric Electronics',
    mood: 'Spatial Drift',
    uri: 'spotify:playlist:37i9dQZF1DWXLeA8Omikj7',
    url: 'https://open.spotify.com/playlist/37i9dQZF1DWXLeA8Omikj7',
  },
];

const ALLOWED_TYPES = new Set(['playlist', 'album', 'track', 'artist', 'show', 'episode']);

/**
 * Parses a Spotify web URL or `spotify:<type>:<id>` URI into normalized metadata.
 */
export function parseSpotifyInput(rawInput) {
  if (!rawInput || typeof rawInput !== 'string') return null;
  const trimmed = rawInput.trim();

  // spotify:playlist:37i9dQZF1DXcBWIGoYBM5M
  const uriMatch = /^spotify:(playlist|album|track|artist|show|episode):([a-zA-Z0-9]+)$/i.exec(trimmed);
  if (uriMatch) {
    const type = uriMatch[1].toLowerCase();
    const id = uriMatch[2];
    return {
      type,
      id,
      uri: `spotify:${type}:${id}`,
      openUrl: `https://open.spotify.com/${type}/${id}`,
    };
  }

  try {
    const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    if (!url.hostname.includes('spotify.com')) return null;

    // Handle optional /intl-xx prefix e.g. /intl-en/playlist/...
    const parts = url.pathname
      .split('/')
      .filter(Boolean)
      .filter((seg) => !/^intl-[a-z-]+$/i.test(seg) && seg !== 'embed');

    if (parts.length < 2) return null;
    const type = parts[0].toLowerCase();
    const id = parts[1].replace(/[^a-zA-Z0-9]/g, '');
    if (!ALLOWED_TYPES.has(type) || !id) return null;

    return {
      type,
      id,
      uri: `spotify:${type}:${id}`,
      openUrl: `https://open.spotify.com/${type}/${id}`,
    };
  } catch {
    return null;
  }
}
