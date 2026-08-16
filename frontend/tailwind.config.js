/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Urbanist', 'sans-serif'],
      },
      colors: {
        aurora: {
          base: '#09090b',
          surface: '#18181b',
          'surface-elevated': '#27272a',
          'surface-card': '#121215',
          input: '#0d0d10',
          border: '#27272a',
          'border-muted': '#3f3f46',
          cyan: '#00d4ff',
          blue: '#2563eb',
          'blue-hover': '#3b82f6',
        },
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};
