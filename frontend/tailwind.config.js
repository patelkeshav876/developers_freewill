/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#050507',
        charcoal: '#0b0c10',
        graphite: '#13151c',
        slatecard: '#181b24',
        silvermist: '#a3aab8',
        ivory: '#f5f6f8',
        auragold: '#e8c589',
        auracyan: '#67d4e4',
        auraviolet: '#9c7cff',
      },
      fontFamily: {
        display: ['"Oswald"', '"Barlow Condensed"', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 60px -15px rgba(103, 212, 228, 0.28)',
        glass: '0 24px 64px -16px rgba(0, 0, 0, 0.65)',
      },
    },
  },
  plugins: [],
};
