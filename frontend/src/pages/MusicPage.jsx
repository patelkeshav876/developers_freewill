import { motion } from 'framer-motion';
import FullScreenPlayer from '../components/music/FullScreenPlayer';

export default function MusicPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="relative z-10 min-h-screen"
    >
      <FullScreenPlayer />
    </motion.div>
  );
}
