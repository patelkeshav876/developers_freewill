import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Music } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pointer-events-auto relative z-10 flex min-h-screen items-center justify-center bg-obsidian/75 px-4 pt-24"
    >
      <div className="max-w-md rounded-3xl glass-panel-strong p-8 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-auracyan">404 • Lost Signal</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-white">Page Not Found</h1>
        <p className="mt-2 text-sm text-silvermist">
          This corner of FreeWill hasn&apos;t been composed yet. Return to the music or explore
          community creations.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-obsidian"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Back Home</span>
          </Link>
          <Link
            to="/music"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white"
          >
            <Music className="h-3.5 w-3.5" />
            <span>Open Music</span>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
