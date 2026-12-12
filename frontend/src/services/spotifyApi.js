/**
 * Lightweight Spotify Web API helpers for Option 2 (OAuth PKCE + Web Playback SDK).
 */

const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

async function spotifyFetch(token, endpoint, options = {}) {
  const res = await fetch(`${SPOTIFY_API_BASE}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (res.status === 204) return null;

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const msg = data?.error?.message || `Spotify API error (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    err.reason = data?.error?.reason;
    throw err;
  }

  return data;
}

export async function fetchSpotifyProfile(token) {
  return spotifyFetch(token, '/me');
}

export async function fetchUserPlaylists(token) {
  const data = await spotifyFetch(token, '/me/playlists?limit=30');
  return (data?.items || []).filter(Boolean).map((pl) => ({
    id: pl.id,
    name: pl.name,
    uri: pl.uri,
    owner: pl.owner?.display_name || 'Spotify',
    trackCount: pl.tracks?.total ?? 0,
    image: pl.images?.[0]?.url || '',
    externalUrl: pl.external_urls?.spotify || '',
  }));
}

export async function fetchPlaylistTracks(token, playlistId) {
  const data = await spotifyFetch(
    token,
    `/playlists/${encodeURIComponent(playlistId)}/tracks?limit=50`
  );
  return (data?.items || [])
    .map((item) => item?.track)
    .filter((t) => t && t.uri && t.id && !t.is_local)
    .map((t) => ({
      id: t.id,
      uri: t.uri,
      title: t.name,
      artist: (t.artists || []).map((a) => a.name).join(', ') || 'Spotify Artist',
      album: t.album?.name || 'Spotify',
      durationMs: t.duration_ms || 0,
      coverImage: t.album?.images?.[0]?.url || '/covers/midnight-compile.svg',
    }));
}

export async function transferSpotifyDevice(token, deviceId) {
  return spotifyFetch(token, '/me/player', {
    method: 'PUT',
    body: JSON.stringify({ device_ids: [deviceId], play: false }),
  });
}

export async function playSpotifyContext(token, deviceId, { contextUri, offsetUri, uris } = {}) {
  const body = {};
  if (contextUri) {
    body.context_uri = contextUri;
    if (offsetUri) body.offset = { uri: offsetUri };
  } else if (uris?.length) {
    body.uris = uris;
  }
  const query = deviceId ? `?device_id=${encodeURIComponent(deviceId)}` : '';
  return spotifyFetch(token, `/me/player/play${query}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

export async function setSpotifyShuffleState(token, deviceId, state) {
  const query = new URLSearchParams({ state: String(Boolean(state)) });
  if (deviceId) query.set('device_id', deviceId);
  return spotifyFetch(token, `/me/player/shuffle?${query.toString()}`, { method: 'PUT' });
}

export async function setSpotifyRepeatState(token, deviceId, repeatMode) {
  const apiState = repeatMode === 'one' ? 'track' : repeatMode === 'all' ? 'context' : 'off';
  const query = new URLSearchParams({ state: apiState });
  if (deviceId) query.set('device_id', deviceId);
  return spotifyFetch(token, `/me/player/repeat?${query.toString()}`, { method: 'PUT' });
}
