// Vite settings. The port must match FRONTEND_ORIGIN in .env, or the API refuses the browser's requests.
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // Use the root .env. Vite only gives the browser values that start with VITE_.
  envDir: "..",
  server: { port: 5173, strictPort: true },
});
