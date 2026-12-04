import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import yaml from "@modyfi/vite-plugin-yaml";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), yaml()],
  resolve: {
    alias: {
      // @api-platform/admin imports "query-string" without declaring it;
      // react-admin@5.15+ replaced "query-string" with "@marmelab/query-string".
      "query-string": "@marmelab/query-string",
    },
  },
  server: {
    host: true,
  },
  build: {
    sourcemap: mode === "development",
    minify: "oxc",
  },
  base: "./",
}));
