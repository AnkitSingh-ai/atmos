/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: '#09090f',
        card: '#13131f',
        card2: '#1a1a2e',
        accent: '#4f8ef7',
        good: '#38d9a9',
        warn: '#f0a44f',
        danger: '#f06060',
        violet: '#c060f0',
        amber: '#f0c060',
        t1: '#f0f0ff',
        t2: '#9898b8',
        t3: '#5c5c80',
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Syne', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
