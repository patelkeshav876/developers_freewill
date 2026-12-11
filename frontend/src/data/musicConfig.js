/**
 * FreeWill Music Configuration
 * -----------------------------------------------------------------------------
 * Add or replace your own licensed / original audio files, cover art, and HD
 * background images right here.
 *
 * Each track also defines an optional `scene` (`'floating-meadow'` | `'meadow-blush'` | `'artwork'`)
 * and `sceneConfig` so the 3D background atmosphere morphs automatically with the music.
 */

export const MUSIC_PLAYLISTS = [
  {
    id: 'all',
    name: 'All Sessions',
    description: 'Complete curated soundscape for late-night creation.',
  },
  {
    id: 'deep-focus',
    name: 'Deep Focus',
    description: 'Minimal harmonic textures built for unbroken flow state.',
  },
  {
    id: 'midnight-synth',
    name: 'Midnight Synth',
    description: 'Warm analog pads and crystalline ambient arpeggios.',
  },
  {
    id: 'horizon',
    name: 'Horizon Drift',
    description: 'Spacious melodic electronica for visual exploration.',
  },
];

export const MUSIC_TRACKS = [
  {
    id: 'midnight-compile',
    title: 'Midnight Compile',
    artist: 'FreeWill Studio',
    album: 'Flow State Vol. I',
    playlist: 'deep-focus',
    mood: 'Calm • 86 BPM',
    accentColor: '#67d4e4',
    audioSrc: '/music/midnight-compile.wav',
    coverImage: '/covers/midnight-compile.svg',
    backgroundImage: '/backgrounds/midnight-compile.svg',
    scene: 'meadow-blush',
    sceneConfig: {
      sky: { top: '#212746', horizon: '#D58496', glow: '#FFBE8C' },
      day: { cycle: false, time: 18.2, length: 90 },
      flowers: 4.5,
      haze: 5.5,
    },
    licenseNote: 'Original FreeWill generative ambient audio',
  },
  {
    id: 'starlight-protocol',
    title: 'Starlight Protocol',
    artist: 'Keshav & Synth Collective',
    album: 'Nocturnal Signals',
    playlist: 'midnight-synth',
    mood: 'Dreamy • 82 BPM',
    accentColor: '#9c7cff',
    audioSrc: '/music/starlight-protocol.wav',
    coverImage: '/covers/starlight-protocol.svg',
    backgroundImage: '/backgrounds/starlight-protocol.svg',
    scene: 'floating-meadow',
    sceneConfig: {
      palette: { sky: 'dusk', grass: 'emerald', flowers: 'blush' },
      meadow: { grass: 7, flowers: 6, trees: 6, butterflies: 6 },
      look: { glow: 5.5, rays: 5, grain: 2.5, vignette: 2.5 },
    },
    licenseNote: 'Original FreeWill generative ambient audio',
  },
  {
    id: 'obsidian-drift',
    title: 'Obsidian Drift',
    artist: 'FreeWill Studio',
    album: 'Zero Permission',
    playlist: 'deep-focus',
    mood: 'Atmospheric • 76 BPM',
    accentColor: '#e8c589',
    audioSrc: '/music/obsidian-drift.wav',
    coverImage: '/covers/obsidian-drift.svg',
    backgroundImage: '/backgrounds/obsidian-drift.svg',
    scene: 'floating-meadow',
    sceneConfig: {
      palette: { sky: 'mist', grass: 'olive', flowers: 'snow' },
      meadow: { grass: 7, flowers: 5.5, trees: 6, butterflies: 4 },
      look: { glow: 4.5, rays: 4, grain: 3, vignette: 2.5 },
    },
    licenseNote: 'Original FreeWill generative ambient audio',
  },
  {
    id: 'neon-solitude',
    title: 'Neon Solitude',
    artist: 'Aura Engine',
    album: 'Glass & Voltage',
    playlist: 'midnight-synth',
    mood: 'Melodic • 90 BPM',
    accentColor: '#5eead4',
    audioSrc: '/music/neon-solitude.wav',
    coverImage: '/covers/neon-solitude.svg',
    backgroundImage: '/backgrounds/neon-solitude.svg',
    scene: 'meadow-blush',
    sceneConfig: {
      sky: { top: '#E2A8AE', horizon: '#F8A68E', glow: '#FFCB8C' },
      day: { cycle: false, time: 18, length: 90 },
      flowers: 5.2,
      haze: 5,
    },
    licenseNote: 'Original FreeWill generative ambient audio',
  },
  {
    id: 'horizon-zero',
    title: 'Horizon Zero',
    artist: 'FreeWill Collective',
    album: 'Unlimited Canvas',
    playlist: 'horizon',
    mood: 'Uplifting • 88 BPM',
    accentColor: '#f4a261',
    audioSrc: '/music/horizon-zero.wav',
    coverImage: '/covers/horizon-zero.svg',
    backgroundImage: '/backgrounds/horizon-zero.svg',
    scene: 'floating-meadow',
    sceneConfig: {
      palette: { sky: 'golden', grass: 'golden', flowers: 'sunset' },
      meadow: { grass: 7, flowers: 6.5, trees: 6, butterflies: 6 },
      look: { glow: 6, rays: 6, grain: 2.5, vignette: 2 },
    },
    licenseNote: 'Original FreeWill generative ambient audio',
  },
];
