/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#6c47ff',
        secondary: '#00c6ae',
        accent: '#f0a500',
        danger: '#ef4444',
        success: '#22c55e',
      },
      fontFamily: { display: ['"Segoe UI"', 'system-ui', 'sans-serif'] }
    }
  },
  plugins: []
}
