import { useRef } from 'react';
import { motion } from 'framer-motion';
import FullScreenPlayer from '../components/music/FullScreenPlayer';
import EarbudsCollectionSection from '../components/music/EarbudsCollectionSection';

export default function MusicPage() {
  const earbudsRef = useRef(null);

  const scrollToEarbuds = () => {
    earbudsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="relative z-10 min-h-screen"
    >
      <FullScreenPlayer onScrollToEarbuds={scrollToEarbuds} />
      <div ref={earbudsRef}>
        <EarbudsCollectionSection />
      </div>
    </motion.div>
  );
}
