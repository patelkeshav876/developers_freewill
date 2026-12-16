import { motion } from 'framer-motion';
import { Moon, Sparkles, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

/**
 * Tactile switcher between the preserved Cinematic Dark design
 * and the vibrant Gen-Z Editorial Light design.
 */
export default function ThemeSwitchPill({ compact = false, className = '' }) {
  const { isLight, toggleTheme } = useTheme();

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      whileTap={{ scale: 0.95 }}
      aria-label={isLight ? 'Switch to Dark Cinema design' : 'Switch to Gen-Z Light Editorial design'}
      title={isLight ? 'Switch to Dark Cinema' : 'Switch to Gen-Z Light Editorial'}
      className={`group relative inline-flex items-center gap-2 rounded-full transition-all duration-300 ${
        compact ? 'px-3 py-1.5 text-[11px]' : 'px-4 py-1.5 text-xs'
      } ${
        isLight
          ? 'border-2 border-ink bg-butter font-mono font-bold uppercase tracking-[0.12em] text-ink shadow-[3px_3px_0px_#171717] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-cream hover:shadow-[5px_5px_0px_#171717]'
          : 'solid-pill font-medium text-white hover:border-white/40'
      } ${className}`}
    >
      <span
        className={`flex h-5 w-5 items-center justify-center rounded-full transition-transform duration-300 group-hover:rotate-12 ${
          isLight ? 'bg-ink text-butter' : 'bg-white/15 text-butter'
        }`}
      >
        {isLight ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
      </span>
      <span>{isLight ? 'Dark Cinema' : 'Gen-Z Light'}</span>
      {!compact && !isLight && <Sparkles className="h-3 w-3 text-auragold opacity-80" />}
    </motion.button>
  );
}
