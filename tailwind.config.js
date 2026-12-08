/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: [
          '"Bricolage Grotesque"',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
        sans: ['"DM Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: [
          '"JetBrains Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'monospace',
        ],
      },
      colors: {
        canvas: {
          light: '#F7F6F2',
          dark: '#0A0D12',
        },
        surface: {
          light: '#FFFFFF',
          dark: '#11161D',
        },
        ink: {
          light: '#14181F',
          dark: '#E8ECF1',
        },
        muted: {
          light: '#525B68',
          dark: '#94A3B8',
        },
        line: {
          light: 'rgba(20, 24, 31, 0.10)',
          dark: 'rgba(255, 255, 255, 0.08)',
        },
        accent: {
          light: '#0F766E',
          lightEnd: '#059669',
          dark: '#14B8A6',
          darkEnd: '#34D399',
          darkText: '#2DD4BF',
        },
      },
      maxWidth: {
        content: '1120px',
      },
    },
  },
  plugins: [],
};
