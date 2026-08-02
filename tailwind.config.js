/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#09090B',
        card: '#18181B',
        card2: '#1F1F23',
        accent: '#FACC15',
        accentDim: '#A16207',
        zinc: {
          150: '#e4e4e7',
          650: '#4b4b52',
        },
      },
      fontFamily: {
        display: ['"Cairo"', '"Tajawal"', 'sans-serif'],
        body: ['"Tajawal"', '"Cairo"', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(250, 204, 21, 0.35)',
        card: '0 8px 30px rgba(0,0,0,0.45)',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: 0.55 },
          '50%': { opacity: 1 },
        },
        floaty: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      animation: {
        pulseGlow: 'pulseGlow 2.4s ease-in-out infinite',
        floaty: 'floaty 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
