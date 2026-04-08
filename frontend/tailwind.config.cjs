/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: '#2E7D32',
        leaf: '#66BB6A',
        earth: '#8D6E63',
        sky: '#4FC3F7',
        ecoBg: '#F5F7F4',
        ecoText: '#263238',
        ecoDark: '#0F1D17',
        ecoDarkSurface: '#162923',
      },
      fontFamily: {
        display: ['Sora', 'sans-serif'],
        body: ['Manrope', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px rgba(46, 125, 50, 0.16)',
        card: '0 8px 24px rgba(38, 50, 56, 0.12)',
        glow: '0 0 0 1px rgba(102, 187, 106, 0.45), 0 14px 28px rgba(46, 125, 50, 0.24)',
      },
      backgroundImage: {
        'eco-gradient':
          'linear-gradient(135deg, #f5f7f4 0%, #e8f4e8 45%, #def0f8 100%)',
        'eco-hero':
          'radial-gradient(circle at 20% 20%, rgba(79, 195, 247, 0.24), transparent 42%), radial-gradient(circle at 80% 0%, rgba(102, 187, 106, 0.26), transparent 40%), linear-gradient(135deg, #f5f7f4 0%, #eaf6ea 50%, #def0f8 100%)',
        'eco-dark':
          'linear-gradient(145deg, #0f1d17 0%, #13261f 46%, #1e3a31 100%)',
      },
    },
  },
  plugins: [],
}
