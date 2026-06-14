/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        primary: {
          50:  '#eef2ff', 100: '#e0e7ff', 200: '#c7d2fe',
          300: '#a5b4fc', 400: '#818cf8', 500: '#6366f1',
          600: '#4f46e5', 700: '#4338ca', 800: '#3730a3',
          900: '#312e81', 950: '#1e1b4b',
        },
        accent: {
          cyan:   '#06b6d4',
          pink:   '#ec4899',
          purple: '#a855f7',
          orange: '#f97316',
          green:  '#10b981',
          blue:   '#3b82f6',
        },
        surface: {
          950: '#02040f',
          900: '#050816',
          800: '#080b20',
          700: '#0d0f2b',
          600: '#111433',
        },
      },
      backdropBlur: {
        xs: '2px', xl: '20px', '2xl': '40px',
      },
      borderRadius: {
        '2xl': '1rem', '3xl': '1.5rem', '4xl': '2rem',
      },
      boxShadow: {
        'glow-purple': '0 0 25px rgba(168,85,247,0.45)',
        'glow-cyan':   '0 0 25px rgba(6,182,212,0.45)',
        'glow-pink':   '0 0 25px rgba(236,72,153,0.45)',
        'glow-orange': '0 0 25px rgba(249,115,22,0.45)',
        'glow-indigo': '0 0 25px rgba(99,102,241,0.45)',
        'card':        '0 4px 24px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.07)',
        'card-hover':  '0 12px 48px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.12)',
      },
      animation: {
        'float':         'float 7s ease-in-out infinite',
        'float-slow':    'float 10s ease-in-out infinite',
        'float-delayed': 'float 8s ease-in-out 2s infinite',
        'pulse-slow':    'pulse 4s cubic-bezier(0.4,0,0.6,1) infinite',
        'shimmer':       'shimmer 2.2s linear infinite',
        'drift':         'drift 20s linear infinite',
        'twinkle':       'twinkle 3s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%':     { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition:  '200% 0' },
        },
        drift: {
          '0%':   { transform: 'translateX(-100px) translateY(0)' },
          '50%':  { transform: 'translateX(100px)  translateY(-30px)' },
          '100%': { transform: 'translateX(-100px) translateY(0)' },
        },
        twinkle: {
          '0%,100%': { opacity: '0.3', transform: 'scale(1)'   },
          '50%':     { opacity: '1',   transform: 'scale(1.3)' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
}
