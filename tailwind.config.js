/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        navy: { 50: "#eef4ff", 100: "#d9e6ff", 600: "#1d4ed8", 700: "#1e40af", 800: "#172554", 900: "#0f2040" },
      },
    },
  },
  plugins: [],
};
