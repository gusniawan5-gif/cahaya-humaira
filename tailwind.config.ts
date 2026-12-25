import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        humaira: {
          // Palette Logo Cahaya Humaira: Emas (Gold) dipadukan dengan Putih/Krem & Deep Plum
          pink: "#F5E8D0",         // Soft Warm Gold tint (menggantikan pink)
          pinkLight: "#FAF6EF",    // Warm Ivory White matching logo background
          pinkHover: "#EED8B3",    // Light Gold Hover
          pinkDark: "#AA8518",     // Regal Deep Gold
          cream: "#FAF6EF",        // Warm Cream / Logo background
          creamDark: "#F3EDE0",    // Soft Golden Sand
          gold: "#D4AF37",         // Islamic Royal Gold
          goldLight: "#FBF3DC",    // Pale Gold Glow
          goldDark: "#8C6D12",     // Antique Deep Gold
          sage: "#8A9A86",         // Natural Sage
          sageLight: "#EBF1EA",    // Light Sage
          sageDark: "#60705C",     // Deep Sage
          plum: "#2E2429",         // Deep Noble Brown/Plum from logo typography
          plumMuted: "#5C4E55",    // Soft Plum/Brown for secondary text
          plumLight: "#EFE8EB",    // Light Plum wash
        },
      },
      fontFamily: {
        sans: ["system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        serif: ["Georgia", "Cambria", "Times New Roman", "serif"],
      },
      boxShadow: {
        soft: "0 4px 20px -2px rgba(212, 175, 55, 0.12), 0 2px 6px -1px rgba(170, 133, 24, 0.08)",
        card: "0 10px 30px -5px rgba(212, 175, 55, 0.16)",
        glow: "0 0 25px rgba(212, 175, 55, 0.4)",
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out forwards",
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
