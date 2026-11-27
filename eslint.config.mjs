import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({
  baseDirectory: dirname(fileURLToPath(import.meta.url)),
});

const eslintConfig = [
  { ignores: [".next/**", "node_modules/**", "realtime/**", "next-env.d.ts"] },
  ...compat.extends("next/core-web-vitals.js", "next/typescript.js"),
];

export default eslintConfig;