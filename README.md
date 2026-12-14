# Nina Yao — interactive portfolio

A single-page, scroll-driven portfolio. Built with Next.js (App Router), TypeScript (strict) and Tailwind CSS v4. A React Three Fiber "Scanner" scene is added in later phases.

## Status

| Phase                  | Scope                                                                  | State    |
| ---------------------- | ---------------------------------------------------------------------- | -------- |
| P1 Skeleton            | Tokens, fonts, every section as static, accessible HTML, typed content | **Done** |
| P2 Hero 3D             | Wireframe UI, scan-beam shader, defect markers, fallbacks              | Next     |
| P3 Scroll choreography | Per-chapter target transforms, charts, CI ticks                        | —        |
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
  scene/        HeroPoster: static SVG wireframe, the pre-3D poster and no-WebGL fallback
  ui/           Nav, ProgressRail, EmailButton (mailto + copy), CopyEmail, Rich (TODO markers)
content/        All copy, typed. Edit text here, not in components.
lib/            analytics (no-op until P4)
```

- **Content is separate from components.** Every word on the page lives in `content/*.ts`.
- **No invented facts.** Any string containing `[TODO ...]` is rendered as a visible dashed placeholder by `components/ui/Rich.tsx`. Search for `[TODO` to find everything still missing.
- **Works without JavaScript.** The page is statically generated. Email, links and all text work as plain HTML; JS only adds copy-to-clipboard, the skills filter, the timeline buttons and the progress rail.
- **Design tokens** are CSS variables in `app/globals.css`, exposed to Tailwind via `@theme`. They are a first draft and expected to change.

### Notes

- `--signal-deep` (#B5340F) was added because the PRD accent `#E5481E` on paper is about 3.5:1, below WCAG AA for text. The bright accent stays for non-text marks (scan boxes, rail dot); text and filled buttons use the deeper shade.
- `package.json` overrides `magic-string` to 0.30.x. Tailwind 4.3 pulls in an ESM-only 1.x that fails under Node < 20.19 when Next loads it with `require`.
