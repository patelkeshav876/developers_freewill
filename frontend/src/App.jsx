import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { MusicProvider, useMusic } from './context/MusicContext';
import { AuthProvider } from './context/AuthContext';
import { CommunityProvider } from './context/CommunityContext';
import { usePlayerShortcuts } from './hooks/usePlayerShortcuts';
import BackgroundStage from './components/background/BackgroundStage';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import MiniPlayerDock from './components/music/MiniPlayerDock';
import HomePage from './pages/HomePage';
import MusicPage from './pages/MusicPage';
import CommunityPage from './pages/CommunityPage';
import ExplorePage from './pages/ExplorePage';
import SubmitProjectPage from './pages/SubmitProjectPage';
import AboutPage from './pages/AboutPage';
import JoinPage from './pages/JoinPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function AppShell() {
  const location = useLocation();
  const { currentTrack, isPlaying, zenMode, backgroundMode } = useMusic();
  usePlayerShortcuts();

  const isMusicFocused = location.pathname === '/' || location.pathname === '/music';

  return (
    <div className="relative min-h-screen bg-obsidian text-ivory">
      <ScrollToTop />

      {/* Persistent full-screen interactive 3D meadow + HD artwork background */}
      <BackgroundStage
        activeTrack={currentTrack}
        isPlaying={isPlaying}
        backgroundMode={backgroundMode}
        dimStrength={zenMode ? 'immersive' : isMusicFocused ? 'default' : 'heavy'}
      />

      <Navbar />

      <main className="pointer-events-none relative z-10">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<HomePage />} />
            <Route path="/music" element={<MusicPage />} />
            <Route path="/community" element={<CommunityPage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/submit" element={<SubmitProjectPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/join" element={<JoinPage />} />
            <Route path="/profile/:username" element={<ProfilePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AnimatePresence>
      </main>

      {!zenMode && location.pathname !== '/music' && <Footer />}
      <MiniPlayerDock />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MusicProvider>
        <CommunityProvider>
          <AppShell />
        </CommunityProvider>
      </MusicProvider>
    </AuthProvider>
  );
}
