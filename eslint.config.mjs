import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "node_modules/**",
    "download/**",
    "skills/**",
    "upload/**",
    "scripts/**",
    "terminal-40-assets/**",
    "next-env.d.ts",
  ]),
]);
