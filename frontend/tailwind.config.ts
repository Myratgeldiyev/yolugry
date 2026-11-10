import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/shared/**/*.{js,ts,jsx,tsx,mdx}',
    './src/widgets/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      // Design tokens. Values live in CSS variables (globals.css) so older
      // arbitrary classes like bg-[--orange-50] and these names stay in sync.
      colors: {
        primary: 'var(--orange-50)', // brand orange: header, prices, accents
        accent: 'var(--yellow-50)',
        ink: 'var(--black-100)', // main text, dark buttons
        muted: 'var(--gray-150)', // secondary text
        surface: 'var(--gray-100)', // page background
        line: 'var(--gray-50)', // borders, dividers
        link: '#406CD2',
        info: 'var(--brand-100)',
        success: 'var(--success-700)',
        warning: 'var(--warning-700)',
        danger: 'var(--error-500)',
      },
      fontSize: {
        caption: ['12px', { lineHeight: '16px' }],
        body: ['16px', { lineHeight: '24px' }],
        title: ['18px', { lineHeight: '26px', fontWeight: '600' }],
        heading: ['24px', { lineHeight: '32px', fontWeight: '600' }],
        display: ['42px', { lineHeight: '50px', fontWeight: '600' }],
      },
      borderRadius: {
        field: '1rem', // inputs, small buttons (rounded-2xl)
        card: '1.5rem', // cards and panels (rounded-3xl)
      },
      boxShadow: {
        card: '0 4px 16px rgba(22, 22, 22, 0.06)',
      },

      screens: {
        sm: '672px',
        md: '768px',
        lg: '1024px',
        xlg: '1056px',
        xl: '1312px',
        xxl: '1440px',
        ll: '1525px',
        cs: '440px',
      },
      keyframes: {
        slideInFromRight: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        slideOutToRight: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(100%)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(0)', opacity: '1' },
          '100%': { transform: 'translateY(100%)', opacity: '0' },
        },
      },
      animation: {
        slideInFromRight: 'slideInFromRight 0.3s forwards',
        slideOutToRight: 'slideOutToRight 0.3s forwards',
        slideUp: 'slideUp 0.5s ease-in-out forwards',
        slideDown: 'slideDown 0.5s ease-in-out forwards',
      },
      shimmer: {
        '100%': {
          transform: 'translateX(100%)',
        },
      },
    },
  },
  plugins: [],
};
export default config;
