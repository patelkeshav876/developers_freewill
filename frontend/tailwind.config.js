/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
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
        // Gen-Z Editorial Light Mode palette
        cobalt: '#304FC5',
        butter: '#FFF06A',
        cream: '#FFF0B5',
        offwhite: '#FFF9E9',
        cherry: '#E93632',
        tangerine: '#F47732',
        ink: '#171717',
        poppink: '#FF6BC9',
      },
      fontFamily: {
        display: ['"Oswald"', '"Barlow Condensed"', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        editorial: ['"Fraunces"', '"Instrument Serif"', 'Georgia', 'serif'],
        poster: ['"Anton"', '"Oswald"', 'system-ui', 'sans-serif'],
        bubble: ['"Titan One"', '"Anton"', 'system-ui', 'sans-serif'],
        zine: ['"Syne"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 60px -15px rgba(103, 212, 228, 0.28)',
        glass: '0 24px 64px -16px rgba(0, 0, 0, 0.65)',
        ink: '6px 6px 0px #171717',
        'ink-lg': '10px 10px 0px #171717',
      },
    },
  },
  plugins: [],
};
