import { useMusic } from '../../context/MusicContext';

/**
 * Off-screen non-hidden YouTube IFrame Player host required by browsers
 * so full-track official YouTube audio streams cleanly without display:none suppression.
 */
export default function YoutubeAudioHost() {
  const { youtubeAudio } = useMusic();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed bottom-2 right-2 -z-10 h-[124px] w-[220px] overflow-hidden opacity-[0.001]"
    >
      <div ref={youtubeAudio?.setHostNode} className="h-full w-full" />
    </div>
  );
}
