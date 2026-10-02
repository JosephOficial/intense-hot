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
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        "card-soft": "hsl(var(--card-soft))",
        primary: {
          DEFAULT: "hsl(346, 84%, 56%)",
          foreground: "hsl(355.7, 100%, 97.3%)",
          hover: "hsl(346, 84%, 46%)",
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
        chat: {
          active: "#25D366",
          inactive: "#9e9e9e",
          bubble: {
            own: "hsl(220, 13%, 26%)", // Dark neutral gray from image
            other: "hsl(220, 15%, 20%)", // Darker neutral gray from image
            text: {
              own: "hsl(0, 0%, 100%)",
              other: "hsl(0, 0%, 90%)",
            }
          },
          background: "linear-gradient(to bottom, hsl(217, 33%, 17%), hsl(217, 33%, 12%))"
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
        "message-in": {
          "0%": {
            opacity: "0",
            transform: "translateY(20px) scale(0.95)",
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0) scale(1)",
          },
        },
        "bubble-bounce": {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.05)" },
          "100%": { transform: "scale(1)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "message-in": "message-in 0.3s ease-out",
        "bubble-bounce": "bubble-bounce 0.2s ease-in-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;