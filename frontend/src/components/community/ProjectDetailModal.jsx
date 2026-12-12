import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, ExternalLink, Github, Heart, User, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCommunity } from '../../context/CommunityContext';
import GooeyDeleteConfirm from '../common/GooeyDeleteConfirm';

export default function ProjectDetailModal({ project, onClose, onLike }) {
  const { user } = useAuth();
  const { deleteProject } = useCommunity();
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    setDeleteError('');
    if (!project) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  const isAuthor =
    Boolean(user?.username) &&
    Boolean(project?.developerUsername) &&
    user.username.toLowerCase() === project.developerUsername.toLowerCase();

  const handleDelete = async () => {
    if (!project?._id) return;
    setDeleteError('');
    try {
      await deleteProject(project._id);
      onClose?.();
    } catch (err) {
      setDeleteError(err.message || 'Unable to delete project.');
    }
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl glass-panel-strong shadow-glass"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="absolute right-4 top-4 z-20 rounded-full border border-white/15 bg-black/60 p-2 text-ivory transition hover:bg-black hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative aspect-[16/9] w-full overflow-hidden bg-graphite">
              <img
                src={project.thumbnail || '/projects/synthscape-os.svg'}
                alt={project.title}
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal via-transparent to-transparent" />
              <span className="absolute bottom-4 left-6 rounded-full border border-white/15 bg-[#0e1016] px-3.5 py-1 font-mono text-xs text-auracyan">
                {project.category}
              </span>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                    {project.title}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-silvermist">
                    <Link
                      to={`/profile/${encodeURIComponent(project.developerUsername)}`}
                      onClick={onClose}
                      className="inline-flex items-center gap-1.5 font-medium text-ivory transition hover:text-auracyan"
                    >
                      <User className="h-3.5 w-3.5 text-auracyan" />
                      <span>@{project.developerUsername}</span>
                    </Link>
                    {project.createdAt && (
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onLike?.(project._id)}
                  className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
                    project.likedByUser
                      ? 'border-rose-400/40 bg-rose-500/15 text-rose-300'
                      : 'border-white/15 bg-white/5 text-ivory hover:border-white/30'
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${project.likedByUser ? 'fill-rose-400 text-rose-400' : ''}`}
                  />
                  <span>{project.likesCount ?? 0} Likes</span>
                </button>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-silvermist sm:text-base">
                {project.description}
              </p>

              <div className="mt-6">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-silvermist">
                  Technologies Used
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {(project.technologies || []).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-xl border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-ivory"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {deleteError && (
                <p className="mt-5 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200">
                  {deleteError}
                </p>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/10 pt-6">
                <a
                  href={project.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-obsidian transition hover:bg-ivory"
                >
                  <span>Visit Live Website</span>
                  <ExternalLink className="h-4 w-4" />
                </a>

                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-white transition hover:border-white/30 hover:bg-white/10"
                  >
                    <Github className="h-4 w-4" />
                    <span>View Source Code</span>
                  </a>
                )}

                <div className="ml-auto flex items-center gap-3">
                  <Link
                    to={`/profile/${encodeURIComponent(project.developerUsername)}`}
                    onClick={onClose}
                    className="text-xs font-medium text-auracyan hover:underline"
                  >
                    Explore Developer Profile →
                  </Link>

                  {isAuthor && (
                    <GooeyDeleteConfirm
                      align="right"
                      size={34}
                      confirmText="Delete"
                      cancelText="Cancel"
                      accent="#fa7319"
                      ariaLabel={`Delete ${project.title}`}
                      title="Delete project"
                      onConfirm={handleDelete}
                    />
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
