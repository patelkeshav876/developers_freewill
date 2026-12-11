import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Project } from '../models/Project.js';

export async function seedDatabaseIfEmpty() {
  const userCount = await User.countDocuments();
  const projectCount = await Project.countDocuments();
  if (userCount > 0 || projectCount > 0) {
    return { seeded: false };
  }

  const demoPasswordHash = await bcrypt.hash('freewill-demo-123', 10);

  const developers = await User.insertMany([
    {
      username: 'keshav',
      usernameLower: 'keshav',
      displayName: 'Keshav Verma',
      email: 'keshav@freewill.local',
      passwordHash: demoPasswordHash,
      avatar: '/covers/midnight-compile.svg',
      bio: 'Creative technologist crafting dark-mode audio interfaces, shaders, and frictionless developer tools.',
      skills: ['React', 'Web Audio', 'Tailwind CSS', 'Three.js', 'Node.js'],
      socialLinks: {
        github: 'https://github.com/freewill-dev',
        website: 'https://freewill.dev',
        twitter: 'https://x.com',
      },
    },
    {
      username: 'aria_glsl',
      usernameLower: 'aria_glsl',
      displayName: 'Aria Sato',
      email: 'aria@freewill.local',
      passwordHash: demoPasswordHash,
      avatar: '/covers/starlight-protocol.svg',
      bio: 'GLSL shader artist and generative sound explorer. Turning math equations into interactive midnight landscapes.',
      skills: ['WebGL', 'Three.js', 'Canvas API', 'TypeScript'],
      socialLinks: {
        github: 'https://github.com',
        website: 'https://example.com',
        twitter: 'https://x.com',
      },
    },
    {
      username: 'devon_craft',
      usernameLower: 'devon_craft',
      displayName: 'Devon Mercer',
      email: 'devon@freewill.local',
      passwordHash: demoPasswordHash,
      avatar: '/covers/obsidian-drift.svg',
      bio: 'Minimalist UI architect obsessed with typography, micro-interactions, and keyboard-first workflows.',
      skills: ['React', 'Framer Motion', 'CSS', 'JavaScript'],
      socialLinks: {
        github: 'https://github.com',
        website: 'https://example.com',
        twitter: '',
      },
    },
    {
      username: 'sol_arcade',
      usernameLower: 'sol_arcade',
      displayName: 'Sol Reyes',
      email: 'sol@freewill.local',
      passwordHash: demoPasswordHash,
      avatar: '/covers/horizon-zero.svg',
      bio: 'Indie game developer building zero-dependency browser worlds and rhythmic web audio puzzles.',
      skills: ['JavaScript', 'Canvas API', 'Web Audio', 'HTML'],
      socialLinks: {
        github: 'https://github.com',
        website: 'https://example.com',
        twitter: 'https://x.com',
      },
    },
  ]);

  const byName = new Map(developers.map((u) => [u.usernameLower, u._id]));

  await Project.insertMany([
    {
      title: 'SynthScape OS',
      developerUsername: 'keshav',
      author: byName.get('keshav'),
      description:
        'A browser-based spatial operating system combining ambient procedural audio, glassmorphic windows, and live shader wallpapers.',
      websiteUrl: 'https://synthscape-demo.example.com',
      githubUrl: 'https://github.com/freewill-dev/synthscape-os',
      thumbnail: '/projects/synthscape-os.svg',
      technologies: ['React', 'Web Audio', 'Tailwind CSS', 'Framer Motion'],
      category: 'Creative Websites',
      likesCount: 148,
      createdAt: new Date('2026-12-09T20:15:00.000Z'),
    },
    {
      title: 'Shader Garden',
      developerUsername: 'aria_glsl',
      author: byName.get('aria_glsl'),
      description:
        'An interactive WebGL playground where sine waves, reaction-diffusion fields, and cursor gravity blossom in real time.',
      websiteUrl: 'https://shadergarden.example.com',
      githubUrl: 'https://github.com/aria-glsl/shader-garden',
      thumbnail: '/projects/shader-garden.svg',
      technologies: ['WebGL', 'Three.js', 'TypeScript'],
      category: 'Experiments',
      likesCount: 214,
      createdAt: new Date('2026-12-08T16:40:00.000Z'),
    },
    {
      title: 'Monolith Folio',
      developerUsername: 'devon_craft',
      author: byName.get('devon_craft'),
      description:
        'Editorial dark-mode developer portfolio inspired by cinema title sequences, custom scroll choreography, and brutalist grids.',
      websiteUrl: 'https://monolith-folio.example.com',
      githubUrl: 'https://github.com/devon-craft/monolith-folio',
      thumbnail: '/projects/monolith-folio.svg',
      technologies: ['React', 'Framer Motion', 'CSS', 'JavaScript'],
      category: 'Portfolio',
      likesCount: 96,
      createdAt: new Date('2026-12-06T12:10:00.000Z'),
    },
    {
      title: 'Pulse Terminal',
      developerUsername: 'keshav',
      author: byName.get('keshav'),
      description:
        'Keyboard-driven ambient focus companion and Pomodoro telemetry dashboard designed for late-night engineering sprints.',
      websiteUrl: 'https://pulseterminal.example.com',
      githubUrl: 'https://github.com/freewill-dev/pulse-terminal',
      thumbnail: '/projects/pulse-terminal.svg',
      technologies: ['React', 'Node.js', 'Tailwind CSS'],
      category: 'Tools',
      likesCount: 173,
      createdAt: new Date('2026-12-05T09:05:00.000Z'),
    },
    {
      title: 'Orbital Drift',
      developerUsername: 'sol_arcade',
      author: byName.get('sol_arcade'),
      description:
        'Physics-based gravity slingshot game in pure Canvas 2D with dynamic synth audio feedback on every planetary orbit.',
      websiteUrl: 'https://orbitaldrift.example.com',
      githubUrl: 'https://github.com/sol-arcade/orbital-drift',
      thumbnail: '/projects/orbital-drift.svg',
      technologies: ['JavaScript', 'Canvas API', 'Web Audio', 'HTML'],
      category: 'Games',
      likesCount: 189,
      createdAt: new Date('2026-12-03T22:30:00.000Z'),
    },
    {
      title: 'TypeCraft Lab',
      developerUsername: 'devon_craft',
      author: byName.get('devon_craft'),
      description:
        'Interactive variable-font specimen laboratory for testing kinetic typography, optical sizing, and fluid type scales.',
      websiteUrl: 'https://typecraft.example.com',
      githubUrl: '',
      thumbnail: '/projects/typecraft-lab.svg',
      technologies: ['HTML', 'CSS', 'JavaScript'],
      category: 'Others',
      likesCount: 82,
      createdAt: new Date('2026-12-01T11:20:00.000Z'),
    },
  ]);

  console.log('[FreeWill DB] Seeded initial developers and projects.');
  return { seeded: true };
}

// Allow standalone CLI execution: `npm run seed`
const isDirectRun = process.argv[1] && process.argv[1].endsWith('seedData.js');
if (isDirectRun) {
  import('dotenv/config')
    .then(() => import('../config/db.js'))
    .then(async ({ connectDatabase, disconnectDatabase }) => {
      await connectDatabase();
      await seedDatabaseIfEmpty();
      await disconnectDatabase();
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
