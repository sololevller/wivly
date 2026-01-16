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
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "#E6E0D4",
        input: "#F5F2EB",
        ring: "#E6B8A2",
        background: "#FDFCF8",
        foreground: "#4A4036",
        primary: {
          DEFAULT: "#8DA399",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#E6B8A2",
          foreground: "#4A4036",
        },
        destructive: {
          DEFAULT: "hsl(0 84.2% 60.2%)",
          foreground: "hsl(0 0% 98%)",
        },
        muted: {
          DEFAULT: "#F5F2EB",
          foreground: "#8C8478",
        },
        accent: {
          DEFAULT: "#F2E8CF",
          foreground: "#4A4036",
        },
        popover: {
          DEFAULT: "#FDFCF8",
          foreground: "#4A4036",
        },
        card: {
          DEFAULT: "#FFFFFF",
          foreground: "#4A4036",
        },
      },
      borderRadius: {
        lg: "1rem",
        md: "0.75rem",
        sm: "0.5rem",
      },
      fontFamily: {
        sans: ['Nunito', 'sans-serif'],
        secondary: ['Quicksand', 'sans-serif'],
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}