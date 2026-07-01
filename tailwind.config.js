/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      kraft: '#C9A876',
      'kraft-dark': '#B8955F',
      bone: '#F1EAD9',
      ink: '#1F2421',
      till: '#1E5631',
      'till-dark': '#153F23',
      brass: '#C6A15B',
      stamp: '#B23A2E',
      white: '#FFFFFF',
      black: '#000000',
    },
    fontFamily: {
      display: ['"Bebas Neue"', 'sans-serif'],
      body: ['"IBM Plex Sans"', 'sans-serif'],
      mono: ['"IBM Plex Mono"', 'monospace'],
    },
    extend: {
      boxShadow: {
        stack: '2px 3px 0 rgba(31,36,33,0.15), 5px 7px 10px rgba(31,36,33,0.25)',
        'stack-lg': '3px 5px 0 rgba(31,36,33,0.15), 8px 12px 18px rgba(31,36,33,0.3)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-150% 0' },
          '100%': { backgroundPosition: '150% 0' },
        },
        shake: {
          '0%, 100%': { transform: 'translate(0,0)' },
          '25%': { transform: 'translate(-2px,1px)' },
          '50%': { transform: 'translate(2px,-1px)' },
          '75%': { transform: 'translate(-1px,-1px)' },
        },
      },
      animation: {
        shimmer: 'shimmer 2.2s linear infinite',
        shake: 'shake 80ms ease-in-out 2',
      },
    },
  },
  plugins: [],
}
