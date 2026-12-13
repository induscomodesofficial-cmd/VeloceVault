/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        obsidian: {
          950: '#070709',
          900: '#0D0E12',
          800: '#14161D',
          700: '#1D202A',
        },
        ambervault: {
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#EA580C',
        },
      },
      boxShadow: {
        amberGlow: '0 0 40px -10px rgba(245, 158, 11, 0.25)',
      },
    },
  },
  plugins: [],
};