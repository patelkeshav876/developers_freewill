import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpDown, Disc3, EyeOff, LogOut, Menu, Plus, Sparkles, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMusic } from '../../context/MusicContext';
import { useTheme } from '../../context/ThemeContext';
import ThemeSwitchPill from '../common/ThemeSwitchPill';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Music', to: '/music' },
  { label: 'Library', to: '/library' },
  { label: 'Garage', to: '/garage' },
  { label: 'Community', to: '/community' },
  { label: 'Explore', to: '/explore' },
  { label: 'About', to: '/about' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, logout } = useAuth();
  const { isLight, toggleNavMode } = useTheme();
  const { sourceMode, isPlaying, invertedScroll, toggleInvertedScroll } = useMusic();
  const isSpotify = sourceMode === 'spotify-sdk' || sourceMode === 'spotify-embed';
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="pointer-events-none fixed left-0 right-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-3.5">
      <motion.nav
        aria-label="Primary Navigation"
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        className={`pointer-events-auto mx-auto flex max-w-6xl items-center justify-between rounded-full transition-all duration-300 ${
          scrolled ? 'px-3.5 py-1.5 sm:px-4' : 'px-4 py-2 sm:px-5'
        } ${
          isLight
            ? 'border-2 border-ink bg-offwhite/95 text-ink shadow-[5px_5px_0px_#171717] backdrop-blur-md'
            : 'liquid-glass-pill text-white'
        }`}
      >
        {/* Cute Dynamic Brand Emblem */}
        <Link to="/" className="group flex items-center gap-2.5">
          <motion.div
            whileHover={{ rotate: 18, scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            className={`relative flex h-8 w-8 items-center justify-center rounded-full transition ${
              isLight
                ? 'border-2 border-ink bg-butter text-ink shadow-[2px_2px_0px_#171717]'
                : 'liquid-glass-lens text-white'
            }`}
          >
            {isPlaying ? (
              <Disc3
                className="h-4 w-4 animate-spin"
                style={{ animationDuration: '4s', color: isSpotify ? '#1ed760' : undefined }}
              />
            ) : (
              <Sparkles className="h-3.5 w-3.5" style={{ color: isLight ? '#E93632' : '#67d4e4' }} />
            )}
          </motion.div>
          <div className="flex items-baseline gap-1">
            <span
              className={`text-base font-bold tracking-tight ${
                isLight ? 'font-poster uppercase text-ink' : 'font-sans text-white'
              }`}
            >
              FreeWill
            </span>
            <span
              className={`inline-block h-1.5 w-1.5 rounded-full ${
                isPlaying ? 'animate-pulse' : ''
              }`}
              style={{
                backgroundColor: isSpotify ? '#1ed760' : isLight ? '#E93632' : '#67d4e4',
              }}
            />
          </div>
        </Link>

        {/* Cute Sliding Pill Navigation Links */}
        <div className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative rounded-full px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] transition-colors ${
                  isLight
                    ? isActive
                      ? 'text-ink'
                      : 'text-ink/70 hover:text-ink'
                    : isActive
                      ? 'text-obsidian'
                      : 'text-ivory/75 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="freewill-cute-nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                      className={`absolute inset-0 rounded-full ${
                        isLight
                          ? 'border-2 border-ink bg-butter shadow-[2px_2px_0px_#171717]'
                          : 'bg-white shadow-[0_4px_16px_rgba(255,255,255,0.28)]'
                      }`}
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Right Compact Cute Actions */}
        <div className="hidden items-center gap-1.5 md:flex">
          <ThemeSwitchPill compact />

          <button
            type="button"
            onClick={toggleNavMode}
            title="Hide top bar (hold anywhere or press G for Radial Nav)"
            aria-label="Hide top navbar and use gesture navigation"
            className={`flex h-7 items-center gap-1 rounded-full px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
              isLight
                ? 'border-2 border-ink bg-butter text-ink hover:bg-cream'
                : 'border border-white/15 bg-white/5 text-ivory/75 hover:bg-white/15 hover:text-white'
            }`}
          >
            <EyeOff className="h-3 w-3" />
            <span className="hidden lg:inline">Hide</span>
          </button>

          <button
            type="button"
            onClick={toggleInvertedScroll}
            title={
              invertedScroll
                ? 'Reverse Scroll ON: Scroll up moves down, scroll down moves up'
                : 'Normal Scroll ON: Click to enable Reverse Scroll'
            }
            aria-pressed={invertedScroll}
            className={`flex h-7 items-center gap-1 rounded-full px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
              isLight
                ? invertedScroll
                  ? 'border-2 border-ink bg-cobalt text-offwhite'
                  : 'border-2 border-ink bg-cream text-ink hover:bg-butter'
                : invertedScroll
                  ? 'liquid-glass-lens text-white'
                  : 'border border-white/15 bg-white/5 text-ivory/75 hover:text-white'
            }`}
          >
            <ArrowUpDown className="h-3 w-3" />
            <span className="hidden lg:inline">{invertedScroll ? 'Inv' : 'Std'}</span>
          </button>

          <Link
            to="/submit"
            className={`flex h-7 items-center gap-1 rounded-full px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
              isLight
                ? 'border-2 border-ink bg-tangerine text-ink shadow-[2px_2px_0px_#171717] hover:bg-butter'
                : 'border border-white/20 bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Plus className="h-3 w-3" />
            <span>Submit</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-1">
              <Link
                to={`/profile/${user.username}`}
                className={`flex h-7 items-center gap-1.5 rounded-full px-2.5 font-mono text-[10px] font-bold transition hover:scale-[1.03] ${
                  isLight
                    ? 'border-2 border-ink bg-poppink text-ink shadow-[2px_2px_0px_#171717]'
                    : 'liquid-glass-lens text-white'
                }`}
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
                className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                  isLight
                    ? 'border-2 border-ink bg-offwhite text-ink hover:bg-cherry hover:text-offwhite'
                    : 'border border-white/15 bg-white/5 text-ivory/75 hover:bg-white/15 hover:text-white'
                }`}
              >
                <LogOut className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <Link
              to="/join"
              className={`flex h-7 items-center rounded-full px-3 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
                isLight
                  ? 'border-2 border-ink bg-cherry text-offwhite shadow-[2px_2px_0px_#171717] hover:bg-cobalt'
                  : 'bg-white text-obsidian hover:bg-ivory'
              }`}
            >
              Join
            </Link>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-1.5 md:hidden">
          <ThemeSwitchPill compact />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
              isLight
                ? 'border-2 border-ink bg-butter text-ink'
                : 'text-white hover:bg-white/10'
            }`}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </motion.nav>

      {/* Cute Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className={`pointer-events-auto mx-auto mt-2.5 max-w-6xl rounded-3xl p-4 md:hidden ${
              isLight
                ? 'border-2 border-ink bg-offwhite text-ink shadow-[6px_6px_0px_#171717]'
                : 'liquid-glass'
            }`}
          >
            <div className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-full px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.16em] transition ${
                      isLight
                        ? isActive
                          ? 'border-2 border-ink bg-butter text-ink'
                          : 'text-ink/80 hover:bg-cream'
                        : isActive
                          ? 'solid-lens text-white'
                          : 'text-ivory/80 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              <div className="mt-2 flex flex-wrap gap-2 border-t border-current/15 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    toggleNavMode();
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-full px-3 py-2 font-mono text-xs font-bold uppercase ${
                    isLight
                      ? 'border-2 border-ink bg-butter text-ink'
                      : 'border border-white/15 bg-white/5 text-ivory'
                  }`}
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>Hide Bar</span>
                </button>

                <button
                  type="button"
                  onClick={toggleInvertedScroll}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2 font-mono text-xs font-bold uppercase ${
                    isLight
                      ? 'border-2 border-ink bg-cream text-ink'
                      : 'border border-white/15 bg-white/5 text-ivory'
                  }`}
                >
                  <ArrowUpDown className="h-3.5 w-3.5" />
                  <span>{invertedScroll ? 'Reverse ON' : 'Normal Scroll'}</span>
                </button>

                <Link
                  to="/submit"
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-center gap-1 rounded-full px-4 py-2 font-mono text-xs font-bold uppercase ${
                    isLight
                      ? 'border-2 border-ink bg-tangerine text-ink'
                      : 'border border-white/20 bg-white/10 text-white'
                  }`}
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Submit</span>
                </Link>

                <Link
                  to={user ? `/profile/${user.username}` : '/join'}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-center rounded-full px-4 py-2 font-mono text-xs font-bold uppercase ${
                    isLight
                      ? 'border-2 border-ink bg-cherry text-offwhite'
                      : 'bg-white text-obsidian'
                  }`}
                >
                  {user ? `@${user.username}` : 'Join'}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
