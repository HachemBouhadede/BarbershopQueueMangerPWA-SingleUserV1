import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: "#0A84FF",
          red: "#D70015"
        }
      }
    }
  },
  plugins: []
};

export default config;
