import tailwindcssAnimate from 'tailwindcss-animate';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#141110',
        paper: '#f5efe2',
        blush: '#d66a4f',
        plum: '#5a3035',
        moss: '#59614a',
        ash: '#c9bea8',
      },
      boxShadow: {
        editorial: '0 24px 60px rgba(20, 17, 16, 0.08)',
      },
      letterSpacing: {
        editorial: '0.24em',
      },
    },
  },
  plugins: [tailwindcssAnimate],
};
