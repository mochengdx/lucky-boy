/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx,js,jsx}",
    "../packages/lottery-mars/src/**/*.{ts,tsx,js,jsx}",
    "../packages/lottery-helix/src/**/*.{ts,tsx,js,jsx}",
    "../packages/lottery-grid/src/**/*.{ts,tsx,js,jsx}",
    "../packages/lottery-table/src/**/*.{ts,tsx,js,jsx}",
    "../packages/lottery-ui/src/**/*.{ts,tsx,js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        planet: {
          bg: "#050510", // 冥色 (Deep Dark Space)
          panel: "#1A202C", // 墨灰 (Ink Grey)
          card: "#2D3748", // 鸦青 (Raven Blue-Grey)
          primary: "#177CB0", // 天青 (Azure / Tianqing) - Main Brand Color
          secondary: "#8D4BBB", // 紫檀 (Purple Sandalwood) - Secondary Brand Color
          accent: "#F05654", // 银红 (Silver Red) - Action/Highlight
          blue: "#66CCFF", // 蔚蓝 (Cerulean) - Glow effects
          purple: "#C77EB5", // 葛巾紫 (Gejin Purple) - Glow effects
          pink: "#F1939C" // 桃夭 (Peach Blossom) - Glow effects
        }
      }
    }
  },
  plugins: []
};
