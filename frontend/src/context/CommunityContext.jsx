import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_DEVELOPERS, INITIAL_PROJECTS } from '../data/sampleProjects';
import { apiRequest } from '../services/api';

const CommunityContext = createContext(null);

export function CommunityProvider({ children }) {
  const [projects, setProjects] = useState(INITIAL_PROJECTS);
  const [developers, setDevelopers] = useState(INITIAL_DEVELOPERS);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [projectsError, setProjectsError] = useState(null);
  const [backendConnected, setBackendConnected] = useState(false);

  const fetchProjects = useCallback(async (params = {}) => {
    setLoadingProjects(true);
    setProjectsError(null);
    try {
      const qs = new URLSearchParams();
      if (params.search) qs.set('search', params.search);
      if (params.category && params.category !== 'All') qs.set('category', params.category);
      if (params.tech && params.tech !== 'All') qs.set('tech', params.tech);
      if (params.sort) qs.set('sort', params.sort);

      const query = qs.toString() ? `?${qs.toString()}` : '';
      const data = await apiRequest(`/projects${query}`);
      setProjects(Array.isArray(data.projects) ? data.projects : []);
      setBackendConnected(true);
    } catch {
      // Graceful fallback so frontend works cleanly even before backend starts
      setBackendConnected(false);
    } finally {
      setLoadingProjects(false);
    }
  }, []);

  const fetchDevelopers = useCallback(async () => {
    try {
      const data = await apiRequest('/users');
      if (Array.isArray(data.users) && data.users.length > 0) {
        setDevelopers(data.users);
        setBackendConnected(true);
      }
    } catch {
      // Keep local sample developers when backend is offline
    }
  }, []);

  useEffect(() => {
    fetchProjects();
    fetchDevelopers();
  }, [fetchProjects, fetchDevelopers]);

  const toggleLike = useCallback(
    async (projectId) => {
      // Optimistic toggle
      setProjects((prev) =>
        prev.map((p) => {
          if (p._id !== projectId) return p;
          const nextLiked = !p.likedByUser;
          return {
            ...p,
            likedByUser: nextLiked,
            likesCount: Math.max(0, (p.likesCount || 0) + (nextLiked ? 1 : -1)),
          };
        })
      );

      if (!backendConnected) return;

      try {
        const data = await apiRequest(`/projects/${projectId}/like`, { method: 'POST' });
        if (data.project) {
          setProjects((prev) =>
            prev.map((p) => (p._id === projectId ? { ...p, ...data.project } : p))
          );
        }
      } catch {
        // Revert optimistic update on failure
        setProjects((prev) =>
          prev.map((p) => {
            if (p._id !== projectId) return p;
            const reverted = !p.likedByUser;
            return {
              ...p,
              likedByUser: reverted,
              likesCount: Math.max(0, (p.likesCount || 0) + (reverted ? 1 : -1)),
            };
          })
        );
      }
    },
    [backendConnected]
  );

  const createProject = useCallback(
    async (payload) => {
      if (backendConnected) {
        const isFormData = payload instanceof FormData;
        const data = await apiRequest('/projects', {
          method: 'POST',
          body: isFormData ? payload : JSON.stringify(payload),
        });
        if (data.project) {
          setProjects((prev) => [data.project, ...prev]);
        }
        return data.project;
      }

      // Offline fallback if backend server isn't running yet
      const raw = payload instanceof FormData ? Object.fromEntries(payload.entries()) : payload;
      let parsedTech = raw.technologies;
      if (typeof parsedTech === 'string') {
        try {
          parsedTech = JSON.parse(parsedTech);
        } catch {
          parsedTech = parsedTech.split(',').map((t) => t.trim()).filter(Boolean);
        }
      }
      const created = {
        _id: `local-${Date.now()}`,
        title: raw.title,
        developerUsername: raw.developerUsername,
        description: raw.description,
        websiteUrl: raw.websiteUrl,
        githubUrl: raw.githubUrl || '',
        thumbnail: raw.thumbnail || '/projects/synthscape-os.svg',
        technologies: Array.isArray(parsedTech) ? parsedTech : [],
        category: raw.category || 'Creative Websites',
        likesCount: 1,
        likedByUser: true,
        createdAt: new Date().toISOString(),
      };
      setProjects((prev) => [created, ...prev]);
      return created;
    },
    [backendConnected]
  );

  const deleteProject = useCallback(
    async (projectId) => {
      if (backendConnected && !String(projectId).startsWith('local-')) {
        await apiRequest(`/projects/${encodeURIComponent(projectId)}`, {
          method: 'DELETE',
        });
      }
      setProjects((prev) => prev.filter((p) => p._id !== projectId));
    },
    [backendConnected]
  );

  const getDeveloperByUsername = useCallback(
    async (username) => {
      try {
        const data = await apiRequest(`/users/${encodeURIComponent(username)}`);
        return data;
      } catch {
        const localUser = developers.find(
          (d) => d.username.toLowerCase() === username.toLowerCase()
        );
        const userProjects = projects.filter(
          (p) => p.developerUsername?.toLowerCase() === username.toLowerCase()
        );
        if (!localUser && userProjects.length === 0) {
          throw new Error('Developer profile not found');
        }
        const totalLikes = userProjects.reduce((sum, item) => sum + (item.likesCount || 0), 0);
        return {
          user: localUser || {
            username,
            displayName: username,
            avatar: '/covers/obsidian-drift.svg',
            bio: 'Independent developer building with FreeWill.',
            skills: [],
            socialLinks: {},
          },
          projects: userProjects,
          totalLikes,
        };
      }
    },
    [developers, projects]
  );

  return (
    <CommunityContext.Provider
      value={{
        projects,
        developers,
        loadingProjects,
        projectsError,
        backendConnected,
        fetchProjects,
        fetchDevelopers,
        toggleLike,
        createProject,
        deleteProject,
        getDeveloperByUsername,
      }}
    >
      {children}
    </CommunityContext.Provider>
  );
}

export function useCommunity() {
  const ctx = useContext(CommunityContext);
  if (!ctx) {
    throw new Error('useCommunity must be used inside CommunityProvider');
  }
  return ctx;
}
