import { fileURLToPath } from "node:url"
import { defineConfig } from "tsup"
import type { Plugin } from "esbuild"

const resolve = (p: string) => fileURLToPath(new URL(p, import.meta.url))

// The shared <Inspector/> imports its resolver as "./source". esbuild's
// `alias` option rejects relative keys, so a tiny onResolve plugin redirects
// that one import to the framework resolver: source.ts (Next.js) for the
// main bundle, source.vite.ts for the "./vite" bundle.
function swapResolver(resolver: string): Plugin {
  const target = resolve(resolver)
  return {
    name: "swap-source-resolver",
    setup(build) {
      build.onResolve({ filter: /^\.\/source$/ }, (args) => {
        if (args.importer.endsWith("/Inspector.tsx")) {
          return { path: target, namespace: "file" }
        }
      })
    },
  }
}

const client = {
  format: ["esm"] as const,
  external: ["react", "react-dom", "react/jsx-runtime"],
  // The entry is a client component; keep the directive at the top of the
  // output so Next.js treats the built file as a client boundary.
  banner: { js: '"use client";' },
}

export default defineConfig([
  {
    entry: { index: "src/index.ts" },
    ...client,
    esbuildOptions(es) {
      es.plugins = [...(es.plugins ?? []), swapResolver("src/source.ts")]
    },
    clean: true,
  },
  {
    entry: { vite: "src/vite-index.ts" },
    ...client,
    esbuildOptions(es) {
      es.plugins = [...(es.plugins ?? []), swapResolver("src/source.vite.ts")]
    },
  },
  {
    entry: { route: "src/route.ts" },
    format: ["esm"],
    external: ["node:fs"],
  },
])
