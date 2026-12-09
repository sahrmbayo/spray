import type { Config } from "tailwindcss";

/**
 * Brand colours and fonts live here so they are easy to change.
 * paper: page background, ink: text, accent: the single highlight colour.
 * Fonts are the CSS variables set by next/font in src/app/layout.tsx.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#f7f3ee",
        ink: "#221c18",
        muted: "#6d645c",
        line: "#e7ddd2",
        accent: {
          DEFAULT: "#6e4b2a",
          soft: "#f3eadf",
        },
        danger: "#9f1239",
        whatsapp: "#25d366",
      },
      fontFamily: {
        sans: ["var(--font-outfit)", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["var(--font-fraunces)", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 16px 40px rgba(34, 28, 24, 0.06)",
      },
    },
  },
};

export default config;
