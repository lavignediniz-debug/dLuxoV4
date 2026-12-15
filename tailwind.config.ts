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
        dluxo: {
          obsidian: "#0F1012",
          charcoal: "#181A1E",
          graphite: "#23262C",
          bronze: "#B89158",
          bronzeLight: "#D4B27D",
          sand: "#F5F1EA",
          travertine: "#EAE3D5",
          stone: "#9A948A",
          walnut: "#4A3525",
        },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
