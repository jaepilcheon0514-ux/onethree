/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#0F766E',
        accent: '#F43F5E',
        background: '#F8FAFC',
        dark: '#1E293B',
        slate: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          500: '#64748B',
          700: '#334155',
          800: '#1E293B'
        }
      },
      fontFamily: {
        sans: ['Noto Sans KR', 'Inter', 'sans-serif']
      }
    }
  },
  plugins: []
}