/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'nb-cream': '#FFF9E9',
        'nb-black': '#171717',
        'nb-white': '#FFFFFF',
        'nb-yellow': '#FFE45C',
        'nb-coral': '#FF8066',
        'nb-blue': '#8BD5F5',
        'nb-lavender': '#C6B5FF',
        'nb-mint': '#B8E6C9',
        'nb-muted': '#646464',
        'nb-error': '#BA1A1A',
        'nb-error-bg': '#FFE4E4',
      },
      fontFamily: {
        display: ['"Archivo Black"', '"Arial Black"', 'Impact', 'sans-serif'],
        body: ['Archivo', '"Segoe UI"', 'Arial', 'sans-serif'],
        sans: ['Archivo', '"Segoe UI"', 'Arial', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Consolas', '"Courier New"', 'monospace'],
      },
      boxShadow: {
        'brutal-sm': '3px 3px 0px 0px #171717',
        brutal: '5px 5px 0px 0px #171717',
        'brutal-lg': '8px 8px 0px 0px #171717',
      },
    },
  },
  plugins: [],
};
