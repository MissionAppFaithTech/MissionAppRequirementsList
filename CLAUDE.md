# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

The functional and non-functional requirements specification of **Mission App** (pt-BR), published as a
Next.js 16 + React 19 + TypeScript app at https://mission-app-requirements-list.vercel.app/. It is a single
long page with scroll-spy navigation; the legacy GitHub Pages URL only redirects here (keeping the `#anchor`).

## Commands

Package manager is **pnpm** (pinned in `packageManager`).

```bash
pnpm dev                 # dev server
pnpm build               # static build (the page is prerendered)
pnpm typecheck           # tsc --noEmit
pnpm test                # vitest: content loader + search (src/lib/*.test.ts)
pnpm test:e2e            # Playwright (desktop 1440px + mobile 360px) incl. axe WCAG audit; builds and serves on :3100
```

Pre-push gate: `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm test:e2e` must all pass (the same checks CI
runs). The project has no lint and no mutation testing by decision; do not add them without asking.

## Content

- Requirements live in `content/rf/NN.md` and `content/nf/NN.md` (front matter `number`, `title`).
- Sub-items are numbered Markdown headings (`## 21.4 Personas`, `### 21.4.5 Página da Persona`). The leading
  number is the source of truth: it yields the code (`RF 21.4.5`) and the anchor (`rf-21-4-5`, `rnf-1-5` for NF —
  the legacy site's scheme, so old links keep working). Do not add "(RF x.y)" to headings.
- Citations in the text ("RF 13.8", "NF 1.5", "Requisito 18.4") are auto-linked; `loadRequirements` throws
  `UnknownReferenceError` (build fails) if one points to a code that does not exist.
- Images live in `public/img/`; their intrinsic size is read at build time so anchors do not drift while they load.

## Architecture

- `src/lib/anchors.ts` — heading parsing, code/anchor scheme, citation finder (shared by loader and renderer).
- `src/lib/requirements.ts` — server-only loader (`node:fs`): Markdown → `Requirement[]` with a section tree and
  plain text per sub-item. `src/lib/model.ts` holds the types and `flattenSections` so client code can import
  them without pulling `node:fs` into the browser bundle.
- `src/lib/search.ts` — client-side full-text search (accent-insensitive, all words required, code > title > text,
  snippet with the match marked).
- `src/lib/markdown.tsx` — unified/remark pipeline rendering each requirement on the server (heading anchors,
  citation links, figures, focusable scroll regions).
- `src/lib/navigation.ts` — the one owner of in-page navigation: header geometry (`HEADER_HEIGHT` <
  `SCROLL_MARGIN` <= `ACTIVATION_OFFSET`, invariant unit-tested), `goToAnchor` (instant for long jumps, smooth for
  short ones), `goToTop`, and interception of plain clicks on in-page links. Every jump goes through it; do not
  hard-code these offsets elsewhere. `useActiveAnchor.ts` is scroll-spy only and reads `ACTIVATION_OFFSET` from it.
- `src/components/DocShell.tsx` — header, sidebar/drawer, "Nesta seção" column, Ctrl+K and "/" shortcuts,
  back-to-top button; delegates every jump to `navigation.ts`.
- `src/theme/` — copied from MissionAppFrontend (`theme.ts`, `AppThemeProvider.tsx`); keep it in sync with the
  Frontend rather than restyling locally. Follow the Frontend's mobile-first and WCAG 2.2 AA rules.

## Deployment

Vercel project `mission-app-requirements-list` (team "Pedro's projects") is linked to this repo: pushes to `main`
deploy production, PRs get previews. `.github/workflows/ci.yml` runs typecheck, unit and e2e tests;
`.github/workflows/pages.yml` publishes only `pages-redirect/` to GitHub Pages.
