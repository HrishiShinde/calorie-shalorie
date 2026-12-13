/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
      },
      colors: {
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        body: 'var(--body)',
        paper: 'var(--paper)',
        surface: 'var(--surface)',
        elevated: 'var(--elevated)',
        line: 'var(--line)',
        accent: 'var(--accent)',
        sage: 'var(--sage)',
        honey: 'var(--honey)',
        danger: 'var(--danger)',
        'danger-soft': 'var(--danger-soft)',
      },
      boxShadow: {
        soft: 'var(--shadow-soft)',
        card: 'var(--shadow-card)',
      },
    },
  },
  plugins: [],
}
