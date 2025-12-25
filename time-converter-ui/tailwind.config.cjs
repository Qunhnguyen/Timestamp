/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#2563eb',
        accent: '#8b5cf6'
      },
      boxShadow: {
        soft: '0 20px 60px rgba(99, 102, 241, 0.15)'
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, #e0f2fe, #eef2ff, #e0f7ff)'
      }
    }
  },
  plugins: []
};
