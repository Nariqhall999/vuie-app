/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'primary-blue': '#00f2ea',
        'vuie': {
          'black': '#0A0A0A',
          'deep-black': '#0D0D0D',
          'dark-gray': '#131313',
          'pink': '#FF6A71',
          'purple': '#6C3DFF',
          'indigo': '#5C5CFF',
          'white': '#F1F1F1',
          'gray': '#AAAAAA',
          'orange': '#FF7E47'
        }
      },
      backgroundImage: {
        'vuie-gradient': 'linear-gradient(to right, #FF7E47, #A84CE3)',
        'vuie-gradient-hover': 'linear-gradient(to right, #FF8E57, #B85CF3)',
        'vuie-purple-gradient': 'linear-gradient(135deg, #6C3DFF 0%, #5C5CFF 100%)',
        'vuie-glow': 'linear-gradient(135deg, rgba(255, 126, 71, 0.2) 0%, rgba(168, 76, 227, 0.2) 100%)'
      },
      boxShadow: {
        'vuie-glow': '0 0 20px rgba(255, 126, 71, 0.3)',
        'vuie-glow-purple': '0 0 20px rgba(168, 76, 227, 0.3)',
        'vuie-glow-pink': '0 0 15px rgba(255, 106, 113, 0.2)',
        'vuie-card': '0 8px 32px rgba(0, 0, 0, 0.3)',
        'vuie-modal': '0 20px 60px rgba(0, 0, 0, 0.5)'
      }
    },
  },
  plugins: [],
};