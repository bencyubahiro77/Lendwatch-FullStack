/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#1361BD",
          dark: "#0D4A8F",
          light: "#3B82F6",
          bg: "#EFF6FF",
          foreground: "#FFFFFF",
        },
      },
    },
  },
  plugins: [],
};
