import type { ReactNode } from "react"

/**
 * Click-to-source inspector for Vite. Render inside your app's entry (dev-only).
 * `projectRoot` is optional — when the Vite plugin is registered, the root is
 * read off the dev server; otherwise pass a `VITE_INSPECTOR_ROOT` override.
 */
export declare function Inspector(props?: { projectRoot?: string }): ReactNode | null

/** Endpoint served by `inspectorPlugin()` that reports the project root. */
export declare const INSPECTOR_ENDPOINT: "/__open-in-code-editor"

/**
 * Dev-only Vite plugin. Register it in `vite.config.ts` next to `react()`:
 *   plugins: [inspectorPlugin(), react()]
 */
export declare function inspectorPlugin(): {
  name: string
  apply: "serve"
  configResolved(config: { root?: string; base?: string }): void
  configureServer(server: {
    middlewares: {
      use(path: string, handler: (...args: unknown[]) => unknown): unknown
    }
  }): void
}
