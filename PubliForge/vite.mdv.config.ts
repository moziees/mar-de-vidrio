/* Compilación de las forjas para Mar de Vidrio: un solo script clásico (funciona también con file://). */
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";
import { threeCasa } from "./build/threeCasa";

export default defineConfig({
  plugins: [react(), tailwindcss(), threeCasa()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, ".") } },
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    outDir: "dist-mdv",
    emptyOutDir: true,
    copyPublicDir: true,
    lib: {
      entry: path.resolve(import.meta.dirname, "src/mdv-forjas.tsx"),
      name: "MDVForjasPaquete",
      formats: ["iife"],
      fileName: () => "forjas-mdv.js",
    },
  },
});
