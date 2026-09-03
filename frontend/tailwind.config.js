/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        khata: {
          green: '#10b981',
          greenLight: '#ecfdf5',
          greenDark: '#047857',
          red: '#ef4444',
          redLight: '#fef2f2',
          redDark: '#b91c1c',
          brand: '#4f46e5',
          brandDark: '#3730a3',
          card: '#ffffff',
          darkBg: '#0f172a'
        }
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        'card': '0 10px 25px -5px rgba(0, 0, 0, 0.04), 0 8px 10px -6px rgba(0, 0, 0, 0.04)',
      }
    },
  },
  plugins: [],
}
