/** @type {import('tailwindcss').Config} */
// Colours matched to the original in-app CivicTrack (PPT/report screenshots).
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: {
    colors: {
      ink: {50:"#eef3f9",100:"#dce4ee",600:"#1d6fe0",700:"#155bb8",800:"#0b2c4a",900:"#0b2c4a"},
      navy: {50:"#eef3f9",100:"#dce4ee",600:"#1d6fe0",700:"#155bb8",800:"#0b2c4a",900:"#0b2c4a"},
      accent: {400:"#ffd166",500:"#ffd166",600:"#f0bc3c"},
      paper: "#f7f9fc",
      civic: {blue:"#1d6fe0",navy:"#0b2c4a",yellow:"#ffd166",green:"#178a50",amber:"#b45309",red:"#c62f3b",dim:"#5b6b7e",border:"#dce4ee",alt:"#eef3f9",text:"#16283c"},
    },
    fontFamily: { sans:["'Public Sans'","system-ui","-apple-system","Segoe UI","Roboto","sans-serif"], display:["'Public Sans'","system-ui","sans-serif"] },
    boxShadow: { lift:"0 12px 32px -12px rgba(11,44,74,.35)", card:"0 1px 3px rgba(11,44,74,.06)" },
    borderRadius: { card:"14px" },
  }},
  plugins: [],
};
