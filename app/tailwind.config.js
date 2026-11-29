/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        ink: '#172033',
        accent: '#4f46e5',
      },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(79, 70, 229, 0.25)',
      },
    },
  },
  plugins: [],
}
