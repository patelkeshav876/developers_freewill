import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ExternalLink, Eye, Github, Heart } from 'lucide-react';
import GooeyDeleteConfirm from '../common/GooeyDeleteConfirm';

export default function ProjectCard({ project, onLike, onView, canDelete = false, onDelete }) {
  const [imgError, setImgError] = useState(false);

  const thumbnailSrc =
    !imgError && project.thumbnail ? project.thumbnail : '/projects/synthscape-os.svg';
  const techs = Array.isArray(project.technologies) ? project.technologies : [];
  const visibleTechs = techs.slice(0, 3);
  const extraCount = Math.max(0, techs.length - 3);

  return (
    <motion.article
      layout
      whileHover={{ y: -6 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col overflow-hidden rounded-[2rem] liquid-glass transition hover:shadow-glow"
    >
      {/* Thumbnail */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-graphite">
        <img
          src={thumbnailSrc}
          alt={`${project.title} preview`}
          loading="lazy"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/20 to-transparent" />

        <div className="absolute left-3.5 top-3.5">
          <span className="rounded-full border border-white/15 bg-[#0e1016] px-3 py-1 font-mono text-[11px] font-medium text-ivory">
            {project.category}
          </span>
        </div>

        {/* Quick View overlay button */}
        <button
          type="button"
          onClick={() => onView?.(project)}
          className="absolute bottom-3.5 right-3.5 flex items-center gap-1.5 rounded-full border border-white/20 bg-[#0e1016] px-3 py-1.5 text-xs font-medium text-white opacity-95 transition hover:border-white/50 sm:opacity-0 sm:group-hover:opacity-100"
        >
          <Eye className="h-3.5 w-3.5 text-auracyan" />
          <span>View Project</span>
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-display text-lg font-bold text-white transition group-hover:text-auracyan">
              {project.title}
            </h3>
            <Link
              to={`/profile/${encodeURIComponent(project.developerUsername)}`}
              className="mt-0.5 inline-block text-xs font-medium text-silvermist transition hover:text-white"
            >
              by <span className="text-ivory/90">@{project.developerUsername}</span>
            </Link>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={() => onLike?.(project._id)}
            aria-label={`Like ${project.title}`}
            className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
              project.likedByUser
                ? 'border-rose-400/40 bg-rose-500/15 text-rose-300'
                : 'border-white/10 bg-white/5 text-silvermist hover:border-white/25 hover:text-white'
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 ${project.likedByUser ? 'fill-rose-400 text-rose-400' : ''}`}
            />
            <span>{project.likesCount ?? 0}</span>
          </motion.button>
        </div>

        <p className="mt-3 line-clamp-2 flex-1 text-sm leading-relaxed text-silvermist">
          {project.description}
        </p>

        {/* Tech stack */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {visibleTechs.map((tech) => (
            <span
              key={tech}
              className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-ivory/85"
            >
              {tech}
            </span>
          ))}
          {extraCount > 0 && (
            <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-silvermist">
              +{extraCount}
            </span>
          )}
        </div>

        {/* Footer actions */}
        <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/10 pt-4">
          <div className="flex items-center gap-2">
            <a
              href={project.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-white hover:text-obsidian"
            >
              <span>Live Site</span>
              <ExternalLink className="h-3 w-3" />
            </a>

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} GitHub repository`}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-silvermist transition hover:border-white/25 hover:text-white"
              >
                <Github className="h-3.5 w-3.5" />
                <span>Code</span>
              </a>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onView?.(project)}
              className="text-xs font-medium text-auracyan transition hover:underline"
            >
              Details →
            </button>

            {canDelete && onDelete && (
              <GooeyDeleteConfirm
                align="right"
                size={28}
                confirmText="Delete"
                cancelText="Keep"
                accent="#fa7319"
                ariaLabel={`Delete ${project.title}`}
                title="Delete project"
                onConfirm={() => onDelete(project._id)}
              />
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
