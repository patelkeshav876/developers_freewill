import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpDown, LogOut, Menu, Plus, User, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMusic } from '../../context/MusicContext';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Music', to: '/music' },
  { label: 'Library', to: '/library' },
  { label: 'Community', to: '/community' },
  { label: 'Explore', to: '/explore' },
  { label: 'About', to: '/about' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { sourceMode, isPlaying, invertedScroll, toggleInvertedScroll } = useMusic();
  const isSpotify = sourceMode === 'spotify-sdk' || sourceMode === 'spotify-embed';
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="pointer-events-none fixed left-0 right-0 top-0 z-50 px-4 pt-3.5 sm:px-8">
      <nav
        aria-label="Primary Navigation"
        className="pointer-events-auto mx-auto flex max-w-7xl items-center justify-between rounded-full liquid-glass-pill px-4 py-1.5 sm:px-5"
      >
        {/* Minimal Brand Mark + Clean Sans Wordmark */}
        <Link to="/" className="group flex items-center gap-2.5">
          <div className="relative flex h-7 w-7 items-center justify-center rounded-full liquid-glass-lens transition-transform duration-300 group-hover:scale-105">
            <span
              className={`h-2 w-2 rounded-full transition-transform ${
                isPlaying ? 'scale-110 animate-pulse' : ''
              }`}
              style={{
                backgroundColor: isSpotify ? '#1ed760' : '#f5f6f8',
                boxShadow: `0 0 12px ${isSpotify ? '#1ed760' : 'rgba(255,255,255,0.75)'}`,
              }}
            />
          </div>
          <span className="font-sans text-[15px] font-medium tracking-tight text-white">
            FreeWill
          </span>
        </Link>

        {/* Minimal Spaced Uppercase Monospace Links */}
        <div className="hidden md:flex items-center gap-5 lg:gap-7">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1 font-mono text-[10.5px] uppercase tracking-[0.2em] transition ${
                  isActive ? 'text-white' : 'text-ivory/65 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="freewill-nav-underline"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute -bottom-0.5 left-1/2 h-[2px] w-3 -translate-x-1/2 rounded-full bg-white"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Right Compact Actions */}
        <div className="hidden md:flex items-center gap-2">
          <button
            type="button"
            onClick={toggleInvertedScroll}
            title={
              invertedScroll
                ? 'Reverse Scroll ON: Scroll up moves down, scroll down moves up'
                : 'Normal Scroll ON: Click to enable Reverse Scroll'
            }
            aria-pressed={invertedScroll}
            className={`flex h-7 items-center gap-1 rounded-full px-2.5 font-mono text-[10px] uppercase tracking-wider transition ${
              invertedScroll
                ? 'liquid-glass-lens text-white'
                : 'border border-white/15 bg-white/5 text-ivory/70 hover:text-white'
            }`}
          >
            <ArrowUpDown className="h-3 w-3" />
            <span className="hidden lg:inline">{invertedScroll ? 'Inv' : 'Std'}</span>
          </button>

          <Link
            to="/submit"
            className="flex h-7 items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 font-mono text-[10px] uppercase tracking-wider text-white transition hover:bg-white/20"
          >
            <Plus className="h-3 w-3" />
            <span>Submit</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-1.5">
              <Link
                to={`/profile/${user.username}`}
                className="flex h-7 items-center gap-1.5 rounded-full liquid-glass-lens px-2.5 font-mono text-[10px] text-white transition hover:scale-[1.02]"
              >
                <img
                  src={user.avatar || '/covers/midnight-compile.svg'}
                  alt={user.username}
                  className="h-4 w-4 rounded-full object-cover"
                />
                <span>@{user.username}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/5 text-ivory/75 transition hover:bg-white/15 hover:text-white"
              >
                <LogOut className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <Link
              to="/join"
              className="flex h-7 items-center rounded-full bg-white px-3 font-mono text-[10px] font-semibold uppercase tracking-wider text-obsidian transition hover:bg-ivory"
            >
              Join
            </Link>
          )}
        </div>

        {/* Minimalist Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="flex h-8 w-8 items-center justify-center rounded-full text-white transition hover:bg-white/10 md:hidden"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" strokeWidth={1.6} />
          ) : (
            <Menu className="h-4 w-4" strokeWidth={1.6} />
          )}
        </button>
      </nav>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto mx-auto mt-2.5 max-w-7xl rounded-3xl liquid-glass p-4 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-full px-4 py-2 font-mono text-xs uppercase tracking-[0.18em] transition ${
                      isActive
                        ? 'solid-lens text-white'
                        : 'text-ivory/75 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              <button
                type="button"
                onClick={toggleInvertedScroll}
                className="mt-1 flex items-center justify-between rounded-full border border-white/15 bg-white/5 px-4 py-2 font-mono text-xs uppercase tracking-wider text-ivory"
              >
                <span className="flex items-center gap-2">
                  <ArrowUpDown className="h-3.5 w-3.5" />
                  <span>Reverse Scroll</span>
                </span>
                <span>{invertedScroll ? 'ON' : 'OFF'}</span>
              </button>

              <Link
                to="/submit"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 font-mono text-xs uppercase tracking-wider text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Share Your Creation</span>
              </Link>

              {user ? (
                <div className="mt-2 flex items-center justify-between border-t border-white/15 pt-3">
                  <Link
                    to={`/profile/${user.username}`}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 font-mono text-xs text-white"
                  >
                    <User className="h-3.5 w-3.5" />
                    <span>@{user.username}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-full bg-white/15 px-3 py-1 font-mono text-[11px] text-white"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  to="/join"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 flex items-center justify-center rounded-full bg-white px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-obsidian"
                >
                  Join Community
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
