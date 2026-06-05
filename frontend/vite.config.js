import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },
      "^/[a-zA-Z0-9_-]{3,20}$": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },
    },
  },
});
