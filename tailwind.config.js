/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        choc: {
          dark: '#7F1B46',        // Primary Deep Strawberry Burgundy
          cocoa: '#A94D69',       // Secondary Berry Rose
          rich: '#351923',        // Dark Text / Borders
          cream: '#FFF5EC',       // Warm Ivory
          ivory: '#F5DDD4',       // Soft Blush Tint
          blush: '#E8C6B9',       // Soft Blush
          dusty: '#D99F98',       // Light Dusty Strawberry Pink
          gold: '#C6A15B',        // Champagne Gold
          'gold-light': '#E7CC92',
          'gold-dark': '#9A7432',
          muted: '#6B4350'
        }
      },
      fontFamily: {
        display: ['Montserrat', 'sans-serif'],
        sans: ['"Segoe UI"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif']
      }
    }
  },
  plugins: []
};
