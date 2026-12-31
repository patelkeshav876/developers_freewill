import { useCallback, useEffect, useRef, useState } from 'react';

let ytApiPromise = null;

function loadYoutubeIframeApi() {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevReady?.();
      resolve(window.YT);
    };

    if (!document.getElementById('youtube-iframe-api')) {
      const tag = document.createElement('script');
      tag.id = 'youtube-iframe-api';
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => resolve(null);
      document.body.appendChild(tag);
    }

    // Timeout fallback if offline or CDN blocked
    window.setTimeout(() => {
      if (!window.YT || !window.YT.Player) resolve(null);
    }, 8000);
  });

  return ytApiPromise;
}

export function extractYoutubeVideoId(input) {
  if (!input || typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const u = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace('/', '').slice(0, 11);
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (u.hostname.includes('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = u.pathname.split('/').filter(Boolean);
      const embedIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts');
      if (embedIdx >= 0 && parts[embedIdx + 1]) {
        const id = parts[embedIdx + 1].slice(0, 11);
        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Hidden YouTube IFrame Player API controller supporting full-track playback,
 * primary/backup video fallback, and fallback notification if offline or embed-restricted.
 */
export function useYoutubeAudio({ onEnded, onEmbedFallback } = {}) {
  const [ytPlaying, setYtPlaying] = useState(false);
  const [ytBuffering, setYtBuffering] = useState(false);
  const [ytPosition, setYtPosition] = useState(0);
  const [ytDuration, setYtDuration] = useState(0);
  const [ytError, setYtError] = useState(null);
  const [ytReady, setYtReady] = useState(false);

  const hostNodeRef = useRef(null);
  const playerRef = useRef(null);
  const pendingLoadRef = useRef(null);
  const currentSpecRef = useRef(null); // { videoId, fallbackVideoId, volume }
  const onEndedRef = useRef(onEnded);
  const onFallbackRef = useRef(onEmbedFallback);
  onEndedRef.current = onEnded;
  onFallbackRef.current = onEmbedFallback;

  const ensurePlayer = useCallback(async () => {
    if (playerRef.current && ytReady) return playerRef.current;

    const YT = await loadYoutubeIframeApi();
    if (!YT || !YT.Player || !hostNodeRef.current) {
      return null;
    }

    if (playerRef.current) {
      return playerRef.current;
    }

    return new Promise((resolve) => {
      const mountChild = document.createElement('div');
      hostNodeRef.current.replaceChildren(mountChild);

      const player = new YT.Player(mountChild, {
        width: '220',
        height: '124',
        playerVars: {
          autoplay: 0,
          controls: 0,
          rel: 0,
          playsinline: 1,
          enablejsapi: 1,
          origin: typeof window !== 'undefined' ? window.location.origin : undefined,
        },
        events: {
          onReady: (ev) => {
            playerRef.current = ev.target;
            setYtReady(true);
            const pending = pendingLoadRef.current;
            if (pending) {
              pendingLoadRef.current = null;
              ev.target.setVolume(Math.round((pending.volume ?? 0.78) * 100));
              if (pending.muted) ev.target.mute();
              else ev.target.unMute();
              ev.target.loadVideoById(pending.videoId);
              ev.target.playVideo();
            }
            resolve(ev.target);
          },
          onStateChange: (ev) => {
            const state = ev.data;
            if (state === YT.PlayerState.PLAYING) {
              setYtPlaying(true);
              setYtBuffering(false);
              setYtError(null);
              const d = ev.target.getDuration?.() || 0;
              if (d > 0) setYtDuration(d);
            } else if (state === YT.PlayerState.BUFFERING) {
              setYtBuffering(true);
            } else if (state === YT.PlayerState.PAUSED) {
              setYtPlaying(false);
              setYtBuffering(false);
            } else if (state === YT.PlayerState.ENDED) {
              setYtPlaying(false);
              setYtBuffering(false);
              onEndedRef.current?.();
            }
          },
          onError: () => {
            const spec = currentSpecRef.current;
            if (spec?.fallbackVideoId && !spec.triedFallback) {
              spec.triedFallback = true;
              spec.videoId = spec.fallbackVideoId;
              try {
                player.loadVideoById(spec.fallbackVideoId);
                player.playVideo();
                return;
              } catch {
                // fall through
              }
            }
            setYtPlaying(false);
            setYtBuffering(false);
            setYtError('YouTube stream blocked on this track — switching to local sanctuary audio.');
            onFallbackRef.current?.(spec);
          },
        },
      });
    });
  }, [ytReady]);

  // Smooth progress tracker while YouTube track plays
  useEffect(() => {
    if (!ytPlaying) return undefined;
    const id = window.setInterval(() => {
      const p = playerRef.current;
      if (!p) return;
      const cur = p.getCurrentTime?.() || 0;
      const dur = p.getDuration?.() || 0;
      setYtPosition(cur);
      if (dur > 0) setYtDuration(dur);
    }, 400);
    return () => window.clearInterval(id);
  }, [ytPlaying]);

  const setHostNode = useCallback((node) => {
    hostNodeRef.current = node;
    if (!node && playerRef.current) {
      try {
        playerRef.current.destroy?.();
      } catch {
        // ignore
      }
      playerRef.current = null;
      setYtReady(false);
    }
  }, []);

  const loadAndPlay = useCallback(
    async ({ videoId, fallbackVideoId = null, volume = 0.78, muted = false }) => {
      if (!videoId) return false;
      setYtError(null);
      setYtBuffering(true);
      setYtPosition(0);
      setYtDuration(0);
      currentSpecRef.current = {
        videoId,
        fallbackVideoId,
        triedFallback: false,
        volume,
        muted,
      };
      pendingLoadRef.current = currentSpecRef.current;

      const player = await ensurePlayer();
      if (!player) {
        setYtBuffering(false);
        return false;
      }

      try {
        pendingLoadRef.current = null;
        player.setVolume?.(Math.round(volume * 100));
        if (muted) player.mute?.();
        else player.unMute?.();
        player.loadVideoById(videoId);
        player.playVideo?.();
        return true;
      } catch {
        setYtBuffering(false);
        return false;
      }
    },
    [ensurePlayer]
  );

  const togglePlay = useCallback(() => {
    const p = playerRef.current;
    if (!p) return;
    if (ytPlaying) {
      p.pauseVideo?.();
    } else {
      p.playVideo?.();
    }
  }, [ytPlaying]);

  const pause = useCallback(() => {
    try {
      playerRef.current?.pauseVideo?.();
    } catch {
      // ignore
    }
    setYtPlaying(false);
  }, []);

  const seekTo = useCallback((seconds) => {
    const p = playerRef.current;
    if (!p || !Number.isFinite(seconds)) return;
    p.seekTo?.(Math.max(0, seconds), true);
    setYtPosition(Math.max(0, seconds));
  }, []);

  const setVolumeLevel = useCallback((vol, muted = false) => {
    const p = playerRef.current;
    if (!p) return;
    try {
      p.setVolume?.(Math.round(Math.min(1, Math.max(0, vol)) * 100));
      if (muted) p.mute?.();
      else p.unMute?.();
    } catch {
      // ignore
    }
  }, []);

  return {
    setHostNode,
    ytPlaying,
    ytBuffering,
    ytPosition,
    ytDuration,
    ytError,
    setYtError,
    loadAndPlay,
    togglePlay,
    pause,
    seekTo,
    setVolumeLevel,
  };
}
