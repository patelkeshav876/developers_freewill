import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FolderCode, Headphones, Keyboard, Layers } from 'lucide-react';
import AboutSection from '../components/community/AboutSection';

const SHORTCUTS = [
  { key: 'Space', desc: 'Play or pause the active session' },
  { key: 'Shift + ← / →', desc: 'Jump to previous or next track' },
  { key: '← / →', desc: 'Seek backward or forward by 5 seconds' },
  { key: 'M', desc: 'Mute or unmute audio output' },
  { key: 'S / R', desc: 'Toggle shuffle or cycle repeat mode' },
  { key: 'Z', desc: 'Toggle distraction-free Zen Mode' },
];

export default function AboutPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pointer-events-auto relative z-10 min-h-screen bg-obsidian/70 pb-28"
    >
      <AboutSection standalone />

      <section className="px-4 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-2">
          {/* Customizing Local Audio & Backgrounds */}
          <div className="rounded-3xl glass-panel p-7 sm:p-9">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                <FolderCode className="h-5 w-5 text-auracyan" />
              </div>
              <h2 className="font-display text-2xl font-bold text-white">
                Add Your Own Music &amp; Visuals
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-silvermist">
              FreeWill is built to play your own original, licensed, or authorized audio files
              without external paid music APIs.
            </p>
            <ul className="mt-5 space-y-3 text-sm text-ivory/90">
              <li className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                <Headphones className="mt-0.5 h-4 w-4 shrink-0 text-auracyan" />
                <span>
                  Place audio tracks (<code className="text-auracyan">.mp3</code>,{' '}
                  <code className="text-auracyan">.wav</code>,{' '}
                  <code className="text-auracyan">.ogg</code>) in{' '}
                  <code className="text-white">frontend/public/music/</code> and list them in{' '}
                  <code className="text-white">frontend/src/data/musicConfig.js</code>.
                </span>
              </li>
              <li className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                <Layers className="mt-0.5 h-4 w-4 shrink-0 text-auraviolet" />
                <span>
                  Drop HD background imagery into{' '}
                  <code className="text-white">frontend/public/backgrounds/</code> or customize{' '}
                  <code className="text-white">frontend/src/backgrounds/CustomBackgroundLayer.jsx</code>.
                </span>
              </li>
            </ul>
          </div>

          {/* Keyboard Controls */}
          <div className="rounded-3xl glass-panel p-7 sm:p-9">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                <Keyboard className="h-5 w-5 text-auragold" />
              </div>
              <h2 className="font-display text-2xl font-bold text-white">
                Keyboard Shortcuts
              </h2>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {SHORTCUTS.map((item) => (
                <div
                  key={item.key}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-3.5"
                >
                  <kbd className="w-fit rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-xs text-white">
                    {item.key}
                  </kbd>
                  <p className="mt-2 text-xs text-silvermist">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/music"
                className="rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-obsidian transition hover:bg-ivory"
              >
                Open Music Stage
              </Link>
              <Link
                to="/explore"
                className="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                Explore Community
              </Link>
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
