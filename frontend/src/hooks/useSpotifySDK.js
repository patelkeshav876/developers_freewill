import { useCallback, useEffect, useRef, useState } from 'react';
import {
  beginSpotifyLogin,
  clearSpotifyAuth,
  completeSpotifyCallback,
  getSpotifyRedirectUri,
  getStoredSpotifyClientId,
  getValidSpotifyToken,
  hasPendingSpotifyCallback,
  loadSpotifyAuth,
} from '../utils/spotifyAuth';
import {
  fetchPlaylistTracks,
  fetchSpotifyProfile,
  fetchUserPlaylists,
  playSpotifyContext,
  setSpotifyRepeatState,
  setSpotifyShuffleState,
  transferSpotifyDevice,
} from '../services/spotifyApi';

function loadSpotifySdkScript() {
  return new Promise((resolve) => {
    if (window.Spotify?.Player) {
      resolve(window.Spotify);
      return;
    }

    const prevReady = window.onSpotifyWebPlaybackSDKReady;
    window.onSpotifyWebPlaybackSDKReady = () => {
      prevReady?.();
      resolve(window.Spotify);
    };

    if (!document.getElementById('spotify-sdk-script')) {
      const script = document.createElement('script');
      script.id = 'spotify-sdk-script';
      script.src = 'https://sdk.scdn.co/spotify-player.js';
      script.async = true;
      document.body.appendChild(script);
    }
  });
}

function mapRepeatMode(sdkRepeatMode) {
  if (sdkRepeatMode === 2) return 'one';
  if (sdkRepeatMode === 1) return 'all';
  return 'off';
}

