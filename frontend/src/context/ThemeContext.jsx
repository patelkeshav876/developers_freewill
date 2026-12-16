import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);
const STORAGE_KEY = 'freewill_theme';
const STORAGE_NAV_KEY = 'freewill_nav_mode';
const STORAGE_RADIAL_STYLE_KEY = 'freewill_radial_style';

function readInitialTheme() {
  if (typeof window === 'undefined') return 'dark';
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') return stored;
  return document.documentElement.classList.contains('light') ? 'light' : 'dark';
}

function readInitialNavMode() {
  if (typeof window === 'undefined') return 'bar';
  const stored = window.localStorage.getItem(STORAGE_NAV_KEY);
  return stored === 'radial' ? 'radial' : 'bar';
}

function readInitialRadialStyle() {
  if (typeof window === 'undefined') return 'sculpt';
  const stored = window.localStorage.getItem(STORAGE_RADIAL_STYLE_KEY);
  return stored === 'medallion' ? 'medallion' : 'sculpt';
}

function applyThemeToDom(theme) {
  const root = document.documentElement;
  const isLight = theme === 'light';
  root.classList.toggle('light', isLight);
  root.classList.toggle('dark', !isLight);
  root.dataset.theme = theme;
  root.style.colorScheme = isLight ? 'light' : 'dark';

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', isLight ? '#FFF9E9' : '#050507');
  }
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readInitialTheme);
  const [navMode, setNavModeState] = useState(readInitialNavMode); // 'bar' | 'radial'
  const [radialStyle, setRadialStyleState] = useState(readInitialRadialStyle); // 'medallion' | 'sculpt'

  useEffect(() => {
    applyThemeToDom(theme);
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_NAV_KEY, navMode);
    } catch {
      // Ignore storage failures
    }
  }, [navMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_RADIAL_STYLE_KEY, radialStyle);
    } catch {
      // Ignore storage failures
    }
  }, [radialStyle]);

  const setTheme = useCallback((nextTheme) => {
    setThemeState(nextTheme === 'light' ? 'light' : 'dark');
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const setNavMode = useCallback((mode) => {
    setNavModeState(mode === 'radial' ? 'radial' : 'bar');
  }, []);

  const toggleNavMode = useCallback(() => {
    setNavModeState((prev) => (prev === 'bar' ? 'radial' : 'bar'));
  }, []);

  const setRadialStyle = useCallback((style) => {
    setRadialStyleState(style === 'medallion' ? 'medallion' : 'sculpt');
  }, []);

  const toggleRadialStyle = useCallback(() => {
    setRadialStyleState((prev) => (prev === 'sculpt' ? 'medallion' : 'sculpt'));
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isLight: theme === 'light',
        isDark: theme === 'dark',
        setTheme,
        toggleTheme,
        navMode,
        showNavbar: navMode === 'bar',
        setNavMode,
        toggleNavMode,
        radialStyle,
        setRadialStyle,
        toggleRadialStyle,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
