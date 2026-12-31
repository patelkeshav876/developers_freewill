import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { MUSIC_PLAYLISTS, MUSIC_TRACKS } from '../data/musicConfig';
import { SPOTIFY_EMBED_PRESETS } from '../data/spotifyPresets';
import { useSpotifySDK } from '../hooks/useSpotifySDK';
import { useSpotifyEmbed } from '../hooks/useSpotifyEmbed';
import { useYoutubeAudio } from '../hooks/useYoutubeAudio';
import {
  deletePersistedCustomTrack,
  loadPersistedCustomTracks,
  savePersistedCustomTrack,
} from '../utils/localTrackStore';

const MusicContext = createContext(null);

const STORAGE_VOLUME_KEY = 'freewill_player_volume';
const STORAGE_BG_KEY = 'freewill_background_mode';
const STORAGE_INVERT_SCROLL_KEY = 'freewill_inverted_scroll';

export const BACKGROUND_MODES = [
  { id: 'auto', label: 'Auto (Track Sync)' },
  { id: 'meadow-blush', label: 'Sunset Meadow 3D' },
  { id: 'floating-meadow', label: 'Floating Glade 3D' },
  { id: 'glyph-meadow', label: 'Glyph Meadow' },
  { id: 'butterfly-drift', label: 'Butterfly Drift' },
  { id: 'lantern-lotus', label: 'Lantern Lotus 3D' },
  { id: 'artwork', label: 'HD Artwork' },
];

