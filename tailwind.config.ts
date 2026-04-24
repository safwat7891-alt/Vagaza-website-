import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        sand: {
          50: "#FBF7F1",
          100: "#F5EFE6",
          200: "#EDE3D2",
          300: "#DFCFB3",
        },
        gold: {
          50: "#FAF3E6",
          100: "#F0E1C0",
          200: "#DCC08A",
          300: "#C9A268",
          400: "#B8894A",
          500: "#A07639",
          600: "#8B6332",
          700: "#6F4F27",
          800: "#533A1D",
        },
        charcoal: {
          50: "#F5F4F2",
          900: "#1C1B18",
          950: "#0F0E0C",
        },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Playfair Display", "Georgia", "serif"],
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 40px -15px rgba(15, 14, 12, 0.18)",
        gold: "0 8px 30px -10px rgba(184, 137, 74, 0.45)",
      },
      backgroundImage: {
        "hero-gradient":
          "linear-gradient(180deg, rgba(15,14,12,0) 0%, rgba(15,14,12,0.45) 60%, rgba(15,14,12,0.85) 100%)",
      },
      animation: {
        "fade-in-up": "fadeInUp 0.8s ease-out forwards",
      },
      keyframes: {
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
