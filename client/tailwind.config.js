/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        burgundy: {
          DEFAULT: '#72001F',
          dark: '#570017',
          light: '#8E1736'
        },
        cream: {
          DEFAULT: '#FFF8EF',
          soft: '#FFFDF8',
          warm: '#F9EFE2'
        },
        gold: {
          DEFAULT: '#A66A27',
          light: '#C99652',
          pale: '#E9D3B0'
        },
        espresso: '#26180F',
        beige: '#E7D8C7'
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Lato"', 'system-ui', '-apple-system', 'sans-serif']
      },
      boxShadow: {
        boutique: '0 10px 30px -10px rgba(38, 24, 15, 0.08)',
        'boutique-hover': '0 18px 40px -12px rgba(114, 0, 31, 0.14)'
      },
      keyframes: {
        fadeSlideUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        }
      },
      animation: {
        'fade-slide-up': 'fadeSlideUp 0.55s ease-out both'
      }
    }
  },
  plugins: []
};
