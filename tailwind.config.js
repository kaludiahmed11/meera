/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Storefront White Editorial Surfaces (mapped onto existing tokens for seamless migration)
        obsidian: {
          950: '#FFFFFF',   // primary page background -> pure crisp white
          900: '#F8F8F4',   // soft warm porcelain section / card bg
          850: '#F1F1EA',   // subtle linen surface
          800: '#E7E7DE',   // soft stone / chip bg
          700: '#D4D5CA',   // border / divider hover
          600: '#B5B8A8',   // stronger neutral border
        },
        // Primary Dark Text (inverted from dark mode bone -> deep editorial charcoal)
        bone: {
          100: '#141714',   // primary ink (headings, prices)
          200: '#272C26',   // strong body ink
          300: '#424940',   // secondary body ink
          400: '#646C60',   // muted captions / labels
          500: '#8A9285',   // subtle meta / strikethrough
        },
        // Brand Forest Olive (matches the uploaded ME logo green)
        olive: {
          950: '#182414',   // darkest announcement / footer band
          900: '#1F3119',   // deep forest
          800: '#2B4423',   // primary dark accent
          700: '#35542B',   // rich olive green
          600: '#426635',   // hover olive
          500: '#557A45',   // mid olive
          400: '#2E4F24',   // primary button / strong highlight on white
          300: '#3D6630',   // link / eyebrow / icon accent on white
          200: '#263F1E',   // high-contrast olive text on white
          100: '#EEF3EA',   // soft sage tint surface
        },
        brass: '#B89242',
        wa: '#25D366',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'marquee-slow': 'marquee 38s linear infinite',
        'marquee-reverse': 'marquee-rev 42s linear infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'marquee-rev': {
          '0%': { transform: 'translateX(-50%)' },
          '100%': { transform: 'translateX(0%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
    },
  },
  plugins: [],
}
