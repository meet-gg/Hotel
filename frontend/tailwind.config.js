/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0a0a0c',
        noir: {
          950: '#0e0e11',
          900: '#141418',
          800: '#1c1c22',
          700: '#26262e',
        },
        gold: {
          50: '#fdf8ef',
          100: '#f5ebd3',
          200: '#e8d4a2',
          300: '#d4b574',
          400: '#c49a55',
          500: '#9e7a3a',
        },
        sand: {
          50: '#f5f0e8',
          100: '#e6ddd0',
          200: '#bfb7a8',
          300: '#8e877a',
          400: '#6b655c',
        },
        warm: {
          50: '#faf9f7',
          100: '#f0ede8',
        },
      },
      fontFamily: {
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['Cormorant Garamond', 'Georgia', 'Cambria', 'serif'],
      },
      boxShadow: {
        subtle: '0 1px 2px rgba(0,0,0,0.08)',
        card: '0 4px 24px rgba(0,0,0,0.20)',
        elevated: '0 12px 40px rgba(0,0,0,0.32)',
        glow: '0 0 60px rgba(212,181,116,0.08)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.25rem',
        '4xl': '1.5rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out both',
        'slide-up': 'slideUp 0.6s ease-out both',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
