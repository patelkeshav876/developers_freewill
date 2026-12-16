import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, ImagePlus, Loader2, Plus, Sparkles, Upload, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCommunity } from '../context/CommunityContext';
import { useTheme } from '../context/ThemeContext';
import ThemeSwitchPill from '../components/common/ThemeSwitchPill';
import { PROJECT_CATEGORIES, TECH_SUGGESTIONS } from '../data/sampleProjects';
import { validateProjectForm } from '../utils/validation';
import ProjectCard from '../components/community/ProjectCard';

const CATEGORIES_ONLY = PROJECT_CATEGORIES.filter((c) => c !== 'All');

const PRESET_THUMBNAILS = [
  '/projects/synthscape-os.svg',
  '/projects/shader-garden.svg',
  '/projects/monolith-folio.svg',
  '/projects/pulse-terminal.svg',
  '/projects/orbital-drift.svg',
  '/projects/typecraft-lab.svg',
];

export default function SubmitProjectPage() {
  const { isLight } = useTheme();
  const { user } = useAuth();
  const { createProject, backendConnected } = useCommunity();

  const [form, setForm] = useState({
    title: '',
    developerUsername: user?.username || '',
    description: '',
    websiteUrl: '',
    githubUrl: '',
    thumbnailUrl: '/projects/synthscape-os.svg',
    thumbnailFile: null,
    technologies: ['React', 'Tailwind CSS'],
    category: 'Creative Websites',
  });
  const [techInput, setTechInput] = useState('');
  const [previewDataUrl, setPreviewDataUrl] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submittedProject, setSubmittedProject] = useState(null);

  useEffect(() => {
    if (user?.username && !form.developerUsername) {
      setForm((prev) => ({ ...prev, developerUsername: user.username }));
    }
  }, [user, form.developerUsername]);

  const handleField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, thumbnailUrl: 'Please choose an image file (PNG, JPG, WebP, SVG).' }));
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, thumbnailUrl: 'Image must be smaller than 4 MB.' }));
      return;
    }
    setForm((prev) => ({ ...prev, thumbnailFile: file }));
    setErrors((prev) => ({ ...prev, thumbnailUrl: undefined }));
    const reader = new FileReader();
    reader.onload = () => setPreviewDataUrl(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const toggleTech = (tech) => {
    setForm((prev) => {
      const exists = prev.technologies.includes(tech);
      const next = exists
        ? prev.technologies.filter((t) => t !== tech)
        : [...prev.technologies, tech].slice(0, 8);
      return { ...prev, technologies: next };
    });
    if (errors.technologies) setErrors((prev) => ({ ...prev, technologies: undefined }));
  };

  const addCustomTech = (e) => {
    e.preventDefault();
    const clean = techInput.trim();
    if (!clean) return;
    if (!form.technologies.includes(clean)) {
      setForm((prev) => ({
        ...prev,
        technologies: [...prev.technologies, clean].slice(0, 8),
      }));
    }
    setTechInput('');
    if (errors.technologies) setErrors((prev) => ({ ...prev, technologies: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const validationErrors = validateProjectForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      let payload;
      if (form.thumbnailFile && backendConnected) {
        const fd = new FormData();
        fd.append('title', form.title.trim());
        fd.append('developerUsername', form.developerUsername.trim());
        fd.append('description', form.description.trim());
        fd.append('websiteUrl', form.websiteUrl.trim());
        if (form.githubUrl.trim()) fd.append('githubUrl', form.githubUrl.trim());
        fd.append('category', form.category);
        fd.append('technologies', JSON.stringify(form.technologies));
        fd.append('thumbnailFile', form.thumbnailFile);
        payload = fd;
      } else {
        payload = {
          title: form.title.trim(),
          developerUsername: form.developerUsername.trim(),
          description: form.description.trim(),
          websiteUrl: form.websiteUrl.trim(),
          githubUrl: form.githubUrl.trim(),
          thumbnail: previewDataUrl || form.thumbnailUrl.trim() || '/projects/synthscape-os.svg',
          technologies: form.technologies,
          category: form.category,
        };
      }

      const created = await createProject(payload);
      setSubmittedProject(created);
    } catch (err) {
      setServerError(err.message || 'Could not submit project. Please verify your fields.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmittedProject(null);
    setPreviewDataUrl('');
    setForm({
      title: '',
      developerUsername: user?.username || '',
      description: '',
      websiteUrl: '',
      githubUrl: '',
      thumbnailUrl: '/projects/synthscape-os.svg',
      thumbnailFile: null,
      technologies: ['React', 'Tailwind CSS'],
      category: 'Creative Websites',
    });
    setErrors({});
    setServerError('');
  };

  const previewProject = {
    _id: 'preview',
    title: form.title || 'Your Project Title',
    developerUsername: form.developerUsername || 'developer',
    description:
      form.description ||
      'A short description of your creative experiment, digital space, or developer tool.',
    websiteUrl: form.websiteUrl || 'https://example.com',
    githubUrl: form.githubUrl,
    thumbnail: previewDataUrl || form.thumbnailUrl || '/projects/synthscape-os.svg',
    technologies: form.technologies,
    category: form.category,
    likesCount: 1,
    likedByUser: true,
  };

  if (submittedProject) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="pointer-events-auto relative z-10 flex min-h-screen items-center justify-center bg-obsidian/75 px-4 pb-28 pt-28"
      >
        <div className="w-full max-w-xl rounded-[2rem] glass-panel-strong p-8 text-center sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/15">
            <CheckCircle2 className="h-8 w-8 text-emerald-300" />
          </div>
          <h1 className="mt-6 font-display text-3xl font-bold text-white">
            Creation Published to FreeWill
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-silvermist">
            <strong className="text-white">{submittedProject.title}</strong> is now live in the
            community showcase under{' '}
            <span className="text-auracyan">@{submittedProject.developerUsername}</span>.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/explore"
              className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-obsidian transition hover:bg-ivory"
            >
              Explore Gallery
            </Link>
            <Link
              to={`/profile/${encodeURIComponent(submittedProject.developerUsername)}`}
              className="rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              View Developer Profile
            </Link>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-full border border-white/10 px-5 py-3 text-xs font-medium text-silvermist hover:text-white"
            >
              Submit Another
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`pointer-events-auto relative z-10 min-h-screen px-4 pb-28 pt-12 transition-colors duration-500 sm:px-8 sm:pt-16 ${
        isLight ? 'bg-offwhite/92 halftone-paper text-ink' : 'bg-obsidian/75'
      }`}
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.2em] ${
                isLight
                  ? 'border-2 border-ink bg-butter text-ink shadow-[3px_3px_0px_#171717]'
                  : 'border border-auracyan/30 bg-auracyan/10 text-auracyan'
              }`}
            >
              <Sparkles className={`h-3.5 w-3.5 ${isLight ? 'text-cherry' : ''}`} />
              Submit Your Website
            </span>
            <h1
              className={`mt-3 text-3xl font-bold uppercase tracking-tight sm:text-5xl ${
                isLight ? 'font-poster text-ink' : 'font-display text-white sm:text-4xl'
              }`}
            >
              Share Your Creation
            </h1>
            <p className={`mt-1.5 text-xs sm:text-sm ${isLight ? 'font-medium text-ink/80' : 'text-silvermist'}`}>
              Publish your website, experiment, or tool to the FreeWill gallery. Validated URLs only.
            </p>
          </div>
          <ThemeSwitchPill compact />
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Submission Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-6 rounded-3xl glass-panel p-6 sm:p-8 lg:col-span-7"
          >
            {serverError && (
              <div className="rounded-2xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                {serverError}
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ivory" htmlFor="proj-title">
                  Project Name *
                </label>
                <input
                  id="proj-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => handleField('title', e.target.value)}
                  placeholder="e.g. Nebula Audio Canvas"
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder:text-silvermist/50 focus:border-auracyan/60 focus:outline-none"
                />
                {errors.title && <p className="mt-1 text-xs text-rose-400">{errors.title}</p>}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-ivory" htmlFor="proj-user">
                  Developer Name / Username *
                </label>
                <input
                  id="proj-user"
                  type="text"
                  value={form.developerUsername}
                  onChange={(e) => handleField('developerUsername', e.target.value)}
                  placeholder="e.g. keshav"
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder:text-silvermist/50 focus:border-auracyan/60 focus:outline-none"
                />
                {errors.developerUsername && (
                  <p className="mt-1 text-xs text-rose-400">{errors.developerUsername}</p>
                )}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-ivory" htmlFor="proj-desc">
                Project Description *
              </label>
              <textarea
                id="proj-desc"
                rows={3}
                value={form.description}
                onChange={(e) => handleField('description', e.target.value)}
                placeholder="Tell the community what makes this creation unique..."
                className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder:text-silvermist/50 focus:border-auracyan/60 focus:outline-none"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-rose-400">{errors.description}</p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ivory" htmlFor="proj-url">
                  Website URL *
                </label>
                <input
                  id="proj-url"
                  type="url"
                  value={form.websiteUrl}
                  onChange={(e) => handleField('websiteUrl', e.target.value)}
                  placeholder="https://your-project.dev"
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder:text-silvermist/50 focus:border-auracyan/60 focus:outline-none"
                />
                {errors.websiteUrl && (
                  <p className="mt-1 text-xs text-rose-400">{errors.websiteUrl}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-ivory" htmlFor="proj-gh">
                  GitHub URL (Optional)
                </label>
                <input
                  id="proj-gh"
                  type="url"
                  value={form.githubUrl}
                  onChange={(e) => handleField('githubUrl', e.target.value)}
                  placeholder="https://github.com/user/repo"
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder:text-silvermist/50 focus:border-auracyan/60 focus:outline-none"
                />
                {errors.githubUrl && (
                  <p className="mt-1 text-xs text-rose-400">{errors.githubUrl}</p>
                )}
              </div>
            </div>

            {/* Category */}
            <div>
              <span className="mb-2 block text-xs font-medium text-ivory">Category *</span>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES_ONLY.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleField('category', cat)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      form.category === cat
                        ? 'bg-white text-obsidian'
                        : 'border border-white/10 bg-white/[0.04] text-silvermist hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Technologies */}
            <div>
              <span className="mb-2 block text-xs font-medium text-ivory">
                Technologies Used * (max 8)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {TECH_SUGGESTIONS.map((tech) => {
                  const selected = form.technologies.includes(tech);
                  return (
                    <button
                      key={tech}
                      type="button"
                      onClick={() => toggleTech(tech)}
                      className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition ${
                        selected
                          ? 'border-auracyan/50 bg-auracyan/15 text-auracyan'
                          : 'border-white/10 bg-white/[0.03] text-silvermist hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {tech}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') addCustomTech(e);
                  }}
                  placeholder="Add custom technology (e.g. GSAP, Svelte)"
                  className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-white placeholder:text-silvermist/50 focus:border-auracyan/60 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addCustomTech}
                  className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-medium text-white hover:bg-white/15"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>

              {form.technologies.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {form.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-[11px] text-white"
                    >
                      {tech}
                      <button
                        type="button"
                        onClick={() => toggleTech(tech)}
                        aria-label={`Remove ${tech}`}
                        className="text-silvermist hover:text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              {errors.technologies && (
                <p className="mt-1 text-xs text-rose-400">{errors.technologies}</p>
              )}
            </div>

            {/* Screenshot Upload or URL */}
            <div>
              <span className="mb-2 block text-xs font-medium text-ivory">
                Project Screenshot / Thumbnail
              </span>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-white/20 bg-white/[0.03] px-4 py-3 text-xs font-medium text-ivory transition hover:border-auracyan/60 hover:bg-white/[0.06]">
                  <Upload className="h-4 w-4 text-auracyan" />
                  <span>
                    {form.thumbnailFile ? form.thumbnailFile.name : 'Upload Screenshot'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>

                <div className="relative">
                  <ImagePlus className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-silvermist" />
                  <input
                    type="text"
                    value={form.thumbnailUrl}
                    onChange={(e) => {
                      setPreviewDataUrl('');
                      setForm((prev) => ({
                        ...prev,
                        thumbnailFile: null,
                        thumbnailUrl: e.target.value,
                      }));
                    }}
                    placeholder="Or paste image URL (https://...)"
                    className="w-full rounded-2xl border border-white/10 bg-white/[0.04] py-3 pl-10 pr-4 text-xs text-white placeholder:text-silvermist/50 focus:border-auracyan/60 focus:outline-none"
                  />
                </div>
              </div>
              {errors.thumbnailUrl && (
                <p className="mt-1 text-xs text-rose-400">{errors.thumbnailUrl}</p>
              )}

              {/* Curated Art Presets */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-silvermist">Quick presets:</span>
                {PRESET_THUMBNAILS.map((src, idx) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => {
                      setPreviewDataUrl('');
                      setForm((prev) => ({
                        ...prev,
                        thumbnailFile: null,
                        thumbnailUrl: src,
                      }));
                    }}
                    className={`h-8 w-12 overflow-hidden rounded-lg border transition ${
                      form.thumbnailUrl === src && !previewDataUrl
                        ? 'border-auracyan ring-2 ring-auracyan/30'
                        : 'border-white/15 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={src} alt={`Preset ${idx + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-3.5 text-sm font-semibold text-obsidian shadow-[0_0_28px_rgba(255,255,255,0.2)] transition hover:bg-ivory disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Publishing Creation...</span>
                </>
              ) : (
                <span>Publish to FreeWill Community</span>
              )}
            </button>
          </form>

          {/* Live Card Preview */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 space-y-4">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-silvermist">
                Live Gallery Preview
              </p>
              <ProjectCard project={previewProject} />
              {!user && (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs text-silvermist">
                  Want a dedicated developer profile page with bio, skills, and total likes?{' '}
                  <Link to="/join" className="font-semibold text-auracyan hover:underline">
                    Create your FreeWill profile →
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
