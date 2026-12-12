import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpDown, LogOut, Menu, Plus, Sparkles, User, X } from 'lucide-react';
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
    <header className="pointer-events-none fixed left-0 right-0 top-0 z-50 px-4 pt-4 sm:px-8">
      <nav
        aria-label="Primary Navigation"
        className="pointer-events-auto mx-auto flex max-w-7xl items-center justify-between rounded-full liquid-glass-pill px-3 py-2 sm:px-4"
      >
        {/* Brand Logo inside Circular Glass Orb */}
        <Link to="/" className="group flex items-center gap-3 pl-1">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-full liquid-glass-lens transition-transform duration-300 group-hover:scale-105">
            <span
              className={`h-2.5 w-2.5 rounded-full transition-transform ${
                isPlaying ? 'scale-110 animate-pulse' : ''
              }`}
              style={{
                backgroundColor: isSpotify ? '#1ed760' : '#f5f6f8',
                boxShadow: `0 0 18px ${isSpotify ? '#1ed760' : 'rgba(255,255,255,0.75)'}`,
              }}
            />
          </div>
          <div className="pr-1">
            <span className="font-display text-base font-bold tracking-tight text-white sm:text-lg">
              FreeWill
            </span>
            <span className="hidden xl:block text-[9px] font-mono uppercase tracking-[0.22em] text-ivory/70">
              Liquid Studio
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links with Raised Liquid Glass Lens Indicator */}
        <div className="hidden md:flex items-center gap-1 rounded-full border border-white/15 bg-black/20 p-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  isActive ? 'text-white' : 'text-ivory/75 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="freewill-nav-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="liquid-glass-lens absolute inset-0 rounded-full"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-2 pr-1">
          <button
            type="button"
            onClick={toggleInvertedScroll}
            title={
              invertedScroll
                ? 'Reverse Scroll ON: Scroll up moves down, scroll down moves up'
                : 'Normal Scroll ON: Click to enable Reverse Scroll'
            }
            aria-pressed={invertedScroll}
            className={`flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition ${
              invertedScroll
                ? 'liquid-glass-lens text-auracyan'
                : 'border border-white/15 bg-white/5 text-ivory/75 hover:text-white'
            }`}
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">{invertedScroll ? 'Invert' : 'Normal'}</span>
          </button>

          <Link
            to="/submit"
            className="flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 text-xs font-medium text-white transition hover:bg-white/15"
          >
            <Plus className="h-3.5 w-3.5 text-auracyan" />
            <span>Submit</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-1.5">
              <Link
                to={`/profile/${user.username}`}
                className="flex h-9 items-center gap-2 rounded-full liquid-glass-lens px-3 text-xs font-medium text-white transition hover:scale-[1.02]"
              >
                <img
                  src={user.avatar || '/covers/midnight-compile.svg'}
                  alt={user.username}
                  className="h-5 w-5 rounded-full object-cover ring-1 ring-white/40"
                />
                <span>@{user.username}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-ivory/80 transition hover:bg-white/15 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <Link
              to="/join"
              className="flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-semibold text-obsidian shadow-[0_4px_24px_rgba(255,255,255,0.28)] transition hover:scale-[1.03] hover:bg-ivory"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Join Community</span>
            </Link>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="flex h-10 w-10 items-center justify-center rounded-full liquid-glass-lens text-white md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            className="pointer-events-auto mx-auto mt-3 max-w-7xl rounded-[2rem] liquid-glass p-4 md:hidden"
          >
            <div className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-full px-4 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'liquid-glass-lens text-white'
                        : 'text-ivory/80 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              <button
                type="button"
                onClick={toggleInvertedScroll}
                className="mt-1 flex items-center justify-between rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-ivory"
              >
                <span className="flex items-center gap-2">
                  <ArrowUpDown className="h-4 w-4 text-auracyan" />
                  <span>Reverse Scroll</span>
                </span>
                <span className="font-mono text-xs text-auracyan">
                  {invertedScroll ? 'ON' : 'OFF'}
                </span>
              </button>

              <Link
                to="/submit"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-medium text-white"
              >
                <Plus className="h-4 w-4 text-auracyan" />
                <span>Share Your Creation</span>
              </Link>

              {user ? (
                <div className="mt-2 flex items-center justify-between border-t border-white/15 pt-3">
                  <Link
                    to={`/profile/${user.username}`}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 text-sm font-medium text-white"
                  >
                    <User className="h-4 w-4 text-auracyan" />
                    <span>@{user.username}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-full bg-white/15 px-3.5 py-1.5 text-xs text-white"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  to="/join"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 flex items-center justify-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-semibold text-obsidian"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Join Community</span>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
