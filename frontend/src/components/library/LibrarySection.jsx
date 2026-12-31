import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Sparkles } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { LIBRARY_BOOKS } from '../../data/libraryBooks';
import BookshelfCoverFlip from './BookshelfCoverFlip';
import BookTheaterModal from './BookTheaterModal';

export default function LibrarySection({ standalone = false }) {
  const { isLight } = useTheme();
  const [activeBookIndex, setActiveBookIndex] = useState(null);

  const activeBook = activeBookIndex !== null ? LIBRARY_BOOKS[activeBookIndex] : null;

  const prevBook = () => {
    setActiveBookIndex((idx) =>
      idx === null ? 0 : (idx - 1 + LIBRARY_BOOKS.length) % LIBRARY_BOOKS.length
    );
  };

  const nextBook = () => {
    setActiveBookIndex((idx) => (idx === null ? 0 : (idx + 1) % LIBRARY_BOOKS.length));
  };

  return (
    <section
      id="freewill-library"
      className={`relative z-10 px-4 sm:px-8 ${
        standalone
          ? `pb-28 pt-14 sm:pt-16 ${isLight ? 'bg-offwhite/92 halftone-paper text-ink' : ''}`
          : 'py-24 sm:py-32'
      }`}
    >
      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <span
              className={`font-mono text-[10px] uppercase tracking-[0.22em] ${
                isLight ? 'font-bold text-cobalt' : 'text-ivory/60'
              }`}
            >
              02 // Reading Room
            </span>
            <h2
              className={`mt-2 text-3xl font-bold uppercase leading-[0.95] tracking-tight sm:text-5xl ${
                isLight ? 'font-poster text-ink' : 'font-display text-white'
              }`}
            >
              The Reader&apos;s{' '}
              <span
                className={`font-normal italic lowercase ${
                  isLight ? 'font-editorial font-bold text-tangerine' : 'font-serif'
                }`}
              >
                library.
              </span>
            </h2>
            <p
              className={`mt-3 max-w-xl text-xs leading-relaxed sm:text-sm ${
                isLight ? 'font-medium text-ink/80' : 'text-ivory/75'
              }`}
            >
              Hover across the bookshelf to flip covers in 3D, open every page of any volume, and
              watch custom 3D book characters act and explain each page live.
            </p>
          </div>

          {!standalone && (
            <Link
              to="/library"
              className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-wider transition ${
                isLight
                  ? 'border-2 border-ink bg-butter font-bold text-ink shadow-[3px_3px_0px_#171717] hover:bg-cream'
                  : 'solid-pill text-white hover:border-white/40'
              }`}
            >
              <BookOpen className={`h-3.5 w-3.5 ${isLight ? 'text-cherry' : 'text-auragold'}`} />
              <span>Open Full Library</span>
            </Link>
          )}
        </motion.div>

        {/* Interactive 3D Bookshelf Cover Flip Stage */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65 }}
          className="mt-10 overflow-hidden rounded-[2.5rem] liquid-glass p-2 sm:p-4"
        >
          <div
            className={`relative h-[380px] w-full overflow-hidden rounded-[2rem] sm:h-[480px] lg:h-[560px] ${
              isLight
                ? 'border-2 border-ink bg-cream halftone-paper'
                : 'bg-[#07080c]'
            }`}
          >
            <BookshelfCoverFlip
              books={LIBRARY_BOOKS}
              monogram="F"
              label="FreeWill Press"
              imageFit="window"
              size={440}
              spineWidth={14}
              speed={50}
              onSelectBook={(_book, idx) => setActiveBookIndex(idx)}
              style={{
                width: '100%',
                height: '100%',
                minWidth: 0,
                minHeight: 0,
                background: 'transparent',
              }}
            />
            <div
              className={`pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full solid-pill px-4 py-1 text-[11px] font-mono ${
                isLight ? 'font-bold text-ink' : 'text-ivory/85'
              }`}
            >
              Hover spines to flip • Click any book to read
            </div>
          </div>
        </motion.div>

        {/* Quick Reader Cards below the shelf */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {LIBRARY_BOOKS.map((book, idx) => (
            <motion.button
              key={book.id}
              type="button"
              whileHover={{ y: -4 }}
              onClick={() => setActiveBookIndex(idx)}
              className={`group flex flex-col justify-between rounded-3xl p-4 text-left transition ${
                isLight
                  ? 'border-2 border-ink bg-offwhite text-ink shadow-[4px_4px_0px_#171717] hover:bg-butter'
                  : 'liquid-glass hover:border-white/35'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`h-3 w-3 rounded-full ${
                      isLight ? 'border border-ink' : 'ring-1 ring-white/40'
                    }`}
                    style={{ backgroundColor: book.spineColor }}
                  />
                  <span
                    className={`font-mono text-[10px] uppercase tracking-wider ${
                      isLight ? 'font-bold text-ink/65' : 'text-ivory/65'
                    }`}
                  >
                    {book.subtitle}
                  </span>
                </div>
                <h3
                  className={`mt-2.5 font-display text-base font-bold uppercase tracking-tight transition ${
                    isLight ? 'text-ink group-hover:text-cobalt' : 'text-white group-hover:text-auragold'
                  }`}
                >
                  {book.title}
                </h3>
                <p className={`mt-1 text-xs ${isLight ? 'text-ink/75' : 'text-ivory/70'}`}>
                  {book.label} · Actor: {book.character?.name}
                </p>
              </div>

              <span
                className={`mt-4 inline-flex items-center gap-1 font-mono text-[11px] font-bold ${
                  isLight ? 'text-cherry' : 'font-medium text-auragold'
                }`}
              >
                <Sparkles className="h-3 w-3" />
                <span>Open Book + 3D Actor →</span>
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Interactive 3D Character Theater + Multi-Page Open Book Modal */}
      <AnimatePresence>
        {activeBook && (
          <BookTheaterModal
            book={activeBook}
            onClose={() => setActiveBookIndex(null)}
            onPrevBook={prevBook}
            onNextBook={nextBook}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