export function useSpotifySDK({ initialVolume = 0.78, onBecameActive, onAuthComplete } = {}) {
  const [clientIdInput, setClientIdInput] = useState(() => getStoredSpotifyClientId());
  const [authSession, setAuthSession] = useState(() => loadSpotifyAuth());
  const [connecting, setConnecting] = useState(false);
  const [sdkError, setSdkError] = useState(null);

  const [profile, setProfile] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [playlistTracks, setPlaylistTracks] = useState([]);
  const [loadingPlaylists, setLoadingPlaylists] = useState(false);
  const [loadingTracks, setLoadingTracks] = useState(false);

  const [deviceId, setDeviceId] = useState(null);
  const [sdkReady, setSdkReady] = useState(false);
  const [sdkCurrentTrack, setSdkCurrentTrack] = useState(null);
  const [sdkPlaying, setSdkPlaying] = useState(false);
  const [sdkBuffering, setSdkBuffering] = useState(false);
  const [sdkPosition, setSdkPosition] = useState(0);
  const [sdkDuration, setSdkDuration] = useState(0);
  const [sdkShuffle, setSdkShuffle] = useState(false);
  const [sdkRepeatMode, setSdkRepeatMode] = useState('all');

  const playerRef = useRef(null);
  const onBecameActiveRef = useRef(onBecameActive);
  onBecameActiveRef.current = onBecameActive;
  const onAuthCompleteRef = useRef(onAuthComplete);
  onAuthCompleteRef.current = onAuthComplete;

  // Handle OAuth redirect callback (?code=...) on initial load (StrictMode-safe via inflight promise)
  useEffect(() => {
    if (!hasPendingSpotifyCallback()) return;
    let active = true;
    const handleCallback = async () => {
      setConnecting(true);
      setSdkError(null);
      try {
        const session = await completeSpotifyCallback();
        if (!active) return;
        if (session) {
          setAuthSession(session);
          onAuthCompleteRef.current?.();
        }
      } catch (err) {
        if (active) setSdkError(err.message || 'Could not complete Spotify login.');
      } finally {
        if (active) setConnecting(false);
      }
    };
    handleCallback();
    return () => {
      active = false;
    };
  }, []);

  const selectPlaylist = useCallback(async (playlist) => {
    if (!playlist?.id) return;
    setSelectedPlaylist(playlist);
    setLoadingTracks(true);
    setSdkError(null);
    try {
      const token = await getValidSpotifyToken();
      if (!token) throw new Error('Spotify session expired. Reconnect your account.');
      const items = await fetchPlaylistTracks(token, playlist.id);
      setPlaylistTracks(items);
    } catch (err) {
      setSdkError(err.message || 'Unable to load playlist tracks.');
    } finally {
      setLoadingTracks(false);
    }
  }, []);

  // Load user profile & playlists when authenticated
  useEffect(() => {
    if (!authSession?.accessToken) {
      setProfile(null);
      setPlaylists([]);
      setSelectedPlaylist(null);
      setPlaylistTracks([]);
      return;
    }

    let cancelled = false;
    const loadLibrary = async () => {
      setLoadingPlaylists(true);
      try {
        const token = await getValidSpotifyToken();
        if (!token) {
          setAuthSession(null);
          return;
        }
        const [me, userPlaylists] = await Promise.all([
          fetchSpotifyProfile(token),
          fetchUserPlaylists(token),
        ]);
        if (cancelled) return;
        setProfile(me);
        setPlaylists(userPlaylists);
        if (userPlaylists.length > 0) {
          selectPlaylist(userPlaylists[0]);
        }
      } catch (err) {
        if (!cancelled) {
          setSdkError(err.message || 'Unable to read Spotify profile.');
        }
      } finally {
        if (!cancelled) setLoadingPlaylists(false);
      }
    };

    loadLibrary();
    return () => {
      cancelled = true;
    };
  }, [authSession, selectPlaylist]);

  // Initialize Spotify Web Playback SDK when authenticated
  useEffect(() => {
    if (!authSession?.accessToken) {
      if (playerRef.current) {
        playerRef.current.disconnect();
        playerRef.current = null;
      }
      setDeviceId(null);
      setSdkReady(false);
      return;
    }

    let disposed = false;
    let playerInstance = null;

    loadSpotifySdkScript().then((SpotifyNS) => {
      if (disposed || !SpotifyNS?.Player) return;

      playerInstance = new SpotifyNS.Player({
        name: 'FreeWill Studio Deck',
        getOAuthToken: async (cb) => {
          const valid = await getValidSpotifyToken();
          if (valid) cb(valid);
        },
        volume: initialVolume,
      });

      playerInstance.addListener('ready', ({ device_id }) => {
        if (disposed) return;
        setDeviceId(device_id);
        setSdkReady(true);
      });

      playerInstance.addListener('not_ready', () => {
        if (disposed) return;
        setSdkReady(false);
      });

      playerInstance.addListener('initialization_error', ({ message }) => {
        if (!disposed) setSdkError(message);
      });

      playerInstance.addListener('authentication_error', ({ message }) => {
        if (!disposed) setSdkError(`Spotify authentication expired: ${message}`);
      });

      playerInstance.addListener('account_error', () => {
        if (!disposed) {
          setSdkError(
            'Spotify Premium is required to stream full audio in the browser SDK. Use Spotify Embed mode to listen with any account.'
          );
        }
      });

      playerInstance.addListener('player_state_changed', (state) => {
        if (disposed || !state) return;
        const current = state.track_window?.current_track;
        if (current) {
          setSdkCurrentTrack({
            id: current.id || current.uri,
            uri: current.uri,
            title: current.name,
            artist: (current.artists || []).map((a) => a.name).join(', ') || 'Spotify',
            album: current.album?.name || 'Spotify Stream',
            coverImage: current.album?.images?.[0]?.url || '/covers/midnight-compile.svg',
            mood: 'Spotify SDK',
            accentColor: '#1ed760',
          });
        }
        setSdkPlaying(!state.paused);
        setSdkBuffering(Boolean(state.loading));
        setSdkPosition((state.position || 0) / 1000);
        setSdkDuration((state.duration || 0) / 1000);
        setSdkShuffle(Boolean(state.shuffle));
        setSdkRepeatMode(mapRepeatMode(state.repeat_mode));
      });

      playerInstance.connect();
      playerRef.current = playerInstance;
    });

    return () => {
      disposed = true;
      if (playerInstance) {
        playerInstance.disconnect();
      }
      if (playerRef.current === playerInstance) {
        playerRef.current = null;
      }
    };
  }, [authSession?.accessToken]);

  // Smooth progress tick while SDK is playing
  useEffect(() => {
    if (!sdkPlaying) return undefined;
    const timer = window.setInterval(() => {
      setSdkPosition((prev) => (sdkDuration > 0 ? Math.min(sdkDuration, prev + 0.5) : prev + 0.5));
    }, 500);
    return () => window.clearInterval(timer);
  }, [sdkPlaying, sdkDuration]);

  const connectAccount = useCallback(async (customClientId) => {
    setConnecting(true);
    setSdkError(null);
    try {
      await beginSpotifyLogin(customClientId ?? clientIdInput);
    } catch (err) {
      setConnecting(false);
      setSdkError(err.message || 'Unable to launch Spotify authorization.');
    }
  }, [clientIdInput]);

  const disconnectAccount = useCallback(() => {
    if (playerRef.current) {
      playerRef.current.pause().catch(() => {});
      playerRef.current.disconnect();
      playerRef.current = null;
    }
    clearSpotifyAuth();
    setAuthSession(null);
    setProfile(null);
    setPlaylists([]);
    setPlaylistTracks([]);
    setSdkCurrentTrack(null);
    setSdkPlaying(false);
    setDeviceId(null);
    setSdkReady(false);
    setSdkError(null);
  }, []);

  const ensureActivated = async () => {
    try {
      await playerRef.current?.activateElement?.();
    } catch {
      // Optional depending on browser
    }
  };

  const playTrackInPlaylist = useCallback(
    async (contextUri, offsetUri) => {
      setSdkError(null);
      if (!deviceId) {
        setSdkError('Spotify player device is warming up. Wait a moment and try again.');
        return;
      }
      onBecameActiveRef.current?.();
      await ensureActivated();
      try {
        setSdkBuffering(true);
        const token = await getValidSpotifyToken();
        if (!token) throw new Error('Spotify session expired. Please reconnect.');
        await transferSpotifyDevice(token, deviceId).catch(() => {});
        await playSpotifyContext(token, deviceId, { contextUri, offsetUri });
      } catch (err) {
        setSdkError(err.message || 'Unable to start Spotify playback.');
      } finally {
        setSdkBuffering(false);
      }
    },
    [deviceId]
  );

  const playUris = useCallback(
    async (uris) => {
      setSdkError(null);
      if (!deviceId) {
        setSdkError('Spotify player device is warming up. Wait a moment and try again.');
        return false;
      }
      onBecameActiveRef.current?.();
      await ensureActivated();
      try {
        setSdkBuffering(true);
        const token = await getValidSpotifyToken();
        if (!token) throw new Error('Spotify session expired. Please reconnect.');
        await transferSpotifyDevice(token, deviceId).catch(() => {});
        await playSpotifyContext(token, deviceId, { uris });
        return true;
      } catch (err) {
        setSdkError(err.message || 'Unable to start Spotify playback.');
        return false;
      } finally {
        setSdkBuffering(false);
      }
    },
    [deviceId]
  );

  const togglePlay = useCallback(async () => {
    if (!playerRef.current) return;
    await ensureActivated();
    onBecameActiveRef.current?.();

    const state = await playerRef.current.getCurrentState?.();
    if (!state && selectedPlaylist?.uri) {
      await playTrackInPlaylist(selectedPlaylist.uri, playlistTracks[0]?.uri);
      return;
    }
    await playerRef.current.togglePlay();
  }, [selectedPlaylist, playlistTracks, playTrackInPlaylist]);

  const pause = useCallback(async () => {
    try {
      await playerRef.current?.pause?.();
    } catch {
      // ignore if disconnected
    }
  }, []);

  const nextTrack = useCallback(async () => {
    await ensureActivated();
    await playerRef.current?.nextTrack?.();
  }, []);

  const prevTrack = useCallback(async () => {
    await ensureActivated();
    await playerRef.current?.previousTrack?.();
  }, []);

  const seekTo = useCallback(async (seconds) => {
    if (!Number.isFinite(seconds)) return;
    const ms = Math.max(0, Math.round(seconds * 1000));
    setSdkPosition(ms / 1000);
    await playerRef.current?.seek?.(ms);
  }, []);

  const setVolume = useCallback(async (vol) => {
    const clamped = Math.min(1, Math.max(0, vol));
    await playerRef.current?.setVolume?.(clamped).catch(() => {});
  }, []);

  const toggleShuffle = useCallback(async () => {
    const next = !sdkShuffle;
    setSdkShuffle(next);
    try {
      const token = await getValidSpotifyToken();
      if (token) await setSpotifyShuffleState(token, deviceId, next);
    } catch {
      // Keep UI state honest if rejected
    }
  }, [sdkShuffle, deviceId]);

  const cycleRepeat = useCallback(async () => {
    const next = sdkRepeatMode === 'off' ? 'all' : sdkRepeatMode === 'all' ? 'one' : 'off';
    setSdkRepeatMode(next);
    try {
      const token = await getValidSpotifyToken();
      if (token) await setSpotifyRepeatState(token, deviceId, next);
    } catch {
      // ignore
    }
  }, [sdkRepeatMode, deviceId]);

  const isPremium = profile?.product === 'premium';

  return {
    clientIdInput,
    setClientIdInput,
    redirectUri: getSpotifyRedirectUri(),
    isAuthenticated: Boolean(authSession?.accessToken),
    connecting,
    profile,
    isPremium,
    playlists,
    selectedPlaylist,
    playlistTracks,
    loadingPlaylists,
    loadingTracks,
    deviceId,
    sdkReady,
    sdkError,
    setSdkError,
    sdkCurrentTrack,
    sdkPlaying,
    sdkBuffering,
    sdkPosition,
    sdkDuration,
    sdkShuffle,
    sdkRepeatMode,
    connectAccount,
    disconnectAccount,
    selectPlaylist,
    playTrackInPlaylist,
    playUris,
    togglePlay,
    pause,
    nextTrack,
    prevTrack,
    seekTo,
    setVolume,
    toggleShuffle,
    cycleRepeat,
  };
}
