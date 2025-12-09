import react from "@vitejs/plugin-react";
import { resolve } from "path";
import { defineConfig } from "vite";
import dts from "vite-plugin-dts";

export default defineConfig({
  plugins: [
    react(),
    dts({
      insertTypesEntry: true,
      rollupTypes: false
    })
  ],
  build: {
    lib: {
      entry: resolve(__dirname, "src/index.ts"),
      name: "LotteryTable",
      fileName: "index"
    },
    rollupOptions: {
      external: ["react", "react-dom", "three", "@lucky-boy/lottery"],
      output: {
        globals: {
          react: "React",
          "react-dom": "ReactDOM",
          three: "THREE"
        }
      }
    }
  }
});
