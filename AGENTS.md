## What this repo is

Standalone Astro landing page deployed at `authkestra.com` (`Authkestra/landing`). It has no `crates/` directory; check real APIs against `Authkestra/authkestra` (sibling repo `../authkestra`).

## Design tokens are immutable here

`src/styles/tokens.css` is copied verbatim from `authkestra/design/tokens.css`. Never edit colours, spacing, or type values in place (`scripts/verify-landing.mjs` asserts `git diff src/styles/tokens.css` is empty). Follow `authkestra/design/DESIGN.md`: neutral `#09090b` ground, at most one rust accent per region, semantic role tokens only (zero hex literals in components), and Lucide `1.5` stroke icons.

## Verification invariants

- First `<button role="tab">` on `dist/index.html` must be Quickstart Tab 1 (`MCP Server Agent Guard`).
- Do not render `<table>` or `id="comparison"`.
- Zero `@keyframes` animations in `dist/index.html` or `dist/_astro/*.css`.
- Preserve all `MOVED_TO_DOCS` redirects in `astro.config.mjs`.
- Keep FAQ entries synchronized between `Faq.astro` and JSON-LD by editing `src/data/faq.ts` only.

## Commands

| Command | Action |
| :--- | :--- |
| `pnpm install` | Installs dependencies |
| `pnpm dev` | Starts local dev server at `localhost:4321` |
| `pnpm run build` | Builds the production site to `./dist/` |
| `pnpm run verify` | Runs acceptance, SEO, redirect, and token immutability checks |
| `pnpm preview` | Previews the build locally |
