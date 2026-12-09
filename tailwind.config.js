/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#242723',
        muted: '#777c74',
        paper: '#f7f7f4',
        accent: '#567c63',
      },
      boxShadow: {
        soft: '0 18px 55px rgba(32, 42, 34, 0.12)',
      },
    },
  },
  plugins: [],
}
