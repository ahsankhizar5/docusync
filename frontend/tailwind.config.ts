import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: "#F7F5F0",
          subtle: "#EFECE5",
          sheet: "#FFFFFF",
          border: "#E5E0D5",
          borderStrong: "#D5CEC0",
        },
        ink: {
          DEFAULT: "#181614",
          secondary: "#44403B",
          muted: "#625C54",
        },
        moss: {
          DEFAULT: "#15803D",
          hover: "#166534",
          soft: "#ECFDF5",
          border: "#BBF7D0",
        },
        amberInk: {
          DEFAULT: "#B45309",
          soft: "#FEF3C7",
          border: "#FDE68A",
        },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        sheet: "0 20px 50px -26px rgba(24, 22, 20, 0.16), 0 1px 2px rgba(24, 22, 20, 0.04)",
        card: "0 8px 24px -16px rgba(24, 22, 20, 0.12), 0 1px 2px rgba(24, 22, 20, 0.03)",
      },
    },
  },
  plugins: [],
};

export default config;
