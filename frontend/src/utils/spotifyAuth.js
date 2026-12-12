/**
 * Client-side Spotify OAuth 2.0 Authorization Code Flow with PKCE.
 * Works directly on static frontends (Vercel / Vite localhost) without exposing client_secret.
 */

const STORAGE_AUTH_KEY = 'freewill_spotify_oauth';
const STORAGE_CLIENT_ID_KEY = 'freewill_spotify_client_id';
const STORAGE_PKCE_STATE_KEY = 'freewill_spotify_pkce_state';

export const SPOTIFY_SCOPES = [
  'streaming',
  'user-read-email',
  'user-read-private',
  'user-read-playback-state',
  'user-modify-playback-state',
  'playlist-read-private',
  'playlist-read-collaborative',
].join(' ');

export function getDefaultSpotifyClientId() {
  return (import.meta.env.VITE_SPOTIFY_CLIENT_ID || '').trim();
}

export function getStoredSpotifyClientId() {
  const envId = getDefaultSpotifyClientId();
  const saved = localStorage.getItem(STORAGE_CLIENT_ID_KEY)?.trim() || '';
  return saved || envId;
}

export function setStoredSpotifyClientId(clientId) {
  const clean = (clientId || '').trim();
  if (clean) {
    localStorage.setItem(STORAGE_CLIENT_ID_KEY, clean);
  } else {
    localStorage.removeItem(STORAGE_CLIENT_ID_KEY);
  }
}

export function getSpotifyRedirectUri() {
  return `${window.location.origin}/music`;
}

export function loadSpotifyAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.accessToken ? parsed : null;
  } catch {
    return null;
  }
}

export function saveSpotifyAuth(data) {
  localStorage.setItem(STORAGE_AUTH_KEY, JSON.stringify(data));
}

export function clearSpotifyAuth() {
  localStorage.removeItem(STORAGE_AUTH_KEY);
  sessionStorage.removeItem(STORAGE_PKCE_STATE_KEY);
}

function randomString(length = 64) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
}

async function createCodeChallenge(verifier) {
  const encoded = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export async function beginSpotifyLogin(clientIdInput) {
  const clientId = (clientIdInput || getStoredSpotifyClientId()).trim();
  if (!clientId) {
    throw new Error('Enter your Spotify Developer App Client ID first.');
  }
  setStoredSpotifyClientId(clientId);

  const verifier = randomString(64);
  const state = randomString(24);
  const challenge = await createCodeChallenge(verifier);
  const redirectUri = getSpotifyRedirectUri();

  sessionStorage.setItem(
    STORAGE_PKCE_STATE_KEY,
    JSON.stringify({ verifier, state, clientId, redirectUri })
  );

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    scope: SPOTIFY_SCOPES,
    code_challenge_method: 'S256',
    code_challenge: challenge,
    redirect_uri: redirectUri,
    state,
    show_dialog: 'true',
  });

  window.location.assign(`https://accounts.spotify.com/authorize?${params.toString()}`);
}

let inflightCallbackPromise = null;

export function hasPendingSpotifyCallback() {
  if (inflightCallbackPromise) return true;
  const params = new URLSearchParams(window.location.search);
  return params.has('code') || params.has('error');
}

export async function completeSpotifyCallback() {
  if (inflightCallbackPromise) return inflightCallbackPromise;

  const url = new URL(window.location.href);
  const code = url.searchParams.get('code');
  const returnedState = url.searchParams.get('state');
  const error = url.searchParams.get('error');

  if (!code && !error) return null;

  const cleanUrl = `${url.pathname}${url.hash}`;
  window.history.replaceState({}, document.title, cleanUrl);

  inflightCallbackPromise = (async () => {
    if (error) {
      throw new Error(
        error === 'access_denied'
          ? 'Spotify authorization was cancelled.'
          : `Spotify auth error: ${error}`
      );
    }

    let pkce = null;
    try {
      pkce = JSON.parse(sessionStorage.getItem(STORAGE_PKCE_STATE_KEY) || 'null');
    } catch {
      pkce = null;
    }
    sessionStorage.removeItem(STORAGE_PKCE_STATE_KEY);

    if (!pkce || pkce.state !== returnedState) {
      throw new Error('Spotify OAuth state mismatch. Please try connecting again.');
    }

    const body = new URLSearchParams({
      client_id: pkce.clientId,
      grant_type: 'authorization_code',
      code,
      redirect_uri: pkce.redirectUri,
      code_verifier: pkce.verifier,
    });

    const res = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });

    const payload = await res.json();
    if (!res.ok) {
      throw new Error(payload.error_description || payload.error || 'Spotify token exchange failed.');
    }

    const authData = {
      accessToken: payload.access_token,
      refreshToken: payload.refresh_token || null,
      expiresAt: Date.now() + (payload.expires_in || 3600) * 1000 - 30000,
      clientId: pkce.clientId,
    };
    saveSpotifyAuth(authData);
    return authData;
  })().finally(() => {
    inflightCallbackPromise = null;
  });

  return inflightCallbackPromise;
}

export async function refreshSpotifyToken(currentAuth) {
  if (!currentAuth?.refreshToken || !currentAuth?.clientId) return null;

  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: currentAuth.refreshToken,
    client_id: currentAuth.clientId,
  });

  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!res.ok) {
    clearSpotifyAuth();
    return null;
  }

  const payload = await res.json();
  const nextAuth = {
    accessToken: payload.access_token,
    refreshToken: payload.refresh_token || currentAuth.refreshToken,
    expiresAt: Date.now() + (payload.expires_in || 3600) * 1000 - 30000,
    clientId: currentAuth.clientId,
  };
  saveSpotifyAuth(nextAuth);
  return nextAuth;
}

export async function getValidSpotifyToken() {
  const auth = loadSpotifyAuth();
  if (!auth) return null;
  if (Date.now() < auth.expiresAt) return auth.accessToken;
  const refreshed = await refreshSpotifyToken(auth);
  return refreshed?.accessToken || null;
}
