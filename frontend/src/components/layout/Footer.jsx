import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#090a0d]">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-6 pb-28 pt-12 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-auracyan shadow-[0_0_12px_#67d4e4]" />
            <span className="font-display text-lg font-bold text-white">FreeWill</span>
          </div>
          <p className="mt-2 text-sm font-medium text-ivory/90">
            Code Without Limits. Create Without Permission.
          </p>
          <p className="mt-1 text-xs text-silvermist">
            A little music. A lot of freedom. Unlimited creativity.
          </p>
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-silvermist">
          <Link to="/" className="hover:text-white transition">
            Home
          </Link>
          <Link to="/music" className="hover:text-white transition">
            Music
          </Link>
          <Link to="/library" className="hover:text-white transition">
            Library
          </Link>
          <Link to="/community" className="hover:text-white transition">
            Community
          </Link>
          <Link to="/explore" className="hover:text-white transition">
            Explore
          </Link>
          <Link to="/submit" className="hover:text-white transition">
            Submit Project
          </Link>
          <Link to="/about" className="hover:text-white transition">
            About
          </Link>
        </div>
      </div>
    </footer>
  );
}
