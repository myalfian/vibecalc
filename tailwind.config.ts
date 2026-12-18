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
        vc: {
          bg: "#F6F7F5",
          surface: "#FFFFFF",
          "surface-elevated": "#EDF5F0",
          border: "#E2E8E4",
          cyan: "#0B5D41",
          emerald: "#0F8A5F",
          mint: "#D1FAE5",
          amber: "#D97706",
          rose: "#E11D48",
          text: "#111827",
          muted: "#64748B",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
