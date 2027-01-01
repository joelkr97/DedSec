/** @type {import('tailwindcss').Config} */
// Dark theme sampled from Joel's screenshots of the original in-app CivicTrack:
// page #0a1622, header #071c2f, cards #122333, borders #1e3a52,
// yellow #ffd166, bright blue buttons, Public Sans.
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}", "./lib/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: {
    colors: {
      ink: {50:"#122333",100:"#1e3a52",600:"#5ea9f5",700:"#1e6edf",800:"#0a2438",900:"#071c2f"},
      navy: {50:"#122333",100:"#1e3a52",600:"#5ea9f5",700:"#1e6edf",800:"#0a2438",900:"#071c2f"},
      accent: {400:"#ffd166",500:"#ffd166",600:"#f0bc3c"},
      paper: "#0a1622",
      civic: {blue:"#5ea9f5",brightblue:"#1e6edf",navy:"#0a2438",header:"#071c2f",yellow:"#ffd166",green:"#2fbf71",amber:"#f59e0b",red:"#f26d6d",dim:"#9db2c8",border:"#1e3a52",alt:"#122333",card:"#122333",input:"#0d1d2e",text:"#ffffff"},
    },
    fontFamily: { sans:["'Public Sans'","system-ui","-apple-system","Segoe UI","Roboto","sans-serif"], display:["'Public Sans'","system-ui","sans-serif"] },
    boxShadow: { lift:"0 12px 32px -12px rgba(0,0,0,.6)", card:"0 1px 3px rgba(0,0,0,.35)" },
    borderRadius: { card:"14px" },
  }},
  plugins: [],
};
