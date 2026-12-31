import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Filter, Flag, Plus, RefreshCw, Search, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCommunity } from '../context/CommunityContext';
import { useTheme } from '../context/ThemeContext';
import { PROJECT_CATEGORIES } from '../data/sampleProjects';
import ThemeSwitchPill from '../components/common/ThemeSwitchPill';
import ProjectCard from '../components/community/ProjectCard';
import ProjectDetailModal from '../components/community/ProjectDetailModal';

export default function ExplorePage() {
  const { user } = useAuth();
  const { isLight } = useTheme();
  const { projects, loadingProjects, projectsError, fetchProjects, toggleLike, deleteProject } =
    useCommunity();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedTech, setSelectedTech] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedProject, setSelectedProject] = useState(null);

  const availableTechs = useMemo(() => {
    const set = new Set();
    projects.forEach((p) => {
      (p.technologies || []).forEach((t) => set.add(t));
    });
    return ['All', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (
        selectedTech !== 'All' &&
        !(p.technologies || []).some((t) => t.toLowerCase() === selectedTech.toLowerCase())
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.title?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.developerUsername?.toLowerCase().includes(q) ||
        (p.technologies || []).some((t) => t.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'popular') {
        return (b.likesCount || 0) - (a.likesCount || 0);
      }
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
  }, [projects, search, category, selectedTech, sortBy]);

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setSelectedTech('All');
    setSortBy('newest');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`pointer-events-auto relative z-10 min-h-screen px-4 pb-28 pt-24 transition-colors duration-500 sm:px-8 sm:pt-28 ${
        isLight ? 'bg-offwhite/90 halftone-paper text-ink' : 'bg-obsidian/75'
      }`}
    >
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.2em] ${
                isLight
                  ? 'border-2 border-ink bg-butter font-bold text-ink shadow-[3px_3px_0px_#171717]'
                  : 'border border-white/12 bg-white/5 text-auracyan'
              }`}
            >
              <Sparkles className={`h-3.5 w-3.5 ${isLight ? 'text-cherry' : ''}`} />
              Community Project Gallery
            </span>
            <h1
              className={`mt-3 text-3xl font-bold uppercase tracking-tight sm:text-5xl ${
                isLight ? 'font-poster text-ink' : 'font-display text-white sm:text-4xl'
              }`}
            >
              Explore Developer{' '}
              <span
                className={
                  isLight ? 'font-editorial font-bold italic lowercase text-cobalt' : ''
                }
              >
                creations
              </span>
            </h1>
            <p
              className={`mt-1.5 max-w-xl text-xs sm:text-sm ${
                isLight ? 'font-medium text-ink/80' : 'text-silvermist'
              }`}
            >
              Websites, creative experiments, audio toys, developer tools, and portfolios crafted
              freely by makers across the FreeWill community.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <ThemeSwitchPill compact />
            <Link
              to="/garage"
              className={`inline-flex w-fit items-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition ${
                isLight
                  ? 'border-2 border-ink bg-butter font-mono text-xs uppercase tracking-wider text-ink shadow-[4px_4px_0px_#171717] hover:bg-[#ff5a00] hover:text-white'
                  : 'border border-[#ff5a00]/60 bg-[#ff5a00]/20 text-[#ffb082] hover:bg-[#ff5a00] hover:text-white'
              }`}
            >
              <Flag className="h-4 w-4" />
              <span>Diecast Wall &amp; Race</span>
            </Link>
            <Link
              to="/submit"
              className={`inline-flex w-fit items-center gap-2 rounded-full px-6 py-3 text-sm transition ${
                isLight
                  ? 'border-2 border-ink bg-cherry font-mono text-xs font-bold uppercase tracking-wider text-offwhite shadow-[4px_4px_0px_#171717] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-tangerine hover:text-ink'
                  : 'bg-white font-semibold text-obsidian shadow-[0_0_24px_rgba(255,255,255,0.2)] hover:bg-ivory'
              }`}
            >
              <Plus className="h-4 w-4" />
              <span>Share Your Creation</span>
            </Link>
          </div>
        </div>

        {/* Search, Tech & Sort Bar */}
        <div
          className={`mt-8 rounded-3xl p-4 sm:p-5 ${
            isLight
              ? 'border-2 border-ink bg-cream text-ink shadow-[6px_6px_0px_#171717]'
              : 'glass-panel'
          }`}
        >
          <div className="grid gap-3 md:grid-cols-12">
            {/* Search */}
            <div className="relative md:col-span-6">
              <Search
                className={`pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 ${
                  isLight ? 'text-ink/70' : 'text-silvermist'
                }`}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by project, @username, or tech stack..."
                aria-label="Search projects"
                className={`w-full rounded-2xl py-2.5 pl-11 pr-4 text-sm focus:outline-none ${
                  isLight
                    ? 'border-2 border-ink bg-offwhite font-medium text-ink placeholder:text-ink/50 focus:border-cobalt'
                    : 'border border-white/10 bg-white/[0.04] text-white placeholder:text-silvermist/60 focus:border-auracyan/60'
                }`}
              />
            </div>

            {/* Filter by Technology */}
            <div className="relative md:col-span-3">
              <Filter
                className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${
                  isLight ? 'text-ink/70' : 'text-silvermist'
                }`}
              />
              <select
                value={selectedTech}
                onChange={(e) => setSelectedTech(e.target.value)}
                aria-label="Filter by technology"
                className={`w-full appearance-none rounded-2xl py-2.5 pl-10 pr-4 text-sm focus:outline-none ${
                  isLight
                    ? 'border-2 border-ink bg-offwhite font-semibold text-ink focus:border-cobalt'
                    : 'border border-white/10 bg-charcoal text-white focus:border-auracyan/60'
                }`}
              >
                {availableTechs.map((tech) => (
                  <option key={tech} value={tech}>
                    {tech === 'All' ? 'All Technologies' : tech}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div className="md:col-span-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort projects"
                className={`w-full appearance-none rounded-2xl px-4 py-2.5 text-sm focus:outline-none ${
                  isLight
                    ? 'border-2 border-ink bg-offwhite font-semibold text-ink focus:border-cobalt'
                    : 'border border-white/10 bg-charcoal text-white focus:border-auracyan/60'
                }`}
              >
                <option value="newest">Sort: Newest First</option>
                <option value="popular">Sort: Most Popular</option>
              </select>
            </div>
          </div>

          {/* Category Pills */}
          <div className="mt-4 flex flex-wrap gap-2">
            {PROJECT_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs transition ${
                    isLight
                      ? active
                        ? 'border-2 border-ink bg-ink font-bold text-butter shadow-[2px_2px_0px_#304FC5]'
                        : 'border-2 border-ink bg-offwhite font-semibold text-ink hover:bg-butter'
                      : active
                        ? 'bg-white font-medium text-obsidian'
                        : 'border border-white/10 bg-white/[0.04] font-medium text-silvermist hover:border-white/25 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Loading / Error / Empty / Grid States */}
        {loadingProjects && projects.length === 0 ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className={`h-96 animate-pulse rounded-3xl ${
                  isLight ? 'border-2 border-ink bg-cream' : 'border border-white/10 bg-white/[0.04]'
                }`}
              />
            ))}
          </div>
        ) : projectsError ? (
          <div className="mt-10 rounded-3xl glass-panel p-10 text-center">
            <p className={`text-base font-medium ${isLight ? 'text-cherry' : 'text-rose-300'}`}>
              {projectsError}
            </p>
            <button
              type="button"
              onClick={() => fetchProjects()}
              className={`mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold ${
                isLight
                  ? 'border-2 border-ink bg-butter text-ink'
                  : 'bg-white/10 font-medium text-white hover:bg-white/20'
              }`}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="mt-10 rounded-3xl glass-panel p-12 text-center">
            <h2
              className={`text-2xl font-bold ${
                isLight ? 'font-poster uppercase text-ink' : 'font-display text-white'
              }`}
            >
              No matching projects yet
            </h2>
            <p className={`mx-auto mt-2 max-w-md text-sm ${isLight ? 'text-ink/75' : 'text-silvermist'}`}>
              Try adjusting your search or category filter, or be the first to launch something new
              in this category.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className={`rounded-full px-5 py-2.5 text-xs font-bold ${
                  isLight
                    ? 'border-2 border-ink bg-offwhite text-ink hover:bg-butter'
                    : 'border border-white/15 bg-white/5 text-white hover:bg-white/10'
                }`}
              >
                Reset Filters
              </button>
              <Link
                to="/submit"
                className={`rounded-full px-5 py-2.5 text-xs font-bold ${
                  isLight
                    ? 'border-2 border-ink bg-cobalt text-offwhite'
                    : 'bg-white text-obsidian hover:bg-ivory'
                }`}
              >
                Submit Your Website
              </Link>
            </div>
          </div>
        ) : (
          <div
            className={
              isLight
                ? 'mt-8 grid gap-6 md:grid-cols-12'
                : 'mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3'
            }
          >
            {filteredProjects.map((project, idx) => {
              const isOwner =
                Boolean(user?.username) &&
                user.username.toLowerCase() === project.developerUsername?.toLowerCase();

              // Editorial asymmetrical column rhythm in Light Mode
              const editorialSpan =
                idx % 5 === 0
                  ? 'md:col-span-7'
                  : idx % 5 === 1
                    ? 'md:col-span-5'
                    : idx % 5 === 2
                      ? 'md:col-span-4'
                      : idx % 5 === 3
                        ? 'md:col-span-4'
                        : 'md:col-span-4';

              const editorialVariant =
                !isLight
                  ? 'default'
                  : idx % 5 === 0
                    ? 'wide'
                    : idx % 5 === 1
                      ? 'square'
                      : 'default';

              return (
                <div key={project._id} className={isLight ? editorialSpan : ''}>
                  <ProjectCard
                    project={project}
                    onLike={toggleLike}
                    onView={setSelectedProject}
                    canDelete={isOwner}
                    variant={editorialVariant}
                    onDelete={async (id) => {
                      try {
                        await deleteProject(id);
                      } catch {
                        // Delete errors surface inside detail modal if backend rejects
                      }
                    }}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onLike={toggleLike}
      />
    </motion.div>
  );
}
