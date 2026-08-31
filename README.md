# click-element-to-code

Hold **⌥ Option / Alt** in your dev server, hover any element to see its
component name, line, and source file — then **⌥ Option / Alt + click** to open
that exact location in your editor.

在开发服务器中按住 **⌥ Option（Mac）/ Alt（Windows）**，悬停任意元素即可看到组件名、
行号和源文件，然后 **⌥ Option / Alt + 点击** 在编辑器中打开对应位置。

Works with **Next.js 16** (Turbopack) and **Vite** on **React 19**. Dev-only —
renders nothing in production builds.

---

## Screenshots / 截图

Hold **⌥ Option / Alt** to highlight an element and see its component, file, and
line — then click to open that location in your editor:

按住 **⌥ Option / Alt** 高亮元素并显示组件、文件与行号，点击即可在编辑器中打开对应位置：

![Hover to inspect an element and see its component and source location](https://raw.githubusercontent.com/understand-deep-explore/click-element-to-code/main/docs/click-element.jpg)

![Open the exact source location in your editor](https://raw.githubusercontent.com/understand-deep-explore/click-element-to-code/main/docs/jump-to-code.jpg)

---

## Features / 功能

- **⌥ Option / Alt** hover: highlight the element and show component name + file + line.
- **⌥ Option / Alt + click**: open the component's definition in your editor.
- **⌥ Option / Alt + Shift + click**: jump to where the component is *used* on the page
  (the label turns violet and reads `usage`).
- Editor picker (top-right while inspecting), persisted in `localStorage`.
- Works with Server and Client Components on Next.js; any React component on Vite.
- No runtime dependencies, no build-time transform of your source.

---

## Requirements / 使用条件

| Framework | Requirements |
| --- | --- |
| Next.js | Next.js **16** dev server (Turbopack, default `.next` distDir) + React **19** in dev mode |
| Vite | Vite + `@vitejs/plugin-react` + React **19** in dev mode |

### Limitations / 限制

- **Dev only.** The component is gated on `NODE_ENV === "development"` (Next.js)
  or `import.meta.env.DEV` (Vite). It is never mounted in production builds, and
  the source-map endpoints it relies on only exist in the dev server.
- **React 19 required.** It reads React dev-mode internals (`__reactFiber$*`,
  `_debugOwner`, `_debugStack`) that changed with React 19; earlier React
  versions are not supported.
- **Next.js 16 / default `.next` distDir** only. The resolver rewrites client
  chunk URLs to `<projectRoot>/.next/dev/static/…`, so a custom distDir is not
  supported.
- **Vite needs the dev-server plugin (or `VITE_INSPECTOR_ROOT`)** for editor
  deeplinks to work — the browser needs an absolute path, which Vite only
  serves through the plugin (see below).
- **Editors open via their URL scheme** (`vscode://`, `cursor://`, …). The
  browser launches them directly, so they must be installed and their URL
  scheme registered. The "Auto" option defers to the dev server's own editor
  detection instead.
- **Not for production** — it's a developer tool. Do not ship it to users.

| 框架 | 要求 |
| --- | --- |
| Next.js | Next.js **16**（Turbopack，默认 `.next` distDir）+ React **19** 开发模式 |
| Vite | Vite + `@vitejs/plugin-react` + React **19** 开发模式 |

**限制**：仅开发环境生效；需要 React 19；Next.js 仅支持默认 distDir；Vite 需要 dev-server 插件（或 `VITE_INSPECTOR_ROOT`）才能打开编辑器；编辑器通过 URL scheme（`vscode://` 等）唤起；是开发者工具，不要用于生产。

---

## Install / 安装

```bash
pnpm add -D click-element-to-code
# or
npm install -D click-element-to-code
# or
yarn add -D click-element-to-code
```

---

## Next.js setup / Next.js 配置

**1. Render the inspector** in your root layout, inside `<body>`, gated to dev:

```tsx
// app/layout.tsx
import { Inspector } from "click-element-to-code"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html>
      <body>
        {children}
        {process.env.NODE_ENV === "development" && (
          <Inspector projectRoot={process.cwd()} />
        )}
      </body>
    </html>
  )
}
```

**2. (Optional, recommended)** wire the editor-detection route so the picker
only lists editors actually installed on your machine:

```ts
// app/api/inspector/route.ts
export { GET } from "click-element-to-code/route"
```

Without the route, a static editor list is shown — everything still works.

## Vite setup / Vite 配置

**1. Register the dev-server plugin** in `vite.config.ts` (it reports your
project root to the browser, which the editor deeplink needs):

```ts
// vite.config.ts
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { inspectorPlugin } from "click-element-to-code/vite"

export default defineConfig({
  plugins: [inspectorPlugin(), react()],
})
```

**2. Mount the inspector** in your entry (`src/main.tsx`), dev-only:

```tsx
// src/main.tsx
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { Inspector } from "click-element-to-code/vite"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
    {import.meta.env.DEV && <Inspector />}
  </StrictMode>
)
```

If you can't register the plugin, pass the root manually as a fallback:

```tsx
{import.meta.env.DEV && <Inspector projectRoot={import.meta.env.VITE_INSPECTOR_ROOT} />}
```

---

## Usage / 使用方法

1. Start your dev server.
2. Hold **⌥ Option / Alt** and move the mouse — elements get highlighted with
   their component name, file, and line.
3. **⌥ Option / Alt + click** to open the component's definition in your editor.
4. **⌥ Option / Alt + Shift + click** to jump to where the component is used on
   the page.
5. Press **Esc** to cancel. Choose an editor in the top-right picker while
   inspecting (persisted in `localStorage`).

按住 **⌥ Option / Alt** 移动鼠标高亮元素并显示组件/文件/行号；**⌥ Option / Alt + 点击**
打开组件定义；**⌥ Option / Alt + Shift + 点击** 跳到组件被使用的位置；**Esc** 退出；
检查时右上角可选择编辑器（保存在 `localStorage`）。

---

## Editors / 支持的编辑器

Supported URL schemes: **VS Code** (`vscode://`), **VS Code Insiders**,
**Cursor**, **Windsurf**, **Zed**, and **Auto** (defers to the dev server's own
editor detection via `REACT_EDITOR`/`EDITOR`).

支持：VS Code、VS Code Insiders、Cursor、Windsurf、Zed，以及 Auto（交给 dev server 自带的编辑器检测）。

---

## How it works / 原理

A client component reads the React fiber under the cursor and walks its owner
chain to collect JSX call sites. Those compiled positions are mapped back to
source via the source maps the dev server already produces:

- **Next.js**: the dev server's `/__nextjs_original-stack-frames` endpoint.
- **Vite**: every dev module is served with an inline sourcemap, decoded
  in-browser by a tiny VLQ reader.

Opening uses the selected editor's URL scheme with an absolute path.

原理：组件读取光标下的 React fiber 及其 owner 链收集 JSX 调用点，再通过 dev server
的 source map 映射回源码——Next.js 走 `/__nextjs_original-stack-frames` 端点；
Vite 直接在浏览器内解码模块内联的 sourcemap。打开用所选编辑器的 URL scheme。

---

## Package development / 包开发

```bash
pnpm install
pnpm typecheck   # tsc --noEmit
pnpm build       # tsup → dist/
```

`dist/` is gitignored and rebuilt on publish (`prepublishOnly`); the hand-written
types live in `types/` and are published alongside.

---

## License / 许可证

[MIT](./LICENSE). Derived from
[`open-in-code-editor`](https://github.com/unikolas/open-in-code-editor) by
[Nik Berezovsky](https://github.com/unikolas) (MIT) — see the license header
for attribution.

MIT 协议，源自 `open-in-code-editor`（MIT），署名见许可证文件。
