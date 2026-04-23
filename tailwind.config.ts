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
        ink: "#0D1117",
        paper: "#F4EFE6",
        accent: "#8B0000",
        muted: "#6B6B6B",
        verified: "#2E7D32",
        disputed: "#C62828",
        unverified: "#B58900",
        context: "#5B6FB9",
        card: "#151B24",
        hairline: "#2A3240",
      },
      fontFamily: {
        serif: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
