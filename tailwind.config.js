/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        choc: {
          dark: '#351A16',        // Restored Dark Chocolate Brown
          cocoa: '#4A241E',       // Deep Cocoa
          rich: '#633A2B',        // Rich Brown
          cream: '#FFF8EF',       // Warm Cream
          ivory: '#F7EFE4',       // Ivory
          gold: '#C6A15B',        // Champagne Gold
          'gold-light': '#DEC084',
          'gold-dark': '#9A7432',
          muted: '#5C3A31',
          berry: '#86234F',       // Deep Strawberry Pink
          rose: '#B85D78',        // Rose Pink
          blush: '#E5A6A0'        // Soft Blush Pink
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