export function MusicProvider({ children }) {
  const [tracks, setTracks] = useState(MUSIC_TRACKS);
  const [playlists] = useState(MUSIC_PLAYLISTS);
  const [activePlaylistId, setActivePlaylistId] = useState(() => {
    return localStorage.getItem(STORAGE_BG_KEY) === 'lantern-lotus' ? 'devotional-lotus' : 'all';
  });
  const [currentTrackId, setCurrentTrackId] = useState(() => {
    if (localStorage.getItem(STORAGE_BG_KEY) === 'lantern-lotus') {
      return 'lotus-child-in-us';
    }
    return (
      MUSIC_TRACKS.find((t) => t.id === 'midnight-compile')?.id ||
      MUSIC_TRACKS[0]?.id ||
      null
    );
  });

  // Playback engine: 'local' | 'spotify-sdk' | 'spotify-embed'
  const [sourceMode, setSourceMode] = useState('local');
  const sourceModeRef = useRef('local');
  sourceModeRef.current = sourceMode;

  const [localIsPlaying, setLocalIsPlaying] = useState(false);
  const [localIsBuffering, setLocalIsBuffering] = useState(false);
  const [localAudioError, setLocalAudioError] = useState(null);
  const [localCurrentTime, setLocalCurrentTime] = useState(0);
  const [localDuration, setLocalDuration] = useState(0);

  const [volume, setVolume] = useState(() => {
    const saved = localStorage.getItem(STORAGE_VOLUME_KEY);
    const parsed = saved !== null ? parseFloat(saved) : 0.78;
    return Number.isFinite(parsed) ? Math.min(1, Math.max(0, parsed)) : 0.78;
  });
  const [isMuted, setIsMuted] = useState(false);
  const [localShuffle, setLocalShuffle] = useState(false);
  const [localRepeatMode, setLocalRepeatMode] = useState('all'); // 'off' | 'all' | 'one'
  const [zenMode, setZenMode] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);
  const [backgroundMode, setBackgroundModeState] = useState(() => {
    return localStorage.getItem(STORAGE_BG_KEY) || 'auto';
  });
  const [selectedPictureDiscId, setSelectedPictureDiscId] = useState(null);
  const [invertedScroll, setInvertedScroll] = useState(() => {
    const saved = localStorage.getItem(STORAGE_INVERT_SCROLL_KEY);
    return saved === null ? true : saved === 'true';
  });

  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceConnectedRef = useRef(false);
  const blobUrlsRef = useRef([]);
  const suppressWakeUntilRef = useRef(0);
  const wasPlayingRef = useRef(false);

  const enterZenMode = useCallback(() => {
    suppressWakeUntilRef.current = Date.now() + 400;
    setQueueOpen(false);
    setZenMode(true);
  }, []);

  const toggleZenMode = useCallback(() => {
    setZenMode((prev) => {
      if (prev) return false;
      suppressWakeUntilRef.current = Date.now() + 400;
      setQueueOpen(false);
      return true;
    });
  }, []);

  if (!audioRef.current && typeof window !== 'undefined') {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.crossOrigin = 'anonymous';
    audioRef.current = audio;
  }

  const pauseLocalAudio = useCallback(() => {
    const audio = audioRef.current;
    if (audio && !audio.paused) {
      audio.pause();
    }
    setLocalIsPlaying(false);
  }, []);

  // Keep refs so cross-engine mutual pause stays circular-dependency free
  const pauseSdkRef = useRef(() => {});
  const pauseEmbedRef = useRef(() => {});
  const pauseYoutubeRef = useRef(() => {});
  const onYoutubeEndedRef = useRef(() => {});
  const onYoutubeFallbackRef = useRef(() => {});

  const youtubeAudio = useYoutubeAudio({
    onEnded: () => onYoutubeEndedRef.current?.(),
    onEmbedFallback: () => onYoutubeFallbackRef.current?.(),
  });

  const spotifySdk = useSpotifySDK({
    initialVolume: isMuted ? 0 : volume,
    onBecameActive: () => {
      pauseLocalAudio();
      pauseEmbedRef.current();
      pauseYoutubeRef.current();
      setSourceMode('spotify-sdk');
    },
    onAuthComplete: () => {
      pauseLocalAudio();
      pauseEmbedRef.current();
      pauseYoutubeRef.current();
      setSourceMode('spotify-sdk');
    },
  });

  const spotifyEmbed = useSpotifyEmbed({
    active: sourceMode === 'spotify-embed',
    onBecameActive: () => {
      pauseLocalAudio();
      pauseSdkRef.current();
      pauseYoutubeRef.current();
      setSourceMode('spotify-embed');
    },
  });

  pauseSdkRef.current = spotifySdk.pause;
  pauseEmbedRef.current = spotifyEmbed.pauseEmbed;
  pauseYoutubeRef.current = youtubeAudio.pause;

  const switchSourceMode = useCallback(
    (nextMode) => {
      if (nextMode === sourceModeRef.current) return;
      if (nextMode === 'local') {
        spotifySdk.pause();
        spotifyEmbed.pauseEmbed();
        youtubeAudio.pause();
      } else if (nextMode === 'youtube') {
        pauseLocalAudio();
        spotifySdk.pause();
        spotifyEmbed.pauseEmbed();
      } else if (nextMode === 'spotify-sdk') {
        pauseLocalAudio();
        spotifyEmbed.pauseEmbed();
        youtubeAudio.pause();
      } else if (nextMode === 'spotify-embed') {
        pauseLocalAudio();
        spotifySdk.pause();
        youtubeAudio.pause();
      }
      setSourceMode(nextMode);
    },
    [pauseLocalAudio, spotifySdk, spotifyEmbed, youtubeAudio]
  );

  const toggleInvertedScroll = useCallback(() => {
    setInvertedScroll((prev) => {
      const next = !prev;
      localStorage.setItem(STORAGE_INVERT_SCROLL_KEY, String(next));
      return next;
    });
  }, []);

  useEffect(() => {
    let active = true;
    loadPersistedCustomTracks().then((saved) => {
      if (!active || saved.length === 0) return;
      saved.forEach((s) => blobUrlsRef.current.push(s.audioSrc));
      setTracks((prev) => {
        const existingIds = new Set(prev.map((t) => t.id));
        const fresh = saved.filter((s) => !existingIds.has(s.id));
        return [...fresh, ...prev];
      });
    });
    return () => {
      active = false;
      blobUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      blobUrlsRef.current = [];
    };
  }, []);

  const filteredTracks = useMemo(() => {
    if (activePlaylistId === 'all') return tracks;
    const subset = tracks.filter((t) => t.playlist === activePlaylistId);
    return subset.length > 0 ? subset : tracks;
  }, [tracks, activePlaylistId]);

  const currentTrackIndex = useMemo(() => {
    const idx = filteredTracks.findIndex((t) => t.id === currentTrackId);
    return idx >= 0 ? idx : 0;
  }, [filteredTracks, currentTrackId]);

  const localCurrentTrack = filteredTracks[currentTrackIndex] || tracks[0];

  const initAnalyser = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || sourceConnectedRef.current) return;

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContextClass();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      if (!analyserRef.current) {
        const analyser = audioCtxRef.current.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.82;
        const source = audioCtxRef.current.createMediaElementSource(audio);
        source.connect(analyser);
        analyser.connect(audioCtxRef.current.destination);
        analyserRef.current = analyser;
        sourceConnectedRef.current = true;
      }
    } catch {
      // Safe fallback when Web Audio API is unavailable
    }
  }, []);

  // Load selected local track into HTML5 Audio element
  useEffect(() => {
    if (sourceMode !== 'local') return;
    const audio = audioRef.current;
    if (!audio || !localCurrentTrack?.audioSrc) return;

    const targetSrc = new URL(localCurrentTrack.audioSrc, window.location.origin).href;
    if (audio.src !== targetSrc) {
      setLocalAudioError(null);
      setLocalCurrentTime(0);
      setLocalDuration(0);
      audio.src = localCurrentTrack.audioSrc;
      audio.load();
      if (localIsPlaying) {
        setLocalIsBuffering(true);
        audio
          .play()
          .then(() => {
            setLocalIsBuffering(false);
          })
          .catch(() => {
            setLocalIsBuffering(false);
            setLocalIsPlaying(false);
          });
      }
    }
  }, [sourceMode, localCurrentTrack, localIsPlaying]);

  // Keep HTML5 Audio, Spotify SDK, and YouTube Audio volume synchronized
  useEffect(() => {
    const effective = isMuted ? 0 : volume;
    if (audioRef.current) {
      audioRef.current.volume = effective;
    }
    spotifySdk.setVolume(effective);
    youtubeAudio.setVolumeLevel(effective, isMuted);
    localStorage.setItem(STORAGE_VOLUME_KEY, String(volume));
  }, [volume, isMuted, spotifySdk.setVolume, youtubeAudio.setVolumeLevel]);

  const handleTrackEnd = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (localRepeatMode === 'one') {
      audio.currentTime = 0;
      audio.play().catch(() => {});
      return;
    }

    if (filteredTracks.length === 0) return;

    if (localShuffle && filteredTracks.length > 1) {
      let nextIdx = currentTrackIndex;
      while (nextIdx === currentTrackIndex) {
        nextIdx = Math.floor(Math.random() * filteredTracks.length);
      }
      setCurrentTrackId(filteredTracks[nextIdx].id);
      setLocalIsPlaying(true);
      return;
    }

    const isLast = currentTrackIndex >= filteredTracks.length - 1;
    if (isLast && localRepeatMode === 'off') {
      setLocalIsPlaying(false);
      setLocalCurrentTime(0);
      return;
    }

    const nextIdx = (currentTrackIndex + 1) % filteredTracks.length;
    setCurrentTrackId(filteredTracks[nextIdx].id);
    setLocalIsPlaying(true);
  }, [localRepeatMode, filteredTracks, localShuffle, currentTrackIndex]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setLocalCurrentTime(audio.currentTime || 0);
    const onLoadedMetadata = () => setLocalDuration(audio.duration || 0);
    const onWaiting = () => setLocalIsBuffering(true);
    const onCanPlay = () => setLocalIsBuffering(false);
    const onPlaying = () => {
      setLocalIsBuffering(false);
      setLocalIsPlaying(true);
    };
    const onPause = () => setLocalIsPlaying(false);
    const onError = () => {
      setLocalIsBuffering(false);
      setLocalIsPlaying(false);
      setLocalAudioError('Unable to load audio file. Check musicConfig.js path.');
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', handleTrackEnd);
    audio.addEventListener('error', onError);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', handleTrackEnd);
      audio.removeEventListener('error', onError);
    };
  }, [handleTrackEnd]);

  const startTrackAudio = useCallback(
    async (target) => {
      if (!target) return;
      spotifySdk.pause();
      spotifyEmbed.pauseEmbed();
      setCurrentTrackId(target.id);
      enterZenMode();

      if (target.youtubeId && !target.isCustom) {
        pauseLocalAudio();
        setSourceMode('youtube');
        const effective = isMuted ? 0 : volume;
        const ok = await youtubeAudio.loadAndPlay({
          videoId: target.youtubeId,
          fallbackVideoId: target.fallbackYoutubeId,
          volume: effective,
          muted: isMuted,
        });
        if (ok) return;
      }

      youtubeAudio.pause();
      setSourceMode('local');
      setLocalIsPlaying(true);
      initAnalyser();
      if (audioCtxRef.current?.state === 'suspended') {
        await audioCtxRef.current.resume().catch(() => {});
      }
      if (sourceModeRef.current === 'youtube') {
        youtubeAudio.seekTo(seconds);
        return;
      }

      const audio = audioRef.current;
      if (audio && target.audioSrc) {
        setLocalAudioError(null);
        setLocalIsBuffering(true);
        const targetSrc = new URL(target.audioSrc, window.location.origin).href;
        if (audio.src !== targetSrc) {
          audio.src = target.audioSrc;
          audio.load();
        }
        audio
          .play()
          .then(() => {
            setLocalIsPlaying(true);
            setLocalIsBuffering(false);
          })
          .catch(() => {
            setLocalIsPlaying(false);
            setLocalIsBuffering(false);
          });
      }
    },
    [spotifySdk, spotifyEmbed, pauseLocalAudio, youtubeAudio, volume, isMuted, initAnalyser, enterZenMode]
  );

  onYoutubeFallbackRef.current = () => {
    const target = localCurrentTrack;
    if (!target?.audioSrc) return;
    setSourceMode('local');
    const audio = audioRef.current;
    if (audio) {
      audio.src = target.audioSrc;
      audio.load();
      audio.play().catch(() => setLocalIsPlaying(false));
    }
  };

  onYoutubeEndedRef.current = () => {
    if (localRepeatMode === 'one') {
      youtubeAudio.seekTo(0);
      youtubeAudio.togglePlay();
      return;
    }
    if (filteredTracks.length === 0) return;
    const isLast = currentTrackIndex >= filteredTracks.length - 1;
    if (isLast && localRepeatMode === 'off') return;
    const nextIdx = (currentTrackIndex + 1) % filteredTracks.length;
    startTrackAudio(filteredTracks[nextIdx]);
  };

  const togglePlay = useCallback(async () => {
    if (sourceModeRef.current === 'spotify-sdk') {
      await spotifySdk.togglePlay();
      return;
    }
    if (sourceModeRef.current === 'spotify-embed') {
      spotifyEmbed.toggleEmbedPlay();
      return;
    }
    if (sourceModeRef.current === 'youtube') {
      youtubeAudio.togglePlay();
      return;
    }

    if (localCurrentTrack?.youtubeId && !localCurrentTrack?.isCustom && (!audioRef.current?.currentTime || audioRef.current?.paused)) {
      await startTrackAudio(localCurrentTrack);
      return;
    }

    const audio = audioRef.current;
    if (!audio || !localCurrentTrack) return;

    initAnalyser();
    if (audioCtxRef.current?.state === 'suspended') {
      await audioCtxRef.current.resume().catch(() => {});
    }

    if (audio.paused) {
      spotifySdk.pause();
      spotifyEmbed.pauseEmbed();
      youtubeAudio.pause();
      setLocalAudioError(null);
      setLocalIsBuffering(true);
      suppressWakeUntilRef.current = Date.now() + 400;
      try {
        await audio.play();
        setLocalIsPlaying(true);
      } catch {
        setLocalAudioError('Click play to start audio playback in this browser.');
        setLocalIsPlaying(false);
      } finally {
        setLocalIsBuffering(false);
      }
    } else {
      audio.pause();
      setLocalIsPlaying(false);
    }
  }, [localCurrentTrack, initAnalyser, spotifySdk, spotifyEmbed, youtubeAudio, startTrackAudio]);

  const playTrack = useCallback(
    async (trackId) => {
      if ((sourceModeRef.current === 'local' || sourceModeRef.current === 'youtube') && trackId === localCurrentTrack?.id) {
        await togglePlay();
        return;
      }
      const target = tracks.find((t) => t.id === trackId);
      if (target) {
        await startTrackAudio(target);
      }
    },
    [localCurrentTrack, tracks, togglePlay, startTrackAudio]
  );

  const startDevotionalLotusPlayback = useCallback(() => {
    const devotionalTracks = tracks.filter(
      (t) => t.playlist === 'devotional-lotus' || t.scene === 'lantern-lotus'
    );
    setActivePlaylistId('devotional-lotus');
    setLocalRepeatMode((prev) => (prev === 'off' ? 'all' : prev));

    if (devotionalTracks.length === 0) return;

    const alreadyInDevotional =
      localCurrentTrack &&
      (localCurrentTrack.playlist === 'devotional-lotus' || localCurrentTrack.scene === 'lantern-lotus');
    const target = alreadyInDevotional ? localCurrentTrack : devotionalTracks[0];
    startTrackAudio(target);
  }, [tracks, localCurrentTrack, startTrackAudio]);

  const setBackgroundMode = useCallback(
    (mode) => {
      setBackgroundModeState(mode);
      localStorage.setItem(STORAGE_BG_KEY, mode);
      if (mode === 'lantern-lotus') {
        startDevotionalLotusPlayback();
      }
    },
    [startDevotionalLotusPlayback]
  );

  const playEnigmaChildInUs = useCallback(async () => {
    setBackgroundModeState('lantern-lotus');
    localStorage.setItem(STORAGE_BG_KEY, 'lantern-lotus');
    setActivePlaylistId('devotional-lotus');

    if (spotifySdk.isAuthenticated && spotifySdk.isPremium && spotifySdk.deviceId) {
      pauseLocalAudio();
      youtubeAudio.pause();
      spotifyEmbed.pauseEmbed();
      const started = await spotifySdk.playUris(['spotify:track:6bl2cA03RSC3uodBpq66Jt']);
      if (started) return;
    }

    const enigmaTrack = tracks.find((t) => t.id === 'lotus-child-in-us') || tracks[0];
    if (enigmaTrack) {
      await startTrackAudio(enigmaTrack);
    }
  }, [tracks, spotifySdk, pauseLocalAudio, youtubeAudio, spotifyEmbed, startTrackAudio]);

  const nextTrack = useCallback(() => {
    if (sourceModeRef.current === 'spotify-sdk') {
      spotifySdk.nextTrack();
      return;
    }
    if (sourceModeRef.current === 'spotify-embed') {
      const list = spotifyEmbed.allEmbeds;
      const idx = list.findIndex((p) => p.uri === spotifyEmbed.activeEmbed?.uri);
      const next = list[(idx + 1 + list.length) % list.length];
      if (next) spotifyEmbed.selectEmbed(next);
      return;
    }

    if (filteredTracks.length === 0) return;
    initAnalyser();
    if (localShuffle && filteredTracks.length > 1) {
      let nextIdx = currentTrackIndex;
      while (nextIdx === currentTrackIndex) {
        nextIdx = Math.floor(Math.random() * filteredTracks.length);
      }
      playTrack(filteredTracks[nextIdx].id);
      return;
    }
    const nextIdx = (currentTrackIndex + 1) % filteredTracks.length;
    playTrack(filteredTracks[nextIdx].id);
  }, [filteredTracks, localShuffle, currentTrackIndex, playTrack, initAnalyser, spotifySdk, spotifyEmbed]);

  const prevTrack = useCallback(() => {
    if (sourceModeRef.current === 'spotify-sdk') {
      spotifySdk.prevTrack();
      return;
    }
    if (sourceModeRef.current === 'spotify-embed') {
      const list = spotifyEmbed.allEmbeds;
      const idx = list.findIndex((p) => p.uri === spotifyEmbed.activeEmbed?.uri);
      const prev = list[(idx - 1 + list.length) % list.length];
      if (prev) spotifyEmbed.selectEmbed(prev);
      return;
    }

    if (sourceModeRef.current === 'youtube' && youtubeAudio.ytPosition > 3) {
      youtubeAudio.seekTo(0);
      return;
    }

    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setLocalCurrentTime(0);
      return;
    }
    if (filteredTracks.length === 0) return;
    const prevIdx = (currentTrackIndex - 1 + filteredTracks.length) % filteredTracks.length;
    playTrack(filteredTracks[prevIdx].id);
  }, [filteredTracks, currentTrackIndex, playTrack, spotifySdk, spotifyEmbed, youtubeAudio]);

  const seekTo = useCallback(
    (seconds) => {
      if (!Number.isFinite(seconds)) return;
      if (sourceModeRef.current === 'spotify-sdk') {
        spotifySdk.seekTo(seconds);
        return;
      }
      if (sourceModeRef.current === 'spotify-embed') {
        spotifyEmbed.seekEmbed(seconds);
        return;
      }

      if (sourceModeRef.current === 'youtube') {
        youtubeAudio.seekTo(seconds);
        return;
      }

      const audio = audioRef.current;
      if (!audio) return;
      const clamped = Math.max(0, Math.min(seconds, audio.duration || 0));
      audio.currentTime = clamped;
      setLocalCurrentTime(clamped);
    },
    [spotifySdk, spotifyEmbed, youtubeAudio]
  );

  const setVolumeLevel = useCallback(
    (val) => {
      const clamped = Math.min(1, Math.max(0, val));
      setVolume(clamped);
      if (clamped > 0 && isMuted) {
        setIsMuted(false);
      }
    },
    [isMuted]
  );

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const toggleShuffle = useCallback(() => {
    if (sourceModeRef.current === 'spotify-sdk') {
      spotifySdk.toggleShuffle();
      return;
    }
    setLocalShuffle((prev) => !prev);
  }, [spotifySdk]);

  const cycleRepeat = useCallback(() => {
    if (sourceModeRef.current === 'spotify-sdk') {
      spotifySdk.cycleRepeat();
      return;
    }
    setLocalRepeatMode((prev) => {
      if (prev === 'off') return 'all';
      if (prev === 'all') return 'one';
      return 'off';
    });
  }, [spotifySdk]);

  const selectPlaylist = useCallback(
    (playlistId) => {
      setActivePlaylistId(playlistId);
      const nextList =
        playlistId === 'all' ? tracks : tracks.filter((t) => t.playlist === playlistId);
      if (nextList.length > 0 && !nextList.some((t) => t.id === currentTrackId)) {
        setCurrentTrackId(nextList[0].id);
      }
    },
    [tracks, currentTrackId]
  );

  const addLocalTracks = useCallback(
    (fileList, targetPlaylistId) => {
      const files = Array.from(fileList || []).filter(
        (f) =>
          f.type.startsWith('audio/') ||
          /\.(mp3|wav|ogg|m4a|aac|flac|opus|webm)$/i.test(f.name)
      );
      if (files.length === 0) return 0;

      const resolvedTargetPlaylist =
        targetPlaylistId ||
        (backgroundMode === 'lantern-lotus' || activePlaylistId === 'devotional-lotus'
          ? 'devotional-lotus'
          : 'all');

      const presets =
        resolvedTargetPlaylist === 'devotional-lotus'
          ? [
              { cover: '/covers/starlight-protocol.svg', bg: '/backgrounds/starlight-protocol.svg', accent: '#FF9AAA', scene: 'lantern-lotus' },
            ]
          : [
              { cover: '/covers/midnight-compile.svg', bg: '/backgrounds/midnight-compile.svg', accent: '#67d4e4', scene: 'meadow-blush' },
              { cover: '/covers/starlight-protocol.svg', bg: '/backgrounds/starlight-protocol.svg', accent: '#9c7cff', scene: 'floating-meadow' },
              { cover: '/covers/horizon-zero.svg', bg: '/backgrounds/horizon-zero.svg', accent: '#f4a261', scene: 'floating-meadow' },
            ];

      const imported = files.map((file, idx) => {
        const objectUrl = URL.createObjectURL(file);
        blobUrlsRef.current.push(objectUrl);
        const preset = presets[idx % presets.length];
        const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
        return {
          id: `custom-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
          title: cleanTitle || `Custom Track ${idx + 1}`,
          artist: resolvedTargetPlaylist === 'devotional-lotus' ? 'Your Devotional Audio' : 'Your Local Audio',
          album: resolvedTargetPlaylist === 'devotional-lotus' ? 'Lantern Lotus Devotional' : 'Custom Session',
          playlist: resolvedTargetPlaylist,
          mood: resolvedTargetPlaylist === 'devotional-lotus' ? 'Devotional MP3' : 'Local File',
          accentColor: preset.accent,
          audioSrc: objectUrl,
          coverImage: preset.cover,
          backgroundImage: preset.bg,
          scene: preset.scene,
          isCustom: true,
        };
      });

      spotifySdk.pause();
      spotifyEmbed.pauseEmbed();
      youtubeAudio.pause();
      imported.forEach((item, idx) => savePersistedCustomTrack(item, files[idx]));
      setSourceMode('local');
      setTracks((prev) => [...imported, ...prev]);
      setActivePlaylistId(resolvedTargetPlaylist);

      const first = imported[0];
      if (first) {
        initAnalyser();
        setCurrentTrackId(first.id);
        setLocalIsPlaying(true);
        enterZenMode();
        if (sourceModeRef.current === 'youtube') {
        youtubeAudio.seekTo(seconds);
        return;
      }

      const audio = audioRef.current;
        if (audio) {
          setLocalAudioError(null);
          audio.src = first.audioSrc;
          audio.load();
          audio.play().catch(() => {
            setLocalIsPlaying(false);
          });
        }
      }

      return imported.length;
    },
    [initAnalyser, spotifySdk, spotifyEmbed, enterZenMode, backgroundMode, activePlaylistId]
  );

  const removeCustomTrack = useCallback(
    (trackId) => {
      deletePersistedCustomTrack(trackId);
      setTracks((prev) => {
        const target = prev.find((t) => t.id === trackId);
        if (target?.isCustom && target.audioSrc?.startsWith('blob:')) {
          URL.revokeObjectURL(target.audioSrc);
        }
        const next = prev.filter((t) => t.id !== trackId);
        if (trackId === currentTrackId && next.length > 0) {
          setCurrentTrackId(next[0].id);
        }
        return next;
      });
    },
    [currentTrackId]
  );

  // Unified display values synchronized to active playback source
  const currentTrack = useMemo(() => {
    if (sourceMode === 'spotify-sdk') {
      if (spotifySdk.sdkCurrentTrack) {
        return {
          ...localCurrentTrack,
          ...spotifySdk.sdkCurrentTrack,
          scene: localCurrentTrack?.scene || 'meadow-blush',
          backgroundImage: localCurrentTrack?.backgroundImage,
        };
      }
      if (spotifySdk.selectedPlaylist) {
        return {
          ...localCurrentTrack,
          id: spotifySdk.selectedPlaylist.id,
          title: spotifySdk.selectedPlaylist.name,
          artist: spotifySdk.selectedPlaylist.owner || 'Spotify Playlist',
          album: 'Spotify Connect Deck',
          coverImage: spotifySdk.selectedPlaylist.image || localCurrentTrack?.coverImage,
          mood: spotifySdk.sdkReady ? 'Spotify SDK Ready' : 'Connecting Device',
          accentColor: '#1ed760',
        };
      }
    }

    if (sourceMode === 'spotify-embed') {
      return {
        ...localCurrentTrack,
        id: spotifyEmbed.activeEmbed?.id || 'spotify-embed',
        title: spotifyEmbed.activeEmbed?.name || 'Spotify Embed Session',
        artist: 'Spotify Playlist Player',
        album: spotifyEmbed.activeEmbed?.mood || 'Public Embed',
        mood: 'Spotify Embed',
        accentColor: '#1ed760',
      };
    }

    return localCurrentTrack;
  }, [sourceMode, localCurrentTrack, spotifySdk.sdkCurrentTrack, spotifySdk.selectedPlaylist, spotifySdk.sdkReady, spotifyEmbed.activeEmbed]);

  const isPlaying =
    sourceMode === 'spotify-sdk'
      ? spotifySdk.sdkPlaying
      : sourceMode === 'spotify-embed'
        ? spotifyEmbed.embedPlaying
        : sourceMode === 'youtube'
          ? youtubeAudio.ytPlaying
          : localIsPlaying;

  const isBuffering =
    sourceMode === 'spotify-sdk'
      ? spotifySdk.sdkBuffering || spotifySdk.connecting
      : sourceMode === 'spotify-embed'
        ? spotifyEmbed.embedBuffering
        : sourceMode === 'youtube'
          ? youtubeAudio.ytBuffering
          : localIsBuffering;

  const currentTime =
    sourceMode === 'spotify-sdk'
      ? spotifySdk.sdkPosition
      : sourceMode === 'spotify-embed'
        ? spotifyEmbed.embedPosition
        : sourceMode === 'youtube'
          ? youtubeAudio.ytPosition
          : localCurrentTime;

  const duration =
    sourceMode === 'spotify-sdk'
      ? spotifySdk.sdkDuration
      : sourceMode === 'spotify-embed'
        ? spotifyEmbed.embedDuration
        : sourceMode === 'youtube'
          ? youtubeAudio.ytDuration
          : localDuration;

  const audioError =
    sourceMode === 'spotify-sdk'
      ? spotifySdk.sdkError
      : sourceMode === 'spotify-embed'
        ? spotifyEmbed.embedError
        : sourceMode === 'youtube'
          ? youtubeAudio.ytError
          : localAudioError;

  const isShuffle = sourceMode === 'spotify-sdk' ? spotifySdk.sdkShuffle : localShuffle;
  const repeatMode = sourceMode === 'spotify-sdk' ? spotifySdk.sdkRepeatMode : localRepeatMode;

  // Auto-hide all UI components whenever a song starts playing
  useEffect(() => {
    const prev = wasPlayingRef.current;
    wasPlayingRef.current = isPlaying;
    if (!prev && isPlaying) {
      enterZenMode();
    }
  }, [isPlaying, enterZenMode]);

  // Keep UI hidden until the user touches, clicks, or presses a key on the screen
  useEffect(() => {
    if (!zenMode) return undefined;

    const handleWake = (event) => {
      if (Date.now() < suppressWakeUntilRef.current) return;
      if (event.type === 'keydown' && event.key?.toLowerCase() === 'z') return;
      setZenMode(false);
    };

    window.addEventListener('pointerdown', handleWake, { capture: true, passive: true });
    window.addEventListener('touchstart', handleWake, { capture: true, passive: true });
    window.addEventListener('keydown', handleWake, { capture: true });

    return () => {
      window.removeEventListener('pointerdown', handleWake, { capture: true });
      window.removeEventListener('touchstart', handleWake, { capture: true });
      window.removeEventListener('keydown', handleWake, { capture: true });
    };
  }, [zenMode]);

  const value = {
    sourceMode,
    switchSourceMode,
    spotifySdk,
    spotifyEmbed,
    youtubeAudio,
    tracks,
    playlists,
    filteredTracks,
    activePlaylistId,
    currentTrack,
    currentTrackIndex,
    isPlaying,
    isBuffering,
    audioError,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    repeatMode,
    zenMode,
    queueOpen,
    backgroundMode,
    selectedPictureDiscId,
    invertedScroll,
    analyserRef: sourceMode === 'local' ? analyserRef : { current: null },
    togglePlay,
    playTrack,
    nextTrack,
    prevTrack,
    seekTo,
    setVolumeLevel,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    selectPlaylist,
    setZenMode,
    enterZenMode,
    toggleZenMode,
    setQueueOpen,
    setBackgroundMode,
    setSelectedPictureDiscId,
    playEnigmaChildInUs,
    startDevotionalLotusPlayback,
    toggleInvertedScroll,
    addLocalTracks,
    removeCustomTrack,
  };

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) {
    throw new Error('useMusic must be used inside MusicProvider');
  }
  return ctx;
}
