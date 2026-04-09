import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-syne)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      colors: {
        brand: {
          violet: '#8b5cf6',
          blue: '#3b82f6',
        },
      },
      backgroundOpacity: {
        '3': '0.03',
        '4': '0.04',
        '6': '0.06',
        '8': '0.08',
      },
    },
  },
  plugins: [],
};

export default config;
