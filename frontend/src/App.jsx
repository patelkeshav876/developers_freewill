import { Suspense, lazy, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { MusicProvider, useMusic } from './context/MusicContext';
import { AuthProvider } from './context/AuthContext';
import { CommunityProvider } from './context/CommunityContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { usePlayerShortcuts } from './hooks/usePlayerShortcuts';
import { useInvertedScroll } from './hooks/useInvertedScroll';
import BackgroundStage from './components/background/BackgroundStage';
import Navbar from './components/layout/Navbar';
import RadialNav from './components/layout/RadialNav';
import Footer from './components/layout/Footer';
import MiniPlayerDock from './components/music/MiniPlayerDock';
import SpotifyEmbedHost from './components/music/SpotifyEmbedHost';
import YoutubeAudioHost from './components/music/YoutubeAudioHost';
import HomePage from './pages/HomePage';

const MusicPage = lazy(() => import('./pages/MusicPage'));
const LibraryPage = lazy(() => import('./pages/LibraryPage'));
const GaragePage = lazy(() => import('./pages/GaragePage'));
const CommunityPage = lazy(() => import('./pages/CommunityPage'));
const ExplorePage = lazy(() => import('./pages/ExplorePage'));
const SubmitProjectPage = lazy(() => import('./pages/SubmitProjectPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const JoinPage = lazy(() => import('./pages/JoinPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function AppShell() {
  const location = useLocation();
  const { isLight, showNavbar } = useTheme();
  const { currentTrack, isPlaying, zenMode, backgroundMode, invertedScroll } = useMusic();
  usePlayerShortcuts();
  useInvertedScroll(invertedScroll);

  const isMusicFocused = location.pathname === '/' || location.pathname === '/music';

  return (
    <div
      className={`relative min-h-screen transition-colors duration-500 ${
        isLight ? 'bg-offwhite text-ink' : 'bg-obsidian text-ivory'
      }`}
    >
      <ScrollToTop />

      {/* Persistent full-screen interactive 3D meadow + HD artwork background */}
      <BackgroundStage
        activeTrack={currentTrack}
        isPlaying={isPlaying}
        backgroundMode={backgroundMode}
        dimStrength={zenMode ? 'immersive' : isMusicFocused ? 'default' : 'heavy'}
      />

      <div
        inert={zenMode ? '' : undefined}
        aria-hidden={zenMode}
        className={`transition-opacity duration-500 ${
          zenMode
            ? 'pointer-events-none opacity-0 select-none [&_*]:!pointer-events-none'
            : 'opacity-100'
        }`}
      >
        {showNavbar && <Navbar />}
        <RadialNav />

        <main className="pointer-events-none relative z-10">
          <Suspense fallback={<div className="min-h-screen" />}>
            <AnimatePresence mode="wait">
              <Routes location={location} key={location.pathname}>
                <Route path="/" element={<HomePage />} />
                <Route path="/music" element={<MusicPage />} />
                <Route path="/library" element={<LibraryPage />} />
                <Route path="/garage" element={<GaragePage />} />
                <Route path="/community" element={<CommunityPage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/submit" element={<SubmitProjectPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/join" element={<JoinPage />} />
                <Route path="/profile/:username" element={<ProfilePage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </AnimatePresence>
          </Suspense>
        </main>

        {location.pathname !== '/music' && <Footer />}
        <MiniPlayerDock />
      </div>
      <SpotifyEmbedHost />
      <YoutubeAudioHost />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MusicProvider>
          <CommunityProvider>
            <AppShell />
          </CommunityProvider>
        </MusicProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
