# Nina Yao — interactive portfolio

A single-page, scroll-driven portfolio. Built with Next.js (App Router), TypeScript (strict) and Tailwind CSS v4. The hero is a React Three Fiber "Scanner": a wireframe web page that the cursor scans for UI defects.

## Status

| Phase                  | Scope                                                                  | State    |
| ---------------------- | ---------------------------------------------------------------------- | -------- |
| P1 Skeleton            | Tokens, fonts, every section as static, accessible HTML, typed content | **Done** |
| P2 Hero 3D             | Wireframe UI, scan-beam shader, defect markers, fallbacks              | **Done** |
| P3 Scroll choreography | Per-chapter target transforms, charts, CI ticks                        | Next     |
| P4 Polish              | Real media, OG image, analytics, Playwright, CI                        | —        |

## Run locally

Requires Node 20+ (Node 22 LTS recommended).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run lint && npm run typecheck
```

## Architecture

```
app/            layout (fonts, metadata, JSON-LD, skip link) and page (section order)
components/
  sections/     Hero, ProjectChapter (shared by the three projects), Skills, Journey, Contact
  scene/        HeroVisual (picks 3D or poster), ScannerCanvas, WireframeUI, ScanBeamMaterial,
                DefectMarkers, HeroPoster (static SVG fallback)
  ui/           Nav, ProgressRail, EmailButton (mailto + copy), CopyEmail, Rich (TODO markers)
content/        All copy, typed. Edit text here, not in components.
lib/            layouts (wireframe + defect data), device checks, analytics (no-op until P4)
```

- **Content is separate from components.** Every word on the page lives in `content/*.ts`.
- **No invented facts.** Any string containing `[TODO ...]` is rendered as a visible dashed placeholder by `components/ui/Rich.tsx`. Search for `[TODO` to find everything still missing.
- **Works without JavaScript.** The page is statically generated. Email, links and all text work as plain HTML; JS only adds copy-to-clipboard, the skills filter, the timeline buttons and the progress rail.
- **Design tokens** are CSS variables in `app/globals.css`, exposed to Tailwind via `@theme`. They are a first draft and expected to change.

## How the Scanner works

- **One layout, two renderers.** `lib/layouts.ts` describes the page in a 480 × 380 design frame. `HeroPoster` draws it as SVG; `WireframeUI` draws the same data in WebGL, so the poster-to-3D crossfade lines up.
- **One draw call for the page.** Every rectangle, line, image placeholder and circle is an instance of a single quad (`InstancedMesh`). Per-instance attributes give size, kind, stroke weight and opacity. The fragment shader (`ScanBeamMaterial.ts`) turns each quad into crisp 1px strokes with `fwidth`, so the lines stay sharp at any zoom or DPR. The beam halo is a second mesh: 2 draw calls in total.
- **The beam is a uniform.** The pointer is raycast onto the tilted page plane and passed to the shader in page-local units. Strokes inside the radius shift to the signal colour and thicken a little. After 2 s without movement, or on touch devices, the beam follows a slow Lissajous path; a tap scans that spot.
- **Defects** are boxes in the same instanced mesh with opacity 0. When the beam centre enters one, it fades in and a DOM label (a real button) is pinned to its corner by projecting the corner to screen space each frame. The button opens a short card about that defect type.
- **Fallbacks.** The poster is server-rendered, so text and layout never wait for three.js. `HeroVisual` loads the canvas with `next/dynamic` (`ssr: false`) only when WebGL is available, `prefers-reduced-motion` is off and the device is not a low-end phone (mobile with ≤ 4 cores). A lost WebGL context drops back to the poster.
- **Rendering pauses** (`frameloop="never"`) when the hero leaves the viewport or the tab is hidden.

### Notes

- `--signal-deep` (#B5340F) was added because the PRD accent `#E5481E` on paper is about 3.5:1, below WCAG AA for text. The bright accent stays for non-text marks (scan boxes, rail dot); text and filled buttons use the deeper shade.
- `package.json` overrides `magic-string` to 0.30.x. Tailwind 4.3 pulls in an ESM-only 1.x that fails under Node < 20.19 when Next loads it with `require`.
