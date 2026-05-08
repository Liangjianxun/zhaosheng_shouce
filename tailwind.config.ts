import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#e9f2ff",
          100: "#d7ecff",
          500: "#1f7ab8",
          600: "#1262b3",
          700: "#1f6ead"
        },
        ink: "#172033",
        muted: "#667085",
        line: "#dbe3ef"
      },
      boxShadow: {
        panel: "0 16px 36px rgba(24, 39, 75, .08)"
      }
    }
  },
  plugins: []
};

export default config;
