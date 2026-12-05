/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: [
      './pages/**/*.{js,jsx}',
      './components/**/*.{js,jsx}',
      './app/**/*.{js,jsx}',
      './src/**/*.{js,jsx}',
    ],
    prefix: "",
    theme: {
      container: {
        center: true,
        padding: '2rem',
        screens: { '2xl': '1400px' }
      },
      extend: {
        fontFamily: {
          sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
          display: ['Inter', 'ui-sans-serif', 'system-ui'],
        },
        colors: {
          // EduBridge brand — deep forest green primary, gold accents, cream bg
          forest: {
            50:  '#EFF6F1',
            100: '#D6E7DC',
            200: '#A9CDB6',
            300: '#7BB390',
            400: '#4F9970',
            500: '#2F7A55',
            600: '#235F42',
            700: '#1B4D35', // PRIMARY
            800: '#143A28',
            900: '#0E2A1D',
            950: '#081A12',
          },
          gold: {
            50:  '#FBF6E6',
            100: '#F6E9BD',
            200: '#ECD37A',
            300: '#E2BD3F',
            400: '#D4AF37', // ACCENT
            500: '#B8941F',
            600: '#967612',
            700: '#735907',
            800: '#4F3D03',
            900: '#2C2200',
          },
          cream: {
            50:  '#FCFBF7',
            100: '#F8F6F1', // BG
            200: '#F1ECE2',
            300: '#E6DECF',
            400: '#D4C7B0',
          },
          border: 'hsl(var(--border))',
          input: 'hsl(var(--input))',
          ring: 'hsl(var(--ring))',
          background: 'hsl(var(--background))',
          foreground: 'hsl(var(--foreground))',
          primary: { DEFAULT: 'hsl(var(--primary))', foreground: 'hsl(var(--primary-foreground))' },
          secondary: { DEFAULT: 'hsl(var(--secondary))', foreground: 'hsl(var(--secondary-foreground))' },
          destructive: { DEFAULT: 'hsl(var(--destructive))', foreground: 'hsl(var(--destructive-foreground))' },
          muted: { DEFAULT: 'hsl(var(--muted))', foreground: 'hsl(var(--muted-foreground))' },
          accent: { DEFAULT: 'hsl(var(--accent))', foreground: 'hsl(var(--accent-foreground))' },
          popover: { DEFAULT: 'hsl(var(--popover))', foreground: 'hsl(var(--popover-foreground))' },
          card: { DEFAULT: 'hsl(var(--card))', foreground: 'hsl(var(--card-foreground))' },
          chart: {
            '1': 'hsl(var(--chart-1))', '2': 'hsl(var(--chart-2))', '3': 'hsl(var(--chart-3))',
            '4': 'hsl(var(--chart-4))', '5': 'hsl(var(--chart-5))'
          },
          sidebar: {
            DEFAULT: 'hsl(var(--sidebar-background))', foreground: 'hsl(var(--sidebar-foreground))',
            primary: 'hsl(var(--sidebar-primary))', 'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
            accent: 'hsl(var(--sidebar-accent))', 'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
            border: 'hsl(var(--sidebar-border))', ring: 'hsl(var(--sidebar-ring))'
          }
        },
        backgroundImage: {
          'dot-grid': 'radial-gradient(rgba(27,77,53,0.08) 1px, transparent 1px)',
          'gold-line': 'linear-gradient(90deg, transparent 0%, rgba(212,175,55,0.5) 50%, transparent 100%)',
          'forest-gradient': 'linear-gradient(135deg, #1B4D35 0%, #143A28 50%, #0E2A1D 100%)',
          'gold-gradient': 'linear-gradient(135deg, #D4AF37 0%, #B8941F 100%)',
        },
        boxShadow: {
          'card-soft': 'inset 0 1px 0 rgba(255,255,255,0.7), 0 1px 2px rgba(20,58,40,0.06), 0 8px 24px -12px rgba(20,58,40,0.18)',
          'card-hover': 'inset 0 1px 0 rgba(255,255,255,0.8), 0 4px 14px -2px rgba(20,58,40,0.12), 0 18px 48px -16px rgba(20,58,40,0.28)',
          'gold-glow': '0 0 0 4px rgba(212,175,55,0.18), 0 8px 24px -8px rgba(212,175,55,0.5)',
          'inner-soft': 'inset 0 2px 6px rgba(20,58,40,0.08)',
        },
        borderRadius: {
          lg: 'var(--radius)',
          md: 'calc(var(--radius) - 2px)',
          sm: 'calc(var(--radius) - 4px)'
        },
        keyframes: {
          'accordion-down': { from: { height: '0' }, to: { height: 'var(--radix-accordion-content-height)' } },
          'accordion-up': { from: { height: 'var(--radix-accordion-content-height)' }, to: { height: '0' } },
          'float': { '0%,100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-8px)' } },
          'pulse-soft': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.7 } },
          'shimmer': { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        },
        animation: {
          'accordion-down': 'accordion-down 0.2s ease-out',
          'accordion-up': 'accordion-up 0.2s ease-out',
          'float': 'float 6s ease-in-out infinite',
          'pulse-soft': 'pulse-soft 3s ease-in-out infinite',
          'shimmer': 'shimmer 8s linear infinite',
        }
      }
    },
    plugins: [require("tailwindcss-animate")],
  }
