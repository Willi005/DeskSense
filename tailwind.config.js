/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"SF Pro Text"',
          'system-ui',
          'sans-serif',
        ],
        mono: [
          '"JetBrains Mono"',
          '"Space Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      colors: {
        white: 'rgb(var(--w, 255 255 255) / <alpha-value>)',
        ambient: '#000000',
        surface: {
          card: '#0D0E11',
          hover: '#141519',
          well: '#050608',
          border: 'rgba(255, 255, 255, 0.08)',
        },
        nothing: {
          red: '#E52E2E',
        },
        glyph: {
          led: '#FFFFFF',
          off: '#15161A',
          bar: '#22242B',
        },
        led: {
          accent: '#FFFFFF',
          white: '#FFFFFF',
          yellow: '#FACC15',
          red: '#E52E2E',
          off: '#15161A',
        },
        // Acento monocromatico Nothing
        accent: {
          DEFAULT: '#FFFFFF',
          soft: '#F4F4F5',
          deep: '#D4D4D8',
        },
        // Niveles de estado: Blanco (Optimo), Amarillo (Aviso), Rojo Nothing (Alarma)
        status: {
          good: '#FFFFFF',
          moderate: '#FACC15',
          bad: '#E52E2E',
          severe: '#DC2626',
        },
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        tactile: '0 4px 8px -1px rgba(0, 0, 0, 0.6), 0 24px 48px -12px rgba(0, 0, 0, 0.85), inset 0 1px 0 0 rgba(255, 255, 255, 0.07)',
        'tactile-well': 'inset 0 2px 5px rgba(0, 0, 0, 0.85)',
        'tactile-btn': '0 2px 4px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
        glass: '0 4px 8px -1px rgba(0, 0, 0, 0.6), 0 24px 48px -12px rgba(0, 0, 0, 0.85)',
        'glass-lg': '0 16px 48px -8px rgba(0, 0, 0, 0.75)',
        'inner-glass': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.08)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.45' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.5s cubic-bezier(0.22, 1, 0.36, 1) both',
        'pulse-soft': 'pulse-soft 2s ease-in-out infinite',
        float: 'float 14s ease-in-out infinite',
        shimmer: 'shimmer 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
