/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { 500: '#4f6ef7', 600: '#3b5af5', 700: '#2a47e8' },
        accent: { 400: '#22d3ee', 500: '#06b6d4' },
        surface: { 900: '#0a0f1e', 800: '#0d1426', 700: '#111827', 600: '#1a2235', 500: '#1e2d45' }
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
