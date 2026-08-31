/**
 * Dev-only Vite plugin for the click-to-source inspector.
 *
 * The browser needs an *absolute* path to build an editor deeplink
 * (`cursor://file/Users/you/app/src/Card.tsx:12:3`), but a Vite app only ever
 * sees project-relative module URLs. This plugin closes that gap: it answers
 * `GET /__open-in-code-editor` with the dev server's own project root (and
 * `base`, which resolved module paths carry but the root does not), so the
 * inspector never has to be told the path out of band (the older
 * `VITE_INSPECTOR_ROOT` still works, but it is machine-specific, gitignored,
 * and only picked up on a dev-server restart).
 *
 * Register it in vite.config.*:
 *   import { inspectorPlugin } from "click-element-to-code/vite"
 *   export default defineConfig({ plugins: [inspectorPlugin(), react()] })
 *
 * `apply: "serve"` keeps it out of production builds entirely.
 *
 * Two deliberate constraints:
 *  - no `import type { Plugin } from "vite"` — projects that don't depend on
 *    Vite must still compile this module. The structural types below satisfy
 *    Vite's PluginOption.
 *  - no Node built-ins (`node:fs`, `process`) — everything here comes from
 *    Vite's own objects instead, so the module also typechecks in Next.js-only
 *    apps and stays safe in the browser graph (source.vite.ts imports it).
 */

export const INSPECTOR_ENDPOINT = "/__open-in-code-editor"

type ResolvedConfigLike = { root?: string; base?: string }

type ServerLike = {
  middlewares: {
    use(
      path: string,
      handler: (
        req: { method?: string; headers?: Record<string, string | string[] | undefined> },
        res: {
          statusCode: number
          setHeader(name: string, value: string): void
          end(body?: string): void
        },
        next: () => void
      ) => void
    ): unknown
  }
}

export function inspectorPlugin() {
  // Vite's `root` — not the process cwd — is what module URLs are relative to,
  // so it's the correct base for the paths the inspector resolves. The two
  // differ in monorepos and whenever `root` is set explicitly.
  let root = ""
  // Resolved source paths come from module URL pathnames, so they include the
  // base while the root doesn't — the browser needs both to join them.
  let base = "/"

  return {
    name: "click-element-to-code",
    apply: "serve" as const,
    configResolved(config: ResolvedConfigLike) {
      root = config.root ?? ""
      base = config.base ?? "/"
    },
    configureServer(server: ServerLike) {
      server.middlewares.use(INSPECTOR_ENDPOINT, (req, res, next) => {
        if (req.method && req.method !== "GET" && req.method !== "HEAD") return next()
        // The response names an absolute path on this machine. Browsers label
        // the inspector's own request `same-origin`; a cross-site page reading
        // it (on Vite versions that defaulted `server.cors` on) gets nothing.
        // Requests without the header — curl, older browsers — are still served,
        // as is everything else a dev server exposes.
        const site = req.headers?.["sec-fetch-site"]
        if (typeof site === "string" && site !== "same-origin" && site !== "none") {
          res.statusCode = 403
          res.end()
          return
        }
        res.statusCode = 200
        res.setHeader("content-type", "application/json")
        res.setHeader("cache-control", "no-store")
        res.setHeader("vary", "sec-fetch-site")
        res.end(JSON.stringify({ root, base }))
      })
    },
  }
}
