/**
 * Next.js API route that reports which editors are installed, so the picker
 * only offers real choices. Wire it into your app by re-exporting:
 *
 *   // app/api/inspector/route.ts
 *   export { GET } from "click-element-to-code/route"
 */
export declare function GET(): Promise<Response>
