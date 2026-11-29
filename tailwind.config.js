/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fdf2ef',
          100: '#fbe2dc',
          200: '#f7c5b9',
          300: '#f09c89',
          400: '#e76f56',
          500: '#ff4d2e',
          600: '#d6381c', // Accessible warm coral (4.73:1 with white text)
          700: '#b82f16', // High-contrast coral ink on warm cream
          800: '#942613',
          900: '#762112',
          DEFAULT: '#d6381c',
        },
        charcoal: {
          50: '#f6f5f3',
          100: '#ebe8e3',
          200: '#d8d2c9',
          300: '#bab1a4',
          400: '#968c7d',
          500: '#756c5f',
          600: '#5a5248',
          700: '#423c34',
          800: '#2a2620',
          900: '#1f1b16',
          DEFAULT: '#1f1b16',
        },
        surface: {
          warm: '#f7f4ee', // Warm paper background
          50: '#fdfcfa',   // Primary card surface
          100: '#f2ede4',  // Raised control / input surface
          200: '#e6dfd3',  // Subtle divider
          300: '#d7cec0',
          400: '#c3b8a7',
        },
        ink: {
          DEFAULT: '#1f1b16',   // Primary espresso charcoal
          light: '#4a433b',     // Secondary body text
          muted: '#6b6257',     // Muted meta text (>= 5.0:1 on #f7f4ee / #fdfcfa)
          subtle: '#786e62',    // Subtle secondary label (>= 4.5:1 on #f7f4ee / #fdfcfa)
          faint: '#8a8074',
        },
        border: {
          DEFAULT: 'rgba(31, 27, 22, 0.11)',
          strong: 'rgba(31, 27, 22, 0.22)',
        },
      },
      fontFamily: {
        sans: ['"Be Vietnam Pro"', '"Noto Sans Bengali"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        ui: ['"Be Vietnam Pro"', '"Noto Sans Bengali"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Be Vietnam Pro"', '"Noto Sans Bengali"', 'system-ui', 'sans-serif'],
        heading: ['"Be Vietnam Pro"', '"Noto Sans Bengali"', 'system-ui', 'sans-serif'],
        bengali: ['"Noto Sans Bengali"', '"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
        'bengali-heading': ['"Noto Sans Bengali"', '"Be Vietnam Pro"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'xs': '0 1px 2px rgba(31, 27, 22, 0.04)',
        'card': '0 1px 2px rgba(31, 27, 22, 0.05)',
        'card-hover': '0 4px 12px rgba(31, 27, 22, 0.08)',
        'modal': '0 12px 32px -4px rgba(31, 27, 22, 0.16)',
        'popover': '0 8px 24px rgba(31, 27, 22, 0.10)',
        'floating': '0 14px 36px rgba(31, 27, 22, 0.14)',
      },
      borderRadius: {
        'xl': '0.625rem',
        '2xl': '0.875rem',
        '3xl': '1.125rem',
      },
      transitionTimingFunction: {
        'craft': 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
