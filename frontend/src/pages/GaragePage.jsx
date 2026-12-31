import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import ThemeSwitchPill from '../components/common/ThemeSwitchPill';
import DiecastGarageSection from '../components/garage/DiecastGarageSection';

export default function GaragePage() {
  const { isLight } = useTheme();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`pointer-events-auto relative z-10 min-h-screen pb-28 transition-colors duration-500 ${
        isLight ? 'bg-offwhite/92 halftone-paper text-ink' : 'bg-obsidian/75'
      }`}
    >
      <div className="mx-auto flex max-w-7xl justify-end px-4 pt-20 sm:px-8 sm:pt-24">
        <ThemeSwitchPill compact />
      </div>
      <DiecastGarageSection />
    </motion.div>
  );
}
