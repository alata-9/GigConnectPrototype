import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  build: { assetsInlineLimit: 1_000_000, modulePreload: false },
  // Figma Make has no /api server, so the app runs in browser-only mode there.
  define: process.env.FIGMA ? { "import.meta.env.VITE_NO_BACKEND": JSON.stringify("1") } : {},
});
