import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  publicDir: false,
  build: {
    outDir: "public/assets",
    emptyOutDir: false,
    cssCodeSplit: false,
    lib: {
      entry: "src/client/cast-advisor-island.tsx",
      formats: ["es"],
      fileName: () => "cast-advisor.js"
    },
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name?.endsWith(".css")) {
            return "cast-advisor.css";
          }
          return "cast-advisor-[name][extname]";
        }
      }
    }
  },
  define: {
    "process.env.NODE_ENV": JSON.stringify("production")
  }
});
