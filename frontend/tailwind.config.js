/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
  	extend: {
  		fontFamily: {
  			headline: ['Manrope', 'sans-serif'],
  			body: ['Inter', 'sans-serif'],
  			label: ['Inter', 'sans-serif'],
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		colors: {
  			// ChemIntel Prism theme
  			'chem-primary': '#000666',
  			'chem-primary-container': '#1a237e',
  			'chem-on-primary-container': '#8690ee',
  			'chem-surface': '#f4faff',
  			'chem-surface-container': '#dff1fb',
  			'chem-surface-container-low': '#e7f6ff',
  			'chem-surface-container-high': '#d9ebf5',
  			'chem-surface-container-highest': '#d4e5ef',
  			'chem-surface-container-lowest': '#ffffff',
  			'chem-on-surface': '#0d1e25',
  			'chem-on-surface-variant': '#454652',
  			'chem-outline': '#767683',
  			'chem-outline-variant': '#c6c5d4',
  			'chem-error': '#ba1a1a',
  			'chem-error-container': '#ffdad6',
  			'chem-tertiary-container': '#003731',
  			'chem-on-tertiary-container': '#3ba899',
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			}
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
};
