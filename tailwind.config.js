/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        canvas: '#FAFAFA',
        surface: '#FFFFFF',
        subtle: '#F4F4F4',
        ink: {
          DEFAULT: '#202124',
          secondary: '#777777',
          muted: '#8A8F98',
        },
        line: {
          DEFAULT: '#EAEAEA',
          strong: '#D6D8DC',
        },
        accent: {
          DEFAULT: '#2E4A6F',
          hover: '#243A59',
          soft: '#F0F4F8',
          border: '#D4DEE8',
          muted: '#536D8E',
        },
        status: {
          success: '#2B6247',
          'success-bg': '#F1F7F4',
          'success-border': '#CEE0D6',
          warning: '#875F1D',
          'warning-bg': '#FCF7EE',
          'warning-border': '#EBDCC0',
          danger: '#8A3939',
          'danger-bg': '#FBF2F2',
          'danger-border': '#E8CECE',
        },
      },
      boxShadow: {
        card: 'none',
        'card-hover': '0 1px 2px 0 rgba(32, 33, 36, 0.04)',
        popover: '0 8px 24px -6px rgba(32, 33, 36, 0.08), 0 1px 3px 0 rgba(32, 33, 36, 0.04)',
      },
    },
  },
  plugins: [],
};
