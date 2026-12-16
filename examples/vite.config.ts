import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

// The gallery imports the library straight from source.
export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  base: "./",
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^golden-ratio-ui\/core$/, replacement: fileURLToPath(new URL("../src/core/index.ts", import.meta.url)) },
      { find: /^golden-ratio-ui$/, replacement: fileURLToPath(new URL("../src/index.ts", import.meta.url)) },
    ],
  },
});
