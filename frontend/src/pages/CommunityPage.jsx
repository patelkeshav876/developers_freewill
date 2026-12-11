import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Code2, Search, Users } from 'lucide-react';
import { useCommunity } from '../context/CommunityContext';
import CommunityHeroSection from '../components/community/CommunityHeroSection';

export default function CommunityPage() {
  const { developers, projects } = useCommunity();
  const [query, setQuery] = useState('');

  const enrichedDevelopers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return developers
      .map((dev) => {
        const authored = projects.filter(
          (p) => p.developerUsername?.toLowerCase() === dev.username?.toLowerCase()
        );
        const totalLikes = authored.reduce((sum, p) => sum + (p.likesCount || 0), 0);
        return {
          ...dev,
          projectCount: dev.projectCount ?? authored.length,
          totalLikes: dev.totalLikes ?? totalLikes,
        };
      })
      .filter((dev) => {
        if (!q) return true;
        return (
          dev.username?.toLowerCase().includes(q) ||
          dev.displayName?.toLowerCase().includes(q) ||
          dev.bio?.toLowerCase().includes(q) ||
          (dev.skills || []).some((s) => s.toLowerCase().includes(q))
        );
      });
  }, [developers, projects, query]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pointer-events-auto relative z-10 min-h-screen bg-obsidian/75 pb-28 pt-10"
    >
      <CommunityHeroSection />

      {/* Developer Directory */}
      <section className="px-4 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-auracyan">
                <Users className="h-3.5 w-3.5" />
                Developer Profiles
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-4xl">
                Creators Behind the Screens
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-silvermist" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Find developer or skill..."
                  aria-label="Search developers"
                  className="rounded-full border border-white/12 bg-white/[0.04] py-2 pl-10 pr-4 text-sm text-white placeholder:text-silvermist/60 focus:border-auracyan/60 focus:outline-none"
                />
              </div>

              <Link
                to="/join"
                className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition hover:border-auracyan/50 hover:bg-white/10"
              >
                Create / Edit Profile
              </Link>
            </div>
          </div>

          {enrichedDevelopers.length === 0 ? (
            <div className="mt-8 rounded-3xl glass-panel p-10 text-center">
              <p className="text-sm text-silvermist">No developers match &ldquo;{query}&rdquo;.</p>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {enrichedDevelopers.map((dev) => (
                <motion.div
                  key={dev.username}
                  whileHover={{ y: -4 }}
                  className="flex flex-col justify-between rounded-3xl glass-panel p-6 transition hover:border-white/20"
                >
                  <div>
                    <div className="flex items-center gap-4">
                      <img
                        src={dev.avatar || '/covers/midnight-compile.svg'}
                        alt={dev.displayName || dev.username}
                        className="h-14 w-14 rounded-2xl object-cover ring-1 ring-white/15"
                      />
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-lg font-bold text-white">
                          {dev.displayName || dev.username}
                        </h3>
                        <p className="font-mono text-xs text-auracyan">@{dev.username}</p>
                      </div>
                    </div>

                    <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-silvermist">
                      {dev.bio || 'Building digital experiences with music and code.'}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {(dev.skills || []).slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-ivory/85"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                    <div className="flex items-center gap-3 text-silvermist">
                      <span className="inline-flex items-center gap-1">
                        <Code2 className="h-3.5 w-3.5 text-auracyan" />
                        {dev.projectCount} projects
                      </span>
                      <span>•</span>
                      <span>{dev.totalLikes} likes</span>
                    </div>

                    <Link
                      to={`/profile/${encodeURIComponent(dev.username)}`}
                      className="inline-flex items-center gap-1 font-semibold text-white transition hover:text-auracyan"
                    >
                      <span>Profile</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </motion.div>
  );
}
