import { useRef } from 'react';
import { motion } from 'framer-motion';
import FullScreenPlayer from '../components/music/FullScreenPlayer';
import RippedPaperBanner from '../components/music/RippedPaperBanner';
import BotanicalMusicGallery from '../components/music/BotanicalMusicGallery';
import BotanicalVinylWall12 from '../components/music/BotanicalVinylWall12';
import EarbudsCollectionSection from '../components/music/EarbudsCollectionSection';

export default function MusicPage() {
  const galleryRef = useRef(null);
  const earbudsRef = useRef(null);

  const scrollToGallery = () => {
    galleryRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToEarbuds = () => {
    earbudsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="relative z-10 min-h-screen"
    >
      <FullScreenPlayer onScrollToEarbuds={scrollToGallery} />
      <RippedPaperBanner
        title="Botanical & Analog Sound Gallery"
        subtitle="All 7 Custom Players · Live Synced To Audio Engine"
        onAction={scrollToGallery}
      />
      <div ref={galleryRef}>
        <BotanicalMusicGallery
          onScrollToTop={scrollToTop}
          onScrollToEarbuds={scrollToEarbuds}
        />
      </div>
      <BotanicalVinylWall12 />
      <div ref={earbudsRef}>
        <EarbudsCollectionSection />
      </div>
    </motion.div>
  );
}
