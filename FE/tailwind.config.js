/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'Inter', 'sans-serif'],
      },
      colors: {
        forest: {
          950: '#2C221E',
          900: '#352924',
          850: '#382C26',
          800: '#3D302A',
          750: '#3D302A',
          700: '#463730',
          600: '#9D4C2B',
          500: '#B85D38',
          400: '#D99B43',
          300: '#E3B266',
          200: '#E0B882',
          100: '#F7ECE6',
          50: '#FAF8F5',
        },
        canvas: '#FAF8F5',
        cardborder: '#EAE3DA',
        headerborder: '#EDE6DD',
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 24, 40, 0.03)',
        soft: '0 4px 16px rgba(22, 38, 33, 0.06)',
      },
    },
  },
  plugins: [],
};

