import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load all env vars (including non-VITE_ ones) — server-side only, never in the bundle
  const env = loadEnv(mode, process.cwd(), "");

  const consultUrl = new URL(env.N8N_CONSULTA_URL || "http://localhost:5678");
  const detailedUrl = new URL(
    env.N8N_CONSULTA_DETALHADA_URL || "http://localhost:5678",
  );
  const authHeaders = env.N8N_ACCESS_TOKEN
    ? { Authorization: `Bearer ${env.N8N_ACCESS_TOKEN}` }
    : {};

  return {
    plugins: [react()],
    server: {
      proxy: {
        "/api/tracking-details": {
          target: `${detailedUrl.protocol}//${detailedUrl.host}`,
          changeOrigin: true,
          rewrite: (path) =>
            path.replace("/api/tracking-details", detailedUrl.pathname),
          headers: authHeaders,
        },
        "/api/tracking": {
          target: `${consultUrl.protocol}//${consultUrl.host}`,
          changeOrigin: true,
          rewrite: (path) => path.replace("/api/tracking", consultUrl.pathname),
          headers: authHeaders,
        },
      },
    },
  };
});
