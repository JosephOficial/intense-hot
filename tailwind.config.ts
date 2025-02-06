
import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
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
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "#00E676",
          hover: "#00C853",
          light: "#69F0AE",
        },
        dark: {
          DEFAULT: "#121212",
          lighter: "#1E1E1E",
          lightest: "#2D2D2D",
        },
        light: {
          DEFAULT: "#ffffff",
          darker: "#f5f5f5",
          darkest: "#e0e0e0",
        },
        chat: {
          active: "#00E676",
          inactive: "#9e9e9e",
          bubble: {
            own: "#00E676",
            other: "#1E1E1E",
          }
        }
      },
      backgroundImage: {
        'hero-pattern': "linear-gradient(45deg, #00E676 0%, #00C853 100%)",
        'card-gradient': "linear-gradient(180deg, rgba(18,18,18,0.8) 0%, rgba(18,18,18,0.9) 100%)",
      },
      boxShadow: {
        'neon': '0 0 10px #ffffff, 0 0 20px #ffffff, 0 0 30px #ffffff',
        'neon-sm': '0 0 5px #ffffff, 0 0 10px #ffffff',
        'neon-green': '0 0 10px #00E676, 0 0 20px #00E676',
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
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
        "theme-fade": {
          "0%": { opacity: "1" },
          "50%": { opacity: "0.5" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "theme-fade": "theme-fade 0.3s ease-in-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
