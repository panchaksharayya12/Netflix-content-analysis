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
        aubergine: {
          DEFAULT: "#171421",
          950: "#110E19",
          900: "#171421",
          850: "#1E1A2B",
          800: "#241F34",
          700: "#302A44",
          600: "#3F3858",
        },
        lime: {
          electric: "#D7F36A",
          soft: "#CBE85E",
        },
        lavender: {
          soft: "#B8A7E8",
          muted: "#9582CC",
        },
        coral: {
          DEFAULT: "#FF786B",
          soft: "#FF9287",
        },
        warm: {
          white: "#F3EFE8",
          cream: "#DDD7CD",
        },
        muted: {
          grey: "#898596",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        editorial: "14px",
      },
      boxShadow: {
        card: "0 14px 40px -22px rgba(5, 3, 12, 0.85)",
        focus: "0 0 0 2px rgba(215, 243, 106, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
