import type { ReactNode } from "react"

/**
 * Click-to-source inspector. Render inside your root layout / entry (dev-only).
 * `projectRoot` is passed by Next.js as `process.cwd()`; on Vite it's optional
 * (the dev-server plugin reports the root instead).
 */
export declare function Inspector(props?: { projectRoot?: string }): ReactNode | null
