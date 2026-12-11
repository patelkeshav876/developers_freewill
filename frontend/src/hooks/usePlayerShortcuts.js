import { useEffect } from 'react';
import { useMusic } from '../context/MusicContext';

/**
 * Global keyboard shortcuts for music listening without stealing focus from forms.
 */
export function usePlayerShortcuts() {
  const {
    togglePlay,
    nextTrack,
    prevTrack,
    seekTo,
    currentTime,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    setZenMode,
  } = useMusic();

  useEffect(() => {
    const onKeyDown = (event) => {
      const tag = event.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || event.target?.isContentEditable) {
        return;
      }

      if (event.code === 'Space') {
        event.preventDefault();
        togglePlay();
      } else if (event.code === 'ArrowRight' && event.shiftKey) {
        event.preventDefault();
        nextTrack();
      } else if (event.code === 'ArrowLeft' && event.shiftKey) {
        event.preventDefault();
        prevTrack();
      } else if (event.code === 'ArrowRight') {
        seekTo(currentTime + 5);
      } else if (event.code === 'ArrowLeft') {
        seekTo(currentTime - 5);
      } else if (event.key.toLowerCase() === 'm') {
        toggleMute();
      } else if (event.key.toLowerCase() === 's') {
        toggleShuffle();
      } else if (event.key.toLowerCase() === 'r') {
        cycleRepeat();
      } else if (event.key.toLowerCase() === 'z') {
        setZenMode((prev) => !prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    togglePlay,
    nextTrack,
    prevTrack,
    seekTo,
    currentTime,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    setZenMode,
  ]);
}
