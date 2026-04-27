/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'dash-bg': '#0a0f1c',
        'dash-card': '#111827',
        'dash-card2': '#0f172a',
        'dash-border': '#1e293b',
        'dash-hover': '#1a2540',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
