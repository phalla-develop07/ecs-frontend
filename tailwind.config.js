/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F6F6F1',
        surface: '#FFFFFF',
        ink: '#15181A',
        muted: '#787F75',
        primary: {
          DEFAULT: '#1F4D3D',
          light: '#2E6E58',
          dark: '#13332A',
        },
        accent: {
          DEFAULT: '#E2622B',
          light: '#F0875A',
          dark: '#B94B1E',
        },
        border: '#E1E1D6',
        danger: '#B23A2E',
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
        tag: ['"Space Grotesk"', 'sans-serif'],
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '6px',
        lg: '10px',
      },
    },
  },
  plugins: [],
}
