## What this repo is

Minimalist Astro landing page deployed at `authkestra.com` (`Authkestra/landing`). Feature documentation lives in `Authkestra/docs` (`../authkestra-docs`). Check real APIs against `Authkestra/authkestra` (`../authkestra`).

## Design tokens are immutable here

`src/styles/tokens.css` is copied verbatim from `authkestra/design/tokens.css`. Never edit it in place (`scripts/verify-landing.mjs` asserts `git diff src/styles/tokens.css` is empty). Follow `authkestra/design/DESIGN.md`: neutral `#09090b` ground, semantic role tokens only (zero hex literals in components), zero `@keyframes` animations, and Lucide `1.5` stroke icons.

## Verification invariants

- `#ak-demo` must expose both `ak init` and `ak add` stepped flows.
- Do not render `<table>` or `id="comparison"`.
- Zero `@keyframes` animations in `dist/index.html` or `dist/_astro/*.css`.
- Zero `play.authkestra.com` references.
- Preserve all `MOVED_TO_DOCS` redirects in `astro.config.mjs`.

## Commands

| Command | Action |
| :--- | :--- |
| `pnpm install` | Installs dependencies |
| `pnpm dev` | Starts local dev server at `localhost:4321` |
| `pnpm run build` | Builds the production site to `./dist/` |
| `pnpm run verify` | Runs acceptance, SEO, redirect, animation, and token checks |
| `pnpm preview` | Previews the build locally |
