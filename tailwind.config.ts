import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: "#101113",
        panel: "#17191d",
        line: "#262a31",
        muted: "#9ca3af",
        ink: "#eef2f7",
        brand: "#2dd4bf",
        accent: "#f59e0b"
      },
      boxShadow: {
        soft: "0 14px 50px rgba(0,0,0,0.28)"
      }
    }
  },
  plugins: []
};

export default config;
