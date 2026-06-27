import defaultTheme from 'tailwindcss/defaultTheme';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        primary: '#FDC800',
        secondary: '#432DD7',
        surface: '#FBFBF9',
        text: '#1C293C',
        black: '#0A0A0A',
        success: '#16A34A',
        warning: '#D97706',
        danger: '#DC2626',
        magenta: '#FF3EA5',
        cyan: '#00C2CB',
        green: '#00C853',
      },
      fontFamily: {
        sans: ['Inter', ...defaultTheme.fontFamily.sans],
        mono: ['JetBrains Mono', ...defaultTheme.fontFamily.mono],
      },
      fontSize: {
        'neo-xs': ['13px', { lineHeight: '1.5' }],
        'neo-sm': ['15px', { lineHeight: '1.6' }],
        'neo-base': ['17px', { lineHeight: '1.7' }],
        'neo-lg': ['21px', { lineHeight: '1.4' }],
        'neo-xl': ['27px', { lineHeight: '1.3' }],
        'neo-2xl': ['35px', { lineHeight: '1.2' }],
        'neo-display': ['56px', { lineHeight: '1.05' }],
      },
      spacing: {
        'neo-1': '4px',
        'neo-2': '8px',
        'neo-3': '12px',
        'neo-4': '16px',
        'neo-6': '24px',
        'neo-8': '32px',
      },
      boxShadow: {
        'neo': '5px 5px 0 0 #0A0A0A',
        'neo-sm': '3px 3px 0 0 #0A0A0A',
        'neo-lg': '6px 6px 0 0 #0A0A0A',
        'neo-hover': '7px 7px 0 0 #0A0A0A',
        'neo-pressed': '2px 2px 0 0 #0A0A0A',
      },
      borderRadius: {
        'neo': '0px',
      },
      transitionDuration: {
        '150': '150ms',
        '250': '250ms',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
};
