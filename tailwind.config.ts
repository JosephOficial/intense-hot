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
          DEFAULT: "#FEF7CD",
          hover: "#F97316",
          light: "#FEF9E7",
        },
        dark: {
          DEFAULT: "#1A1F2C",
          lighter: "#2A2F3C",
          lightest: "#3A3F4C",
        },
        light: {
          DEFAULT: "#ffffff",
          darker: "#f5f5f5",
        },
        whatsapp: {
          green: "#25D366",
          "dark-green": "#075E54",
          black: "#111B21",
          "dark-gray": "#2A3942",
          white: "#E9EDEF",
          "light-gray": "#8696A0",
        },
        chat: {
          active: "#4CAF50",
          inactive: "#9e9e9e",
          bubble: {
            own: "#DCF8C6",
            other: "#FFFFFF",
          },
          red: "#DC2626",
        }
      },
      backgroundImage: {
        'hero-pattern': "linear-gradient(45deg, #FEF7CD 0%, #F97316 100%)",
        'card-gradient': "linear-gradient(180deg, rgba(26,31,44,0.8) 0%, rgba(26,31,44,0.9) 100%)",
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
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;