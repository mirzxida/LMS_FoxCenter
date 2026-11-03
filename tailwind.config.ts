import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#7C3AED", // Violet 600
          hover: "#6D28D9",   // Violet 700
          light: "#EDE9FE",   // Violet 100
          subtle: "#F5F3FF",  // Violet 50
          dark: "#5B21B6",    // Violet 800
        },
        accent: {
          DEFAULT: "#F97316", // Orange 500 (Fox Orange)
          hover: "#EA580C",   // Orange 600
          light: "#FFEDD5",   // Orange 100
          subtle: "#FFF7ED",  // Orange 50
          dark: "#C2410C",    // Orange 700
        },
        fox: {
          gold: "#F59E0B",    // Amber 500
          goldLight: "#FEF3C7", // Amber 100
          paw: "#D97706",     // Amber 600
        },
        traffic: {
          paid: "#10B981",    // Emerald 500 (Оплачено)
          dueSoon: "#F59E0B", // Amber 500 (Скоро оплата)
          debt: "#EF4444",    // Red 500 (Долг)
        },
        surface: {
          bg: "#FDFBF7",      // Warm Beige / Neutral Off-white
          card: "#FFFFFF",
          muted: "#F8FAFC",
          border: "#E2E8F0",
        },
      },
      borderRadius: {
        card: "12px",
        button: "10px",
        badge: "8px",
      },
      boxShadow: {
        card: "0 2px 8px -2px rgba(15, 23, 42, 0.06), 0 4px 16px -4px rgba(15, 23, 42, 0.04)",
        cardHover: "0 6px 20px -4px rgba(124, 58, 237, 0.12), 0 8px 24px -6px rgba(15, 23, 42, 0.06)",
        foxGlow: "0 0 16px -2px rgba(249, 115, 22, 0.35)",
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
