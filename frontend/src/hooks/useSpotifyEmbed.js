import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SPOTIFY_EMBED_PRESETS, parseSpotifyInput } from '../data/spotifyPresets';

const STORAGE_CUSTOM_EMBEDS_KEY = 'freewill_spotify_custom_embeds';
const STORAGE_ACTIVE_EMBED_KEY = 'freewill_spotify_active_embed';

function loadSavedEmbeds() {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_EMBEDS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadSpotifyIframeScript() {
  return new Promise((resolve) => {
    if (window.__spotifyIframeApi) {
      resolve(window.__spotifyIframeApi);
      return;
    }

    const prevReady = window.onSpotifyIframeApiReady;
    window.onSpotifyIframeApiReady = (IFrameAPI) => {
      window.__spotifyIframeApi = IFrameAPI;
      prevReady?.(IFrameAPI);
      resolve(IFrameAPI);
    };

    if (!document.getElementById('spotify-iframe-api')) {
      const script = document.createElement('script');
      script.id = 'spotify-iframe-api';
      script.src = 'https://open.spotify.com/embed/iframe-api/v1';
      script.async = true;
      document.body.appendChild(script);
    }
  });
}

export function useSpotifyEmbed({ active, onBecameActive } = {}) {
  const [customEmbeds, setCustomEmbeds] = useState(loadSavedEmbeds);
  const allEmbeds = useMemo(
    () => [...customEmbeds, ...SPOTIFY_EMBED_PRESETS],
    [customEmbeds]
  );

  const [activeEmbed, setActiveEmbed] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_ACTIVE_EMBED_KEY) || 'null');
      if (saved?.uri) return saved;
    } catch {
      // ignore
    }
    return SPOTIFY_EMBED_PRESETS[0];
  });

  const [embedMountReady, setEmbedMountReady] = useState(false);
  const [embedPlaying, setEmbedPlaying] = useState(false);
  const [embedBuffering, setEmbedBuffering] = useState(false);
  const [embedPosition, setEmbedPosition] = useState(0);
  const [embedDuration, setEmbedDuration] = useState(0);
  const [embedError, setEmbedError] = useState(null);
  const [embedDockExpanded, setEmbedDockExpanded] = useState(true);

  const mountElRef = useRef(null);
  const controllerRef = useRef(null);
  const activeEmbedUriRef = useRef(activeEmbed?.uri);
  const isPausedRef = useRef(true);
  const onBecameActiveRef = useRef(onBecameActive);
  onBecameActiveRef.current = onBecameActive;

  const setMountNode = useCallback((node) => {
    mountElRef.current = node;
    if (node) {
      setEmbedMountReady(true);
    } else {
      controllerRef.current?.destroy?.();
      controllerRef.current = null;
      setEmbedMountReady(false);
      setEmbedPlaying(false);
      setEmbedBuffering(false);
    }
  }, []);

  // Load iFrame API once Embed mode becomes active and DOM node is ready
  useEffect(() => {
    if (!active || !embedMountReady || !mountElRef.current || controllerRef.current) return;

    let cancelled = false;
    loadSpotifyIframeScript().then((IFrameAPI) => {
      if (cancelled || !IFrameAPI || !mountElRef.current || controllerRef.current) return;

      // Isolate a dedicated child node so Spotify replaceWith() never conflicts with React's DOM wrapper
      const innerHost = document.createElement('div');
      mountElRef.current.replaceChildren(innerHost);

      IFrameAPI.createController(
        innerHost,
        {
          uri: activeEmbedUriRef.current || SPOTIFY_EMBED_PRESETS[0].uri,
          width: '100%',
          height: 352,
          theme: '0',
        },
        (controller) => {
          if (cancelled) {
            controller.destroy?.();
            return;
          }
          controllerRef.current = controller;
          controller.addListener('playback_update', (event) => {
            const data = event?.data;
            if (!data) return;
            const paused = Boolean(data.isPaused);
            isPausedRef.current = paused;
            setEmbedPlaying(!paused);
            setEmbedBuffering(Boolean(data.isBuffering));
            setEmbedPosition((data.position || 0) / 1000);
            setEmbedDuration((data.duration || 0) / 1000);
            if (!paused) {
              onBecameActiveRef.current?.();
            }
          });
        }
      );
    });

    return () => {
      cancelled = true;
    };
  }, [active, embedMountReady]);

  const selectEmbed = useCallback((item) => {
    if (!item?.uri) return;
    setEmbedError(null);
    setActiveEmbed(item);
    activeEmbedUriRef.current = item.uri;
    localStorage.setItem(STORAGE_ACTIVE_EMBED_KEY, JSON.stringify(item));
    setEmbedPosition(0);
    setEmbedDuration(0);

    if (controllerRef.current) {
      controllerRef.current.loadUri(item.uri);
      controllerRef.current.play?.();
    }
    onBecameActiveRef.current?.();
  }, []);

  const addEmbedFromInput = useCallback(
    (rawInput, customName) => {
      const parsed = parseSpotifyInput(rawInput);
      if (!parsed) {
        setEmbedError(
          'Paste a valid Spotify playlist, album, or track URL (e.g. https://open.spotify.com/playlist/...).'
        );
        return null;
      }
      setEmbedError(null);

      const labelType = parsed.type.charAt(0).toUpperCase() + parsed.type.slice(1);
      const entry = {
        id: `sp-${parsed.type}-${parsed.id}-${Date.now()}`,
        name: customName?.trim() || `Spotify ${labelType}`,
        mood: `Custom ${labelType}`,
        uri: parsed.uri,
        url: parsed.openUrl,
        isCustom: true,
      };

      setCustomEmbeds((prev) => {
        const deduped = prev.filter((p) => p.uri !== entry.uri);
        const next = [entry, ...deduped].slice(0, 12);
        localStorage.setItem(STORAGE_CUSTOM_EMBEDS_KEY, JSON.stringify(next));
        return next;
      });

      selectEmbed(entry);
      return entry;
    },
    [selectEmbed]
  );

  const removeCustomEmbed = useCallback((id) => {
    setCustomEmbeds((prev) => {
      const next = prev.filter((item) => item.id !== id);
      localStorage.setItem(STORAGE_CUSTOM_EMBEDS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const toggleEmbedPlay = useCallback(() => {
    if (!controllerRef.current) return;
    onBecameActiveRef.current?.();
    controllerRef.current.togglePlay();
  }, []);

  const pauseEmbed = useCallback(() => {
    if (!controllerRef.current) return;
    if (typeof controllerRef.current.pause === 'function') {
      controllerRef.current.pause();
    } else if (!isPausedRef.current) {
      controllerRef.current.togglePlay();
    }
  }, []);

  const seekEmbed = useCallback((seconds) => {
    if (!controllerRef.current || !Number.isFinite(seconds)) return;
    const clamped = Math.max(0, seconds);
    controllerRef.current.seek(clamped);
    setEmbedPosition(clamped);
  }, []);

  return {
    setMountNode,
    allEmbeds,
    activeEmbed,
    embedPlaying,
    embedBuffering,
    embedPosition,
    embedDuration,
    embedError,
    setEmbedError,
    embedDockExpanded,
    setEmbedDockExpanded,
    selectEmbed,
    addEmbedFromInput,
    removeCustomEmbed,
    toggleEmbedPlay,
    pauseEmbed,
    seekEmbed,
  };
}
