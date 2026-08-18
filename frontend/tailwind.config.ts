import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: '#151C2C',
        navy: '#1B2A41',
        navyDeep: '#101827',
        paper: '#F6F3EC',
        amber: '#E3A008',
        amberDeep: '#B9790A',
        rust: '#B84C2E',
        sage: '#3E6B54',
        line: '#D9D3C4',
      },
      fontFamily: {
        display: ['var(--font-display)', 'var(--font-ethiopic)', 'sans-serif'],
        body: ['var(--font-body)', 'var(--font-ethiopic)', 'sans-serif'],
        mono: ['var(--font-mono)', 'var(--font-ethiopic)', 'monospace'],
      },
      borderRadius: {
        sm: '2px',
      },
    },
  },
  plugins: [],
};
export default config;
