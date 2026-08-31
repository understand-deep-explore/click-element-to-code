// Minimal ambient type for `import.meta.env` so the package typechecks without
// `vite/client`. `process` and `node:*` come from `@types/node` (tsconfig sets
// `types: ["node"]`). `import.meta.env` is replaced at build time by Vite; the
// Next.js bundles never see it.
interface ImportMeta {
  env: { DEV?: boolean; BASE_URL?: string; [key: string]: unknown }
}
