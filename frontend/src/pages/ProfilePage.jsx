import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Code2, Edit3, Github, Globe, Heart, Loader2, Plus, Save, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCommunity } from '../context/CommunityContext';
import { useTheme } from '../context/ThemeContext';
import ThemeSwitchPill from '../components/common/ThemeSwitchPill';
import ProjectCard from '../components/community/ProjectCard';
import ProjectDetailModal from '../components/community/ProjectDetailModal';

export default function ProfilePage() {
  const { isLight } = useTheme();
  const { username } = useParams();
  const { user: authUser, updateProfile } = useAuth();
  const { getDeveloperByUsername, toggleLike, deleteProject, projects: allProjects, fetchDevelopers } =
    useCommunity();

  const [profile, setProfile] = useState(null);
  const [userProjects, setUserProjects] = useState([]);
  const [totalLikes, setTotalLikes] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedProject, setSelectedProject] = useState(null);

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    displayName: '',
    bio: '',
    skillsText: '',
    avatar: '',
    github: '',
    website: '',
    twitter: '',
  });

  const isOwner =
    Boolean(authUser?.username) &&
    authUser.username.toLowerCase() === String(username || '').toLowerCase();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    getDeveloperByUsername(username)
      .then((data) => {
        if (!active) return;
        setProfile(data.user);
        setUserProjects(data.projects || []);
        setTotalLikes(data.totalLikes ?? 0);
        setEditForm({
          displayName: data.user?.displayName || data.user?.username || '',
          bio: data.user?.bio || '',
          skillsText: (data.user?.skills || []).join(', '),
          avatar: data.user?.avatar || '/covers/midnight-compile.svg',
          github: data.user?.socialLinks?.github || '',
          website: data.user?.socialLinks?.website || '',
          twitter: data.user?.socialLinks?.twitter || '',
        });
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Developer profile not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [username, getDeveloperByUsername, allProjects]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const skills = editForm.skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12);

      const updated = await updateProfile({
        displayName: editForm.displayName.trim(),
        bio: editForm.bio.trim(),
        avatar: editForm.avatar.trim(),
        skills,
        socialLinks: {
          github: editForm.github.trim(),
          website: editForm.website.trim(),
          twitter: editForm.twitter.trim(),
        },
      });
      setProfile(updated);
      setEditing(false);
      fetchDevelopers();
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div
        className={`pointer-events-auto relative z-10 flex min-h-screen items-center justify-center pt-24 ${
          isLight ? 'bg-offwhite/92 halftone-paper text-cobalt' : 'bg-obsidian/75'
        }`}
      >
        <Loader2 className={`h-8 w-8 animate-spin ${isLight ? 'text-cobalt' : 'text-auracyan'}`} />
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div
        className={`pointer-events-auto relative z-10 flex min-h-screen items-center justify-center px-4 pt-24 ${
          isLight ? 'bg-offwhite/92 halftone-paper' : 'bg-obsidian/75'
        }`}
      >
        <div className="max-w-md rounded-3xl glass-panel p-8 text-center">
          <h1 className="font-display text-2xl font-bold text-white">Profile Not Found</h1>
          <p className="mt-2 text-sm text-silvermist">{error}</p>
          <Link
            to="/community"
            className="mt-6 inline-block rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-obsidian"
          >
            Back to Community
          </Link>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`pointer-events-auto relative z-10 min-h-screen px-4 pb-28 pt-12 transition-colors duration-500 sm:px-8 sm:pt-16 ${
        isLight ? 'bg-offwhite/92 halftone-paper' : 'bg-obsidian/75'
      }`}
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-4 flex justify-end">
          <ThemeSwitchPill compact />
        </div>
        {/* Profile Hero Card */}
        <div className="rounded-[2rem] glass-panel-strong p-6 sm:p-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <img
                src={profile?.avatar || '/covers/midnight-compile.svg'}
                alt={profile?.displayName || profile?.username}
                className="h-24 w-24 rounded-3xl object-cover ring-2 ring-white/15"
              />
              <div>
                <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
                  {profile?.displayName || profile?.username}
                </h1>
                <p className="mt-1 font-mono text-sm text-auracyan">@{profile?.username}</p>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-silvermist">
                  {profile?.bio || 'Crafting websites, tools, and experiments on FreeWill.'}
                </p>

                {/* Social Links */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {profile?.socialLinks?.github && (
                    <a
                      href={profile.socialLinks.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs text-ivory hover:border-white/30"
                    >
                      <Github className="h-3.5 w-3.5" />
                      <span>GitHub</span>
                    </a>
                  )}
                  {profile?.socialLinks?.website && (
                    <a
                      href={profile.socialLinks.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs text-ivory hover:border-white/30"
                    >
                      <Globe className="h-3.5 w-3.5 text-auracyan" />
                      <span>Website</span>
                    </a>
                  )}
                  {profile?.socialLinks?.twitter && (
                    <a
                      href={profile.socialLinks.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs text-ivory hover:border-white/30"
                    >
                      <span>X / Social</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Stats & Owner Controls */}
            <div className="flex flex-col items-start gap-3 md:items-end">
              <div className="flex gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-1.5 font-display text-xl font-bold text-white">
                    <Code2 className="h-4 w-4 text-auracyan" />
                    <span>{userProjects.length}</span>
                  </div>
                  <p className="text-[11px] text-silvermist">Projects</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-1.5 font-display text-xl font-bold text-white">
                    <Heart className="h-4 w-4 text-rose-400" />
                    <span>{totalLikes}</span>
                  </div>
                  <p className="text-[11px] text-silvermist">Likes Received</p>
                </div>
              </div>

              {isOwner && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
                  >
                    {editing ? <X className="h-3.5 w-3.5" /> : <Edit3 className="h-3.5 w-3.5" />}
                    <span>{editing ? 'Cancel Edit' : 'Edit Profile'}</span>
                  </button>
                  <Link
                    to="/submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-obsidian transition hover:bg-ivory"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>New Project</span>
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Skills */}
          {(profile?.skills || []).length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-5">
              {profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs text-ivory/90"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}

          {/* Inline Edit Profile Form */}
          {editing && isOwner && (
            <form
              onSubmit={handleSaveProfile}
              className={`mt-6 space-y-4 rounded-2xl p-5 ${
                isLight
                  ? 'border-2 border-ink bg-cream'
                  : 'border border-white/12 bg-black/35'
              }`}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-silvermist">Display Name</label>
                  <input
                    type="text"
                    value={editForm.displayName}
                    onChange={(e) => setEditForm((p) => ({ ...p, displayName: e.target.value }))}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-auracyan/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-silvermist">Avatar URL</label>
                  <input
                    type="text"
                    value={editForm.avatar}
                    onChange={(e) => setEditForm((p) => ({ ...p, avatar: e.target.value }))}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-auracyan/60 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-silvermist">Short Bio</label>
                <textarea
                  rows={2}
                  value={editForm.bio}
                  onChange={(e) => setEditForm((p) => ({ ...p, bio: e.target.value }))}
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-auracyan/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-silvermist">
                  Skills &amp; Technologies (comma-separated)
                </label>
                <input
                  type="text"
                  value={editForm.skillsText}
                  onChange={(e) => setEditForm((p) => ({ ...p, skillsText: e.target.value }))}
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm text-white focus:border-auracyan/60 focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="url"
                  placeholder="GitHub URL"
                  value={editForm.github}
                  onChange={(e) => setEditForm((p) => ({ ...p, github: e.target.value }))}
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-white"
                />
                <input
                  type="url"
                  placeholder="Website URL"
                  value={editForm.website}
                  onChange={(e) => setEditForm((p) => ({ ...p, website: e.target.value }))}
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-white"
                />
                <input
                  type="url"
                  placeholder="X / Twitter URL"
                  value={editForm.twitter}
                  onChange={(e) => setEditForm((p) => ({ ...p, twitter: e.target.value }))}
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-white"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold text-obsidian hover:bg-ivory disabled:opacity-60"
              >
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                <span>Save Changes</span>
              </button>
            </form>
          )}
        </div>

        {/* Submitted Projects */}
        <div className="mt-10">
          <h2
            className={`text-2xl font-bold ${
              isLight ? 'font-poster uppercase text-ink' : 'font-display text-white'
            }`}
          >
            Submitted Projects ({userProjects.length})
          </h2>

          {userProjects.length === 0 ? (
            <div className="mt-6 rounded-3xl glass-panel p-10 text-center">
              <p className="text-sm text-silvermist">No creations published yet.</p>
              {isOwner && (
                <Link
                  to="/submit"
                  className="mt-4 inline-block rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-obsidian"
                >
                  Share Your First Creation
                </Link>
              )}
            </div>
          ) : (
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {userProjects.map((project) => (
                <ProjectCard
                  key={project._id}
                  project={project}
                  onLike={toggleLike}
                  onView={setSelectedProject}
                  canDelete={isOwner}
                  onDelete={async (id) => {
                    try {
                      await deleteProject(id);
                    } catch (err) {
                      setError(err.message || 'Unable to delete project.');
                    }
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onLike={toggleLike}
      />
    </motion.div>
  );
}
