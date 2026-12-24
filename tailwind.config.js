/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#0F172A',
          navyLight: '#1E293B',
          teal: '#007F79',
          tealHover: '#006863',
          mint: '#E6F5F3',
        },
      },
      borderRadius: {
        card: '14px',
      },
    },
  },
  plugins: [],
};
