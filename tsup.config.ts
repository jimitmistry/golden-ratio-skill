import { defineConfig } from "tsup";

export default defineConfig({
  entry: { index: "src/index.ts", "core/index": "src/core/index.ts" },
  format: ["esm"],
  dts: false, // declarations come from tsc (see tsconfig.build.json)
  clean: true,
  sourcemap: true,
  external: ["react", "react/jsx-runtime", "motion", "motion/react"],
});
