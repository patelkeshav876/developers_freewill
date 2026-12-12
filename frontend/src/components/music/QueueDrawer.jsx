import { AnimatePresence, motion } from 'framer-motion';
import { Disc3, X } from 'lucide-react';
import { BACKGROUND_MODES, useMusic } from '../../context/MusicContext';
import SpotifyConsole from './SpotifyConsole';

/**
 * Shared slide-over Liquid Glass drawer housing background scene selection,
 * studio audio queue/uploads, Spotify OAuth SDK playlists, and Spotify URL embedder.
 */
export default function QueueDrawer() {
  const {
    zenMode,
    queueOpen,
    backgroundMode,
    setQueueOpen,
    setBackgroundMode,
  } = useMusic();

  return (
    <AnimatePresence>
      {queueOpen && !zenMode && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQueueOpen(false)}
            className="pointer-events-auto fixed inset-0 z-50 bg-black/75"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 280, damping: 30 }}
            className="pointer-events-auto fixed bottom-3 right-3 top-3 z-50 flex w-[calc(100%-1.5rem)] max-w-md flex-col rounded-[2rem] liquid-glass p-5 sm:p-6"
            aria-label="Audio Console & Playlists"
          >
            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full solid-lens">
                  <Disc3 className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-white">Sound Console</h2>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/60">
                    Local Studio • Spotify SDK • Embed
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setQueueOpen(false)}
                aria-label="Close sound console"
                className="flex h-9 w-9 items-center justify-center rounded-full solid-lens text-ivory transition hover:border-white/50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scene Override Selector */}
            <div className="mt-4">
              <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/60">
                Visual Environment
              </p>
              <div className="flex flex-wrap gap-1.5">
                {BACKGROUND_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setBackgroundMode(m.id)}
                    className={`rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                      backgroundMode === m.id
                        ? 'solid-lens text-white'
                        : 'border-white/12 bg-[#141720] text-ivory/70 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 min-h-0 flex-1">
              <SpotifyConsole />
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
