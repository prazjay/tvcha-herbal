/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: '#2563eb',
        'primary/10': 'rgba(37, 99, 235, 0.1)',
        charcoal: '#1a2421',
        ivory: '#f8faf8',
        offwhite: '#f5f7f5',
        dark: '#1a2e24',
        sage: '#2d5a4a',
        gold: '#c9a227',
        champagne: '#e8dcc4',
        mint: {
          200: '#c8e8cc',
          300: '#b8e4be',
          400: '#7dd68a',
          500: '#2d5a4a',
          600: '#234a3c',
        },
        secondary: '#2d5a4a',
      },
      backgroundImage: {
        'gradient-luxury': 'linear-gradient(165deg, #e8dcc4 0%, #f5f0e6 50%, #f8faf8 100%)',
        'gradient-gold': 'linear-gradient(135deg, #c9a227 0%, #e0c04a 50%, #d4af37 100%)',
      },
      boxShadow: {
        soft: '0 4px 24px rgba(45, 90, 74, 0.08)',
        luxury: '0 8px 32px rgba(45, 90, 74, 0.12)',
        glass: '0 8px 32px rgba(0, 0, 0, 0.08)',
      },
      borderColor: {
        'sage/10': 'rgba(45, 90, 74, 0.1)',
        'sage/20': 'rgba(45, 90, 74, 0.2)',
        'sage/30': 'rgba(45, 90, 74, 0.3)',
        'mint-200/30': 'rgba(200, 232, 204, 0.3)',
        'mint-200/60': 'rgba(200, 232, 204, 0.6)',
      },
    },
  },
  plugins: [],
}
