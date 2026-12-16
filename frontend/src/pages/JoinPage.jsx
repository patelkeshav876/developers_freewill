import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCommunity } from '../context/CommunityContext';
import { useTheme } from '../context/ThemeContext';
import ThemeSwitchPill from '../components/common/ThemeSwitchPill';
import { TECH_SUGGESTIONS } from '../data/sampleProjects';

const AVATAR_PRESETS = [
  '/covers/midnight-compile.svg',
  '/covers/starlight-protocol.svg',
  '/covers/obsidian-drift.svg',
  '/covers/neon-solitude.svg',
  '/covers/horizon-zero.svg',
];

export default function JoinPage() {
  const { isLight } = useTheme();
  const { user, login, register } = useAuth();
  const { fetchDevelopers } = useCommunity();
  const navigate = useNavigate();

  const [mode, setMode] = useState('register'); // 'register' | 'login'
  const [form, setForm] = useState({
    username: '',
    displayName: '',
    email: '',
    password: '',
    bio: '',
    avatar: AVATAR_PRESETS[0],
    skills: ['React', 'JavaScript'],
    github: '',
    website: '',
    twitter: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (user) {
    return <Navigate to={`/profile/${encodeURIComponent(user.username)}`} replace />;
  }

  const toggleSkill = (skill) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter((s) => s !== skill)
        : [...prev.skills, skill].slice(0, 10),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      let authedUser;
      if (mode === 'login') {
        authedUser = await login({
          identifier: form.email.trim() || form.username.trim(),
          password: form.password,
        });
      } else {
        if (!/^[a-zA-Z0-9_-]{3,24}$/.test(form.username.trim())) {
          throw new Error('Username must be 3–24 characters using letters, numbers, _ or -.');
        }
        if (form.password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }
        authedUser = await register({
          username: form.username.trim(),
          displayName: form.displayName.trim() || form.username.trim(),
          email: form.email.trim(),
          password: form.password,
          bio: form.bio.trim(),
          avatar: form.avatar,
          skills: form.skills,
          socialLinks: {
            github: form.github.trim(),
            website: form.website.trim(),
            twitter: form.twitter.trim(),
          },
        });
      }
      await fetchDevelopers();
      navigate(`/profile/${encodeURIComponent(authedUser.username)}`);
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`pointer-events-auto relative z-10 flex min-h-screen flex-col items-center justify-center px-4 pb-28 pt-24 transition-colors duration-500 ${
        isLight ? 'bg-offwhite/92 halftone-paper' : 'bg-obsidian/75'
      }`}
    >
      <div className="mb-4 flex w-full max-w-2xl justify-end">
        <ThemeSwitchPill compact />
      </div>
      <div className="w-full max-w-2xl rounded-[2rem] glass-panel-strong p-6 sm:p-10 shadow-glass">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-auracyan">
              <Sparkles className="h-3.5 w-3.5" />
              FreeWill Identity
            </span>
            <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
              {mode === 'register' ? 'Create Your Developer Profile' : 'Welcome Back, Creator'}
            </h1>
          </div>

          <div
            className={`flex rounded-full p-1 ${
              isLight ? 'border-2 border-ink bg-cream' : 'border border-white/10 bg-white/5'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                mode === 'register'
                  ? isLight
                    ? 'bg-cobalt text-offwhite'
                    : 'bg-white text-obsidian'
                  : isLight
                    ? 'text-ink/70 hover:text-ink'
                    : 'font-semibold text-silvermist hover:text-white'
              }`}
            >
              Join FreeWill
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                mode === 'login'
                  ? isLight
                    ? 'bg-cobalt text-offwhite'
                    : 'bg-white text-obsidian'
                  : isLight
                    ? 'text-ink/70 hover:text-ink'
                    : 'font-semibold text-silvermist hover:text-white'
              }`}
            >
              Sign In
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {error && (
            <div className="rounded-2xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ivory" htmlFor="login-id">
                  Email or Username
                </label>
                <input
                  id="login-id"
                  type="text"
                  required
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="you@domain.com or username"
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white focus:border-auracyan/60 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ivory" htmlFor="login-pass">
                  Password
                </label>
                <input
                  id="login-pass"
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white focus:border-auracyan/60 focus:outline-none"
                />
              </div>
            </>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ivory" htmlFor="reg-user">
                    Username *
                  </label>
                  <input
                    id="reg-user"
                    type="text"
                    required
                    value={form.username}
                    onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
                    placeholder="keshav_dev"
                    className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white focus:border-auracyan/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ivory" htmlFor="reg-name">
                    Display Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    value={form.displayName}
                    onChange={(e) => setForm((p) => ({ ...p, displayName: e.target.value }))}
                    placeholder="Keshav Verma"
                    className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white focus:border-auracyan/60 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ivory" htmlFor="reg-email">
                    Email *
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="creator@example.com"
                    className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white focus:border-auracyan/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ivory" htmlFor="reg-pass">
                    Password *
                  </label>
                  <input
                    id="reg-pass"
                    type="password"
                    required
                    value={form.password}
                    onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                    placeholder="Min. 6 characters"
                    className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white focus:border-auracyan/60 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <span className="mb-2 block text-xs font-medium text-ivory">Choose Avatar</span>
                <div className="flex flex-wrap items-center gap-3">
                  {AVATAR_PRESETS.map((src) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, avatar: src }))}
                      className={`h-12 w-12 overflow-hidden rounded-2xl border transition ${
                        form.avatar === src
                          ? 'border-auracyan ring-2 ring-auracyan/40 scale-105'
                          : 'border-white/15 opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img src={src} alt="Avatar choice" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-ivory" htmlFor="reg-bio">
                  Short Bio
                </label>
                <textarea
                  id="reg-bio"
                  rows={2}
                  value={form.bio}
                  onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                  placeholder="What do you love building after midnight?"
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white focus:border-auracyan/60 focus:outline-none"
                />
              </div>

              <div>
                <span className="mb-2 block text-xs font-medium text-ivory">Skills &amp; Technologies</span>
                <div className="flex flex-wrap gap-1.5">
                  {TECH_SUGGESTIONS.map((skill) => {
                    const active = form.skills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition ${
                          active
                            ? isLight
                              ? 'border-ink bg-butter font-bold text-ink'
                              : 'border-auracyan/50 bg-auracyan/15 text-auracyan'
                            : isLight
                              ? 'border-ink/30 bg-white text-ink/75 hover:border-ink hover:text-ink'
                              : 'border-white/10 bg-white/[0.03] text-silvermist hover:text-white'
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="url"
                  value={form.github}
                  onChange={(e) => setForm((p) => ({ ...p, github: e.target.value }))}
                  placeholder="GitHub URL"
                  aria-label="GitHub URL"
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-white focus:border-auracyan/60 focus:outline-none"
                />
                <input
                  type="url"
                  value={form.website}
                  onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
                  placeholder="Personal Website URL"
                  aria-label="Personal Website URL"
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-white focus:border-auracyan/60 focus:outline-none"
                />
                <input
                  type="url"
                  value={form.twitter}
                  onChange={(e) => setForm((p) => ({ ...p, twitter: e.target.value }))}
                  placeholder="X / Twitter URL"
                  aria-label="X or Twitter URL"
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-white focus:border-auracyan/60 focus:outline-none"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={submitting}
            className={`flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold transition disabled:opacity-60 ${
              isLight
                ? 'border-2 border-ink bg-cherry text-offwhite shadow-[4px_4px_0px_#171717] hover:bg-tangerine hover:text-ink'
                : 'bg-white font-semibold text-obsidian hover:bg-ivory'
            }`}
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{mode === 'register' ? 'Create Developer Profile' : 'Sign In'}</span>
          </button>
        </form>
      </div>
    </motion.div>
  );
}
