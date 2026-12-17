/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      // a phone held sideways: wide, but hardly any height
      screens: { short: { raw: "(max-height: 540px) and (max-width: 1023px) and (orientation: landscape)" } },
      colors: {
        brand: {
          50: "#eef3fb",
          100: "#d6e1f2",
          200: "#aac1e2",
          300: "#7298c9",
          400: "#3f6db0",
          500: "#1f4e94",
          600: "#163d77",
          700: "#102e5b",
          800: "#0b2147",
          900: "#081a38",
          950: "#040e22",
        },
        accent: {
          400: "#ffb547",
          500: "#f59e0b",
          600: "#d97706",
        },
        // Painted-steel greys for surfaces and rules
        steel: {
          50: "#f4f7f9",
          100: "#e8edf2",
          200: "#d5dde5",
          300: "#b9c5d1",
          500: "#62758a",
          700: "#3c4c5e",
        },
        belt: { 500: "#157a4c", 700: "#0d5635" },
      },
      fontFamily: {
        display: ["'Archivo Variable'", "system-ui", "sans-serif"],
        sans: ["'Archivo Variable'", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(31,78,148,0.15), 0 20px 50px -20px rgba(31,78,148,0.45)",
        soft: "0 10px 40px -15px rgba(8,26,56,0.25)",
      },
    },
  },
  plugins: [],
};
