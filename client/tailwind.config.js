/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1A365D',
        secondary: '#2563EB',
        accent: '#06B6D4',
        success: '#10B981',
        background: {
          base: '#FFFFFF',
          subtle: '#F8F9FA',
        },
        border: '#E5E7EB',
        text: {
          main: '#0F172A',
          muted: '#64748B',
        },
      },
      fontFamily: {
        heading: ['Outfit', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        lg: '8px',
      },
      boxShadow: {
        'ai-glow': '0 0 8px rgba(6, 182, 212, 0.5)',
      },
    },
  },
  plugins: [],
};