import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@careerconnect/shared-types": fileURLToPath(
        new URL("../../packages/shared-types/src/index.ts", import.meta.url),
      ),
    },
  },
  define: {
    __API_BASE_URL__: JSON.stringify(process.env.VITE_API_URL ?? "http://localhost:4000"),
    __JAVA_BASE_URL__: JSON.stringify(process.env.VITE_JAVA_URL ?? "http://localhost:8081"),
  },
  server: {
    port: 5173,
  },
});
