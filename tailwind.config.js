/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#E94F37',
          hover: '#e94d35ed',
        },
        accent: {
          warning: '#F97316',
          success: '#44BBA4',
        },
        background: {
          nav: '#0F172A',
          canvas: '#F9FAFB',
        },
        text: {
          primary: '#0F172A',
          muted: '#6B7280',
          label: '#9CA3AF',
        },
      },
      fontFamily: {
        sans: ['Inter', 'SF Pro Display', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      fontSize: {
        'h1': ['24px', { lineHeight: '1.2', fontWeight: '600' }],
        'h2': ['20px', { lineHeight: '1.3', fontWeight: '600' }],
        'h3': ['16px', { lineHeight: '1.4', fontWeight: '600' }],
        'body': ['14px', { lineHeight: '1.5', fontWeight: '400' }],
        'caption': ['12px', { lineHeight: '1.4', fontWeight: '400' }],
      },
      maxWidth: {
        'container': '1440px',
        'content': '1600px',
      },
    },
  },
  plugins: [],
}
