import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./": o site funciona em qualquer pasta do public_html (raiz ou subpasta) na HostGator.
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: { outDir: "dist", assetsInlineLimit: 0 },
});
