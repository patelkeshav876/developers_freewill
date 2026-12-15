import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Filter, Plus, RefreshCw, Search, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCommunity } from '../context/CommunityContext';
import { PROJECT_CATEGORIES } from '../data/sampleProjects';
import ProjectCard from '../components/community/ProjectCard';
import ProjectDetailModal from '../components/community/ProjectDetailModal';

export default function ExplorePage() {
  const { user } = useAuth();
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
      className="pointer-events-auto relative z-10 min-h-screen bg-obsidian/75 px-4 pb-28 pt-12 sm:px-8 sm:pt-16"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-auracyan">
              <Sparkles className="h-3.5 w-3.5" />
              Community Project Gallery
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl">
              Explore Developer Creations
            </h1>
            <p className="mt-1.5 max-w-xl text-xs text-silvermist sm:text-sm">
              Websites, creative experiments, audio toys, developer tools, and portfolios crafted
              freely by makers across the FreeWill community.
            </p>
          </div>

          <Link
            to="/submit"
            className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-obsidian shadow-[0_0_24px_rgba(255,255,255,0.2)] transition hover:bg-ivory"
          >
            <Plus className="h-4 w-4" />
            <span>Share Your Creation</span>
          </Link>
        </div>

        {/* Search, Tech & Sort Bar */}
        <div className="mt-8 rounded-3xl glass-panel p-4 sm:p-5">
          <div className="grid gap-3 md:grid-cols-12">
            {/* Search */}
            <div className="relative md:col-span-6">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-silvermist" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by project, @username, or tech stack..."
                aria-label="Search projects"
                className="w-full rounded-2xl border border-white/10 bg-white/[0.04] py-2.5 pl-11 pr-4 text-sm text-white placeholder:text-silvermist/60 focus:border-auracyan/60 focus:outline-none"
              />
            </div>

            {/* Filter by Technology */}
            <div className="relative md:col-span-3">
              <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-silvermist" />
              <select
                value={selectedTech}
                onChange={(e) => setSelectedTech(e.target.value)}
                aria-label="Filter by technology"
                className="w-full appearance-none rounded-2xl border border-white/10 bg-charcoal py-2.5 pl-10 pr-4 text-sm text-white focus:border-auracyan/60 focus:outline-none"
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
                className="w-full appearance-none rounded-2xl border border-white/10 bg-charcoal px-4 py-2.5 text-sm text-white focus:border-auracyan/60 focus:outline-none"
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
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-white text-obsidian'
                      : 'border border-white/10 bg-white/[0.04] text-silvermist hover:border-white/25 hover:text-white'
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
                className="h-96 animate-pulse rounded-3xl border border-white/10 bg-white/[0.04]"
              />
            ))}
          </div>
        ) : projectsError ? (
          <div className="mt-10 rounded-3xl glass-panel p-10 text-center">
            <p className="text-base font-medium text-rose-300">{projectsError}</p>
            <button
              type="button"
              onClick={() => fetchProjects()}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2 text-xs font-medium text-white hover:bg-white/20"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="mt-10 rounded-3xl glass-panel p-12 text-center">
            <h2 className="font-display text-2xl font-bold text-white">No matching projects yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-silvermist">
              Try adjusting your search or category filter, or be the first to launch something new
              in this category.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
              >
                Reset Filters
              </button>
              <Link
                to="/submit"
                className="rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-obsidian hover:bg-ivory"
              >
                Submit Your Website
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => {
              const isOwner =
                Boolean(user?.username) &&
                user.username.toLowerCase() === project.developerUsername?.toLowerCase();
              return (
                <ProjectCard
                  key={project._id}
                  project={project}
                  onLike={toggleLike}
                  onView={setSelectedProject}
                  canDelete={isOwner}
                  onDelete={async (id) => {
                    try {
                      await deleteProject(id);
                    } catch {
                      // Delete errors surface inside detail modal if backend rejects
                    }
                  }}
                />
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
