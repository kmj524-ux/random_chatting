/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        label: {
          normal: '#171719',
          strong: '#000000',
          alternative: 'rgba(55, 56, 60, 0.61)',
          disable: 'rgba(55, 56, 60, 0.16)',
        },
        primary: {
          DEFAULT: '#0066FF',
          badge: '#0048FF',
        },
        line: {
          neutral: 'rgba(112, 115, 124, 0.16)',
          alternative: 'rgba(112, 115, 124, 0.08)',
        },
        chat: {
          bubble: '#D4EFFF',
        },
        danger: {
          DEFAULT: '#FF4242',
          leave: '#DE4343',
        },
        interaction: {
          disable: '#F4F4F5',
          inactive: '#989BA2',
        },
      },
      fontFamily: {
        pretendard: ['Pretendard', 'Pretendard JP', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        container: '1100px',
      },
    },
  },
  plugins: [],
}
