import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" makes the build work from a domain root or a sub-path (GitHub Pages).
// Routing uses URL hashes (#/records), so no server rewrites are required.
export default defineConfig({
  base: "./",
  plugins: [react()],
});
