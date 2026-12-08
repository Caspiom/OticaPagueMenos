/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'brand-yellow': '#F5C800',
        'brand-yellow-hover': '#FFD83D',
        'brand-black': '#0D0D0D',
        'brand-surface': '#161616',
        'brand-surface-2': '#222220',
        'brand-paper': '#F3F1EC',
        // Texto: todas as combinações passam no WCAG AA sobre brand-black
        ink: '#F5F5F2',
        'ink-soft': '#D6D6D0',
        'ink-muted': '#B8B8B2',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        site: '1200px',
      },
    },
  },
  plugins: [],
}
