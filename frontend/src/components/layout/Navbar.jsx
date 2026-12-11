import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LogOut, Menu, Plus, Sparkles, User, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMusic } from '../../context/MusicContext';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Music', to: '/music' },
  { label: 'Community', to: '/community' },
  { label: 'Explore', to: '/explore' },
  { label: 'About', to: '/about' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { zenMode, isPlaying, currentTrack } = useMusic();
  const navigate = useNavigate();

  if (zenMode) return null;

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="pointer-events-none fixed left-0 right-0 top-0 z-50 px-4 pt-4 sm:px-8">
      <nav
        aria-label="Primary Navigation"
        className="pointer-events-auto mx-auto flex max-w-7xl items-center justify-between rounded-2xl glass-panel px-4 py-2.5 sm:px-6"
      >
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 transition group-hover:border-auracyan/50">
            <span
              className={`h-2.5 w-2.5 rounded-full transition-transform ${
                isPlaying ? 'scale-110 animate-pulse' : ''
              }`}
              style={{
                backgroundColor: currentTrack?.accentColor || '#67d4e4',
                boxShadow: `0 0 16px ${currentTrack?.accentColor || '#67d4e4'}`,
              }}
            />
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-white">
              FreeWill
            </span>
            <span className="hidden lg:block text-[10px] font-mono uppercase tracking-[0.2em] text-silvermist/75">
              Music × Code
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-1 rounded-full bg-white/[0.03] p-1 border border-white/5">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  isActive ? 'text-white' : 'text-silvermist hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="freewill-nav-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-white/12 border border-white/15"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          <Link
            to="/submit"
            className="flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-ivory transition hover:border-white/25 hover:bg-white/10"
          >
            <Plus className="h-3.5 w-3.5 text-auracyan" />
            <span>Submit Project</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to={`/profile/${user.username}`}
                className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:border-auracyan/50"
              >
                <img
                  src={user.avatar || '/covers/midnight-compile.svg'}
                  alt={user.username}
                  className="h-5 w-5 rounded-full object-cover"
                />
                <span>@{user.username}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="rounded-full p-2 text-silvermist transition hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/join"
              className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-obsidian shadow-[0_0_24px_rgba(255,255,255,0.2)] transition hover:bg-ivory hover:scale-[1.02]"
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
          className="rounded-xl p-2 text-ivory transition hover:bg-white/10 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto mx-auto mt-2 max-w-7xl rounded-2xl glass-panel-strong p-4 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      isActive ? 'bg-white/12 text-white' : 'text-silvermist hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/submit"
                onClick={() => setMobileOpen(false)}
                className="mt-1 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm font-medium text-white"
              >
                <Plus className="h-4 w-4 text-auracyan" />
                <span>Share Your Creation</span>
              </Link>

              {user ? (
                <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-3">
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
                    className="rounded-lg bg-white/10 px-3 py-1.5 text-xs text-ivory"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  to="/join"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-obsidian"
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
