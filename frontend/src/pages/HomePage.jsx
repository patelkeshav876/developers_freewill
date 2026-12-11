import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useMusic } from '../context/MusicContext';
import { useCommunity } from '../context/CommunityContext';
import FullScreenPlayer from '../components/music/FullScreenPlayer';
import CommunityHeroSection from '../components/community/CommunityHeroSection';
import AboutSection from '../components/community/AboutSection';
import ProjectCard from '../components/community/ProjectCard';
import ProjectDetailModal from '../components/community/ProjectDetailModal';

export default function HomePage() {
  const { zenMode } = useMusic();
  const { projects, toggleLike } = useCommunity();
  const communityRef = useRef(null);
  const [selectedProject, setSelectedProject] = useState(null);

  const featuredProjects = [...projects]
    .sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0))
    .slice(0, 3);

  const scrollToCommunity = () => {
    communityRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="pointer-events-none relative z-10">
      {/* Primary Full-Screen Music Experience */}
      <FullScreenPlayer showScrollCue onExploreClick={scrollToCommunity} />

      {/* Below-the-fold Community & Manifesto Sections (hidden during Zen Mode) */}
      {!zenMode && (
        <div
          ref={communityRef}
          className="pointer-events-auto relative bg-gradient-to-b from-obsidian/40 via-obsidian/90 to-obsidian"
        >
          <CommunityHeroSection />

          {/* Curated Community Creations Preview */}
          <section className="relative z-10 px-4 pb-10 sm:px-8">
            <div className="mx-auto max-w-7xl">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-auracyan">
                    Featured Creations
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                    Built Without Permission
                  </h2>
                </div>
                <Link
                  to="/explore"
                  className="group inline-flex items-center gap-2 text-sm font-medium text-ivory/85 transition hover:text-auracyan"
                >
                  <span>View all {projects.length} projects</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5 }}
                className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
              >
                {featuredProjects.map((project) => (
                  <ProjectCard
                    key={project._id}
                    project={project}
                    onLike={toggleLike}
                    onView={setSelectedProject}
                  />
                ))}
              </motion.div>
            </div>
          </section>

          <AboutSection />
        </div>
      )}

      <div className="pointer-events-auto">
        <ProjectDetailModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onLike={toggleLike}
        />
      </div>
    </div>
  );
}
