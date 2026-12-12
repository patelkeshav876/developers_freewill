import { motion } from 'framer-motion';
import LibrarySection from '../components/library/LibrarySection';

export default function LibraryPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pointer-events-auto relative z-10 min-h-screen bg-obsidian/75 pb-28"
    >
      <LibrarySection standalone />
    </motion.div>
  );
}
