import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: "#5b4df5",
          hover: "#4a3de0",
          soft: "#eeecff",
          ring: "#c9c4ff",
        },
        ink: "#16181d",
        workspace: "#e9eaee",
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        canvas: "0 1px 2px rgba(16,18,27,.08), 0 12px 40px -8px rgba(16,18,27,.22)",
        pop: "0 8px 30px -6px rgba(16,18,27,.22), 0 0 0 1px rgba(16,18,27,.06)",
      },
      keyframes: {
        "fade-in": { from: { opacity: "0", transform: "translateY(4px)" }, to: { opacity: "1", transform: "none" } },
        "pop-in": { from: { opacity: "0", transform: "scale(.97)" }, to: { opacity: "1", transform: "none" } },
      },
      animation: {
        "fade-in": "fade-in .18s ease-out",
        "pop-in": "pop-in .14s ease-out",
      },
    },
  },
  plugins: [],
};
export default config;
