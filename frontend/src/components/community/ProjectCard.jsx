import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ExternalLink, Eye, Github, Heart } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import GooeyDeleteConfirm from '../common/GooeyDeleteConfirm';

const CATEGORY_BADGES = {
  Portfolio: 'bg-cobalt text-offwhite',
  Experiments: 'bg-butter text-ink',
  'Creative Websites': 'bg-cherry text-offwhite',
  Tools: 'bg-tangerine text-ink',
  Games: 'bg-poppink text-ink',
  Others: 'bg-cream text-ink',
};

export default function ProjectCard({
  project,
  onLike,
  onView,
  canDelete = false,
  onDelete,
  variant = 'default',
}) {
  const { isLight } = useTheme();
  const [imgError, setImgError] = useState(false);

  const thumbnailSrc =
    !imgError && project.thumbnail ? project.thumbnail : '/projects/synthscape-os.svg';
  const techs = Array.isArray(project.technologies) ? project.technologies : [];
  const visibleTechs = techs.slice(0, 3);
  const extraCount = Math.max(0, techs.length - 3);

  const aspectClass =
    variant === 'tall'
      ? 'aspect-[4/4.3]'
      : variant === 'square'
        ? 'aspect-[4/3.6]'
        : variant === 'wide'
          ? 'aspect-[16/9]'
          : 'aspect-[16/10]';

  const lightBadge = CATEGORY_BADGES[project.category] || 'bg-cream text-ink';

  return (
    <motion.article
      layout
      whileHover={{ y: -6 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={`group flex h-full flex-col overflow-hidden transition ${
        isLight
          ? 'rounded-[1.35rem] border-2 border-ink bg-offwhite text-ink shadow-[6px_6px_0px_#171717] hover:shadow-[9px_9px_0px_#171717]'
          : 'rounded-[2rem] liquid-glass hover:shadow-glow'
      }`}
    >
      {/* Thumbnail */}
      <div
        className={`relative ${aspectClass} w-full overflow-hidden ${
          isLight ? 'border-b-2 border-ink bg-cream' : 'bg-graphite'
        }`}
      >
        <img
          src={thumbnailSrc}
          alt={`${project.title} preview`}
          loading="lazy"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
        />
        {!isLight && (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/20 to-transparent" />
        )}

        <div className="absolute left-3.5 top-3.5">
          <span
            className={`rounded-full px-3 py-1 font-mono text-[11px] font-bold ${
              isLight
                ? `border-2 border-ink shadow-[2px_2px_0px_#171717] ${lightBadge}`
                : 'border border-white/15 bg-[#0e1016] font-medium text-ivory'
            }`}
          >
            {project.category}
          </span>
        </div>

        {/* Quick View overlay button */}
        <button
          type="button"
          onClick={() => onView?.(project)}
          className={`absolute bottom-3.5 right-3.5 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold opacity-95 transition sm:opacity-0 sm:group-hover:opacity-100 ${
            isLight
              ? 'border-2 border-ink bg-butter text-ink shadow-[3px_3px_0px_#171717] hover:bg-offwhite'
              : 'border border-white/20 bg-[#0e1016] font-medium text-white hover:border-white/50'
          }`}
        >
          <Eye className={`h-3.5 w-3.5 ${isLight ? 'text-cobalt' : 'text-auracyan'}`} />
          <span>View Project</span>
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3
              className={`truncate text-lg font-bold transition ${
                isLight
                  ? 'font-zine text-ink group-hover:text-cobalt'
                  : 'font-display text-white group-hover:text-auracyan'
              }`}
            >
              {project.title}
            </h3>
            <Link
              to={`/profile/${encodeURIComponent(project.developerUsername)}`}
              className={`mt-0.5 inline-block text-xs font-medium transition ${
                isLight
                  ? 'text-ink/70 hover:text-cherry'
                  : 'text-silvermist hover:text-white'
              }`}
            >
              by{' '}
              <span className={isLight ? 'font-semibold text-ink' : 'text-ivory/90'}>
                @{project.developerUsername}
              </span>
            </Link>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={() => onLike?.(project._id)}
            aria-label={`Like ${project.title}`}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition ${
              isLight
                ? project.likedByUser
                  ? 'border-2 border-ink bg-cherry text-offwhite shadow-[2px_2px_0px_#171717]'
                  : 'border-2 border-ink bg-cream text-ink hover:bg-butter'
                : project.likedByUser
                  ? 'border border-rose-400/40 bg-rose-500/15 font-medium text-rose-300'
                  : 'border border-white/10 bg-white/5 font-medium text-silvermist hover:border-white/25 hover:text-white'
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 ${
                project.likedByUser
                  ? isLight
                    ? 'fill-offwhite text-offwhite'
                    : 'fill-rose-400 text-rose-400'
                  : ''
              }`}
            />
            <span>{project.likesCount ?? 0}</span>
          </motion.button>
        </div>

        <p
          className={`mt-3 line-clamp-2 flex-1 text-sm leading-relaxed ${
            isLight ? 'text-ink/80' : 'text-silvermist'
          }`}
        >
          {project.description}
        </p>

        {/* Tech stack */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {visibleTechs.map((tech) => (
            <span
              key={tech}
              className={`rounded-lg px-2.5 py-0.5 font-mono text-[11px] ${
                isLight
                  ? 'border border-ink/30 bg-cream/75 font-semibold text-ink'
                  : 'border border-white/10 bg-white/[0.04] text-ivory/85'
              }`}
            >
              {tech}
            </span>
          ))}
          {extraCount > 0 && (
            <span
              className={`rounded-lg px-2 py-0.5 font-mono text-[11px] ${
                isLight
                  ? 'border border-ink/30 bg-butter/80 font-semibold text-ink'
                  : 'border border-white/10 bg-white/[0.04] text-silvermist'
              }`}
            >
              +{extraCount}
            </span>
          )}
        </div>

        {/* Footer actions */}
        <div
          className={`mt-5 flex items-center justify-between gap-2 pt-4 ${
            isLight ? 'border-t-2 border-ink/15' : 'border-t border-white/10'
          }`}
        >
          <div className="flex items-center gap-2">
            <a
              href={project.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                isLight
                  ? 'border-2 border-ink bg-cobalt text-offwhite hover:bg-ink'
                  : 'bg-white/10 font-medium text-white hover:bg-white hover:text-obsidian'
              }`}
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
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  isLight
                    ? 'border-2 border-ink bg-offwhite text-ink hover:bg-butter'
                    : 'border border-white/10 bg-white/[0.03] text-silvermist hover:border-white/25 hover:text-white'
                }`}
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
              className={`text-xs font-bold transition hover:underline ${
                isLight ? 'text-cherry' : 'font-medium text-auracyan'
              }`}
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
