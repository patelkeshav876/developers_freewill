import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { MUSIC_PLAYLISTS, MUSIC_TRACKS } from '../data/musicConfig';

const MusicContext = createContext(null);

const STORAGE_VOLUME_KEY = 'freewill_player_volume';
const STORAGE_BG_KEY = 'freewill_background_mode';

export const BACKGROUND_MODES = [
  { id: 'auto', label: 'Auto (Track Sync)' },
  { id: 'meadow-blush', label: 'Sunset Meadow 3D' },
  { id: 'floating-meadow', label: 'Floating Glade 3D' },
  { id: 'artwork', label: 'HD Artwork' },
];

export function MusicProvider({ children }) {
  const [tracks, setTracks] = useState(MUSIC_TRACKS);
  const [playlists] = useState(MUSIC_PLAYLISTS);
  const [activePlaylistId, setActivePlaylistId] = useState('all');
  const [currentTrackId, setCurrentTrackId] = useState(MUSIC_TRACKS[0]?.id || null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [audioError, setAudioError] = useState(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [volume, setVolume] = useState(() => {
    const saved = localStorage.getItem(STORAGE_VOLUME_KEY);
    const parsed = saved !== null ? parseFloat(saved) : 0.78;
    return Number.isFinite(parsed) ? Math.min(1, Math.max(0, parsed)) : 0.78;
  });
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState('all'); // 'off' | 'all' | 'one'
  const [zenMode, setZenMode] = useState(false);
  const [backgroundMode, setBackgroundModeState] = useState(() => {
    return localStorage.getItem(STORAGE_BG_KEY) || 'auto';
  });

  const setBackgroundMode = useCallback((mode) => {
    setBackgroundModeState(mode);
    localStorage.setItem(STORAGE_BG_KEY, mode);
  }, []);

  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceConnectedRef = useRef(false);
  const blobUrlsRef = useRef([]);

  useEffect(() => {
    return () => {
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

  const currentTrack = filteredTracks[currentTrackIndex] || tracks[0];

  if (!audioRef.current && typeof window !== 'undefined') {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.crossOrigin = 'anonymous';
    audioRef.current = audio;
  }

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

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    const targetSrc = new URL(currentTrack.audioSrc, window.location.origin).href;
    if (audio.src !== targetSrc) {
      setAudioError(null);
      setCurrentTime(0);
      setDuration(0);
      audio.src = currentTrack.audioSrc;
      audio.load();
      if (isPlaying) {
        setIsBuffering(true);
        audio
          .play()
          .then(() => {
            setIsBuffering(false);
          })
          .catch(() => {
            setIsBuffering(false);
            setIsPlaying(false);
          });
      }
    }
  }, [currentTrack, isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : volume;
    localStorage.setItem(STORAGE_VOLUME_KEY, String(volume));
  }, [volume, isMuted]);

  const handleTrackEnd = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (repeatMode === 'one') {
      audio.currentTime = 0;
      audio.play().catch(() => {});
      return;
    }

    if (filteredTracks.length === 0) return;

    if (isShuffle && filteredTracks.length > 1) {
      let nextIdx = currentTrackIndex;
      while (nextIdx === currentTrackIndex) {
        nextIdx = Math.floor(Math.random() * filteredTracks.length);
      }
      setCurrentTrackId(filteredTracks[nextIdx].id);
      setIsPlaying(true);
      return;
    }

    const isLast = currentTrackIndex >= filteredTracks.length - 1;
    if (isLast && repeatMode === 'off') {
      setIsPlaying(false);
      setCurrentTime(0);
      return;
    }

    const nextIdx = (currentTrackIndex + 1) % filteredTracks.length;
    setCurrentTrackId(filteredTracks[nextIdx].id);
    setIsPlaying(true);
  }, [repeatMode, filteredTracks, isShuffle, currentTrackIndex]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoadedMetadata = () => setDuration(audio.duration || 0);
    const onWaiting = () => setIsBuffering(true);
    const onCanPlay = () => setIsBuffering(false);
    const onPlaying = () => {
      setIsBuffering(false);
      setIsPlaying(true);
    };
    const onPause = () => setIsPlaying(false);
    const onError = () => {
      setIsBuffering(false);
      setIsPlaying(false);
      setAudioError('Unable to load audio file. Check musicConfig.js path.');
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

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    initAnalyser();
    if (audioCtxRef.current?.state === 'suspended') {
      await audioCtxRef.current.resume().catch(() => {});
    }

    if (audio.paused) {
      setAudioError(null);
      setIsBuffering(true);
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setAudioError('Click play to start audio playback in this browser.');
        setIsPlaying(false);
      } finally {
        setIsBuffering(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [currentTrack, initAnalyser]);

  const playTrack = useCallback(
    async (trackId) => {
      initAnalyser();
      if (audioCtxRef.current?.state === 'suspended') {
        await audioCtxRef.current.resume().catch(() => {});
      }

      if (trackId === currentTrack?.id) {
        await togglePlay();
        return;
      }

      setCurrentTrackId(trackId);
      setIsPlaying(true);
      const audio = audioRef.current;
      const target = tracks.find((t) => t.id === trackId);
      if (audio && target) {
        setAudioError(null);
        setIsBuffering(true);
        audio.src = target.audioSrc;
        audio.load();
        audio
          .play()
          .then(() => {
            setIsPlaying(true);
            setIsBuffering(false);
          })
          .catch(() => {
            setIsBuffering(false);
          });
      }
    },
    [currentTrack, tracks, togglePlay, initAnalyser]
  );

  const nextTrack = useCallback(() => {
    if (filteredTracks.length === 0) return;
    initAnalyser();
    if (isShuffle && filteredTracks.length > 1) {
      let nextIdx = currentTrackIndex;
      while (nextIdx === currentTrackIndex) {
        nextIdx = Math.floor(Math.random() * filteredTracks.length);
      }
      playTrack(filteredTracks[nextIdx].id);
      return;
    }
    const nextIdx = (currentTrackIndex + 1) % filteredTracks.length;
    playTrack(filteredTracks[nextIdx].id);
  }, [filteredTracks, isShuffle, currentTrackIndex, playTrack, initAnalyser]);

  const prevTrack = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    if (filteredTracks.length === 0) return;
    const prevIdx = (currentTrackIndex - 1 + filteredTracks.length) % filteredTracks.length;
    playTrack(filteredTracks[prevIdx].id);
  }, [filteredTracks, currentTrackIndex, playTrack]);

  const seekTo = useCallback((seconds) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds)) return;
    const clamped = Math.max(0, Math.min(seconds, audio.duration || 0));
    audio.currentTime = clamped;
    setCurrentTime(clamped);
  }, []);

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
    setIsShuffle((prev) => !prev);
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeatMode((prev) => {
      if (prev === 'off') return 'all';
      if (prev === 'all') return 'one';
      return 'off';
    });
  }, []);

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
    (fileList) => {
      const files = Array.from(fileList || []).filter(
        (f) =>
          f.type.startsWith('audio/') ||
          /\.(mp3|wav|ogg|m4a|aac|flac|opus|webm)$/i.test(f.name)
      );
      if (files.length === 0) return 0;

      const presets = [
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
          artist: 'Your Local Audio',
          album: 'Custom Session',
          playlist: 'all',
          mood: 'Local File',
          accentColor: preset.accent,
          audioSrc: objectUrl,
          coverImage: preset.cover,
          backgroundImage: preset.bg,
          scene: preset.scene,
          isCustom: true,
        };
      });

      setTracks((prev) => [...imported, ...prev]);
      setActivePlaylistId('all');

      const first = imported[0];
      if (first) {
        initAnalyser();
        setCurrentTrackId(first.id);
        setIsPlaying(true);
        const audio = audioRef.current;
        if (audio) {
          setAudioError(null);
          audio.src = first.audioSrc;
          audio.load();
          audio.play().catch(() => {});
        }
      }

      return imported.length;
    },
    [initAnalyser]
  );

  const removeCustomTrack = useCallback(
    (trackId) => {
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

  const value = {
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
    backgroundMode,
    analyserRef,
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
    setBackgroundMode,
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
