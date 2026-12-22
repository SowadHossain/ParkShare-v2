/** @type {import('tailwindcss').Config} */
// Colours mirror design/brand/tokens.css.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0E0E0C',
        paper: '#F6F4EE',
        paper2: '#E8E4D7',
        lime: '#C8FF3D',
        muted: '#605D54',
        success: '#116143',
        warning: '#805000',
        danger: '#A32824',
      },
      borderRadius: { control: '10px', panel: '16px' },
      // Steps the pages already use that Tailwind does not ship (border-black/8 etc.)
      opacity: { 4: '0.04', 6: '0.06', 8: '0.08', 12: '0.12' },
      fontFamily: {
        sans: ['"DM Sans"', '"Noto Sans Bengali"', '"Nirmala UI"', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Noto Sans Bengali"', '"Nirmala UI"', 'monospace'],
      },
    },
  },
  plugins: [],
}
