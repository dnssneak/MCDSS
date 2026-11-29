// Vite settings. The port must match FRONTEND_ORIGIN in .env, or the API refuses the browser's requests.
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
});
