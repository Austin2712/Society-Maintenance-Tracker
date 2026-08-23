import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "var(--canvas-bg)",
        surface: "var(--surface-bg)",
        border: "var(--border-color)",
        brand: {
          army: "#395917", // Primary Deep Botanical Forest Green
          armyDark: "#263D10",
          dark: "#4C6C5A", // Rich Sage Green
          dark2: "#617C6C",
          soft: "#A4C8A6", // Pastel Mint / Sage
          light: "#E6EFEA", // Very Soft Mint Surface
          tint: "#D8E4DC",
        },
        paper: {
          black300: "var(--text-primary)",
          black200: "var(--text-secondary)",
          grey300: "var(--text-muted)",
          grey200: "var(--text-subtle)",
          grey100: "#8C9D91",
          purple300: "#595D75",
          purple200: "#9B9DD5",
          purple100: "#E3E4EA",
          beige300: "#A29170",
          beige200: "#E5D5B8",
          tosca: "#C1D8DA",
          red: "#98140B",
          softRed: "#FBEAE9",
          softGreen: "#E6EFEA",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        "3xl": "28px",
        "4xl": "32px",
      },
      boxShadow: {
        card: "0 2px 12px rgba(42, 60, 48, 0.04), 0 1px 3px rgba(42, 60, 48, 0.02)",
        island: "0 10px 30px -5px rgba(42, 60, 48, 0.06), 0 4px 12px -2px rgba(42, 60, 48, 0.03)",
      },
    },
  },
  plugins: [],
};

export default config;
