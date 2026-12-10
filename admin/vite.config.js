import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/",
  appType: "mpa",
  server: {
    host: "0.0.0.0",
    port: 8082,
    allowedHosts: true,
  },
  preview: {
    host: "0.0.0.0",
    port: 8082,
    allowedHosts: true,
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
