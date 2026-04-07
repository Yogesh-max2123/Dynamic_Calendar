/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0.5' },
          '100%': { opacity: '1' },
        }
      },
      animation: {
        'fade-in': 'fade-in 0.5s ease-out',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
      },
      colors: {
        'theme-bg': 'var(--theme-bg)',
        'theme-accent': 'var(--theme-accent)',
        'theme-weekend': 'var(--theme-weekend)',
        'theme-accent-light': 'var(--theme-accent-light)',
      }
    },
  },
  plugins: [],
}