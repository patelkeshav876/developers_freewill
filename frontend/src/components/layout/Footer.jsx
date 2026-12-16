import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import ThemeSwitchPill from '../common/ThemeSwitchPill';

export default function Footer() {
  const { isLight, radialStyle, toggleRadialStyle } = useTheme();

  return (
    <footer
      className={`relative z-10 transition-colors duration-500 ${
        isLight
          ? 'border-t-[3px] border-ink bg-cream text-ink'
          : 'border-t border-white/10 bg-[#090a0d]'
      }`}
    >
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-6 pb-28 pt-12 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                isLight
                  ? 'border border-ink bg-cherry'
                  : 'bg-auracyan shadow-[0_0_12px_#67d4e4]'
              }`}
            />
            <span
              className={`text-lg font-bold ${
                isLight ? 'font-poster uppercase tracking-wide text-ink' : 'font-display text-white'
              }`}
            >
              FreeWill
            </span>
          </div>
          <p className={`mt-2 text-sm font-medium ${isLight ? 'text-ink' : 'text-ivory/90'}`}>
            Code Without Limits. Create Without Permission.
          </p>
          <p className={`mt-1 text-xs ${isLight ? 'text-ink/70' : 'text-silvermist'}`}>
            A little music. A lot of freedom. Unlimited creativity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div
            className={`flex flex-wrap gap-x-5 gap-y-2 text-sm ${
              isLight ? 'font-semibold text-ink/80' : 'text-silvermist'
            }`}
          >
            <Link to="/" className={`transition ${isLight ? 'hover:text-cobalt' : 'hover:text-white'}`}>
              Home
            </Link>
            <Link to="/music" className={`transition ${isLight ? 'hover:text-cobalt' : 'hover:text-white'}`}>
              Music
            </Link>
            <Link to="/library" className={`transition ${isLight ? 'hover:text-cobalt' : 'hover:text-white'}`}>
              Library
            </Link>
            <Link to="/community" className={`transition ${isLight ? 'hover:text-cobalt' : 'hover:text-white'}`}>
              Community
            </Link>
            <Link to="/explore" className={`transition ${isLight ? 'hover:text-cobalt' : 'hover:text-white'}`}>
              Explore
            </Link>
            <Link to="/submit" className={`transition ${isLight ? 'hover:text-cobalt' : 'hover:text-white'}`}>
              Submit Project
            </Link>
            <Link to="/about" className={`transition ${isLight ? 'hover:text-cobalt' : 'hover:text-white'}`}>
              About
            </Link>
          </div>
          <ThemeSwitchPill compact />
          <button
            type="button"
            onClick={toggleRadialStyle}
            title="Switch hold-gesture Radial Nav appearance"
            className={`rounded-full px-3 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider transition ${
              isLight
                ? 'border-2 border-ink bg-offwhite text-ink shadow-[3px_3px_0px_#171717] hover:bg-butter'
                : 'solid-pill text-ivory/85 hover:text-white'
            }`}
          >
            Orb: {radialStyle === 'sculpt' ? 'Toy Sculpt' : 'Medallion'}
          </button>
        </div>
      </div>
    </footer>
  );
}
