/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: {
    colors: {
      ink: {50:"#f2f6f4",100:"#e2ece8",600:"#17594b",700:"#11453b",800:"#0d332c",900:"#08241f"},
      navy: {50:"#eef6f3",100:"#d7eae2",600:"#0e7c66",700:"#0b6353",800:"#0d4a3e",900:"#08241f"},
      accent: {400:"#f6c453",500:"#f2b705",600:"#d99e06"},
      paper: "#f7f4ec",
    },
    fontFamily: { sans:["Inter","system-ui","-apple-system","Segoe UI","Roboto","sans-serif"], display:["Georgia","'Times New Roman'","serif"] },
    boxShadow: { lift:"0 18px 40px -18px rgba(8,36,31,.35)", card:"0 2px 10px rgba(8,36,31,.07)" },
  }},
  plugins: [],
};
