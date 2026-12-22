# Authkestra Landing Page (`authkestra.com`)

[![Site Status](https://img.shields.io/website?url=https%3A%2F%2Fauthkestra.com&label=authkestra.com&logo=astro&color=f4845f)](https://authkestra.com)
[![Documentation](https://img.shields.io/badge/docs-docs.authkestra.com-e85d2f)](https://docs.authkestra.com)
[![crates.io](https://img.shields.io/crates/v/authkestra.svg?color=ce422b)](https://crates.io/crates/authkestra)
[![License](https://img.shields.io/badge/license-MIT%2FApache--2.0-blue.svg)](https://github.com/Authkestra/authkestra)

Minimalist landing page for **[authkestra.com](https://authkestra.com)**, built with Astro. Detailed feature docs, typestate safety diagnostics, MCP tiers, and FAQ live at **[docs.authkestra.com](https://docs.authkestra.com)**.

## What is on the page

- **Centered Hero (`Hero.astro`)**: Headline, one-line summary, `Read the docs` and `GitHub` actions.
- **Interactive `ak` CLI Wizard (`#ak-demo`)**: Full-width stepped terminal demo matching `crates/authkestra-cli` with both `ak init` (5 steps -> `Cargo.toml`, `src/auth.rs`, `.env.example`, and `cargo add`) and `ak add` (2 steps -> `cargo add`, `.env`, and wiring snippet). Zero animations; keyboard-accessible (`↑`/`↓`, `Space`, `Enter`, `Backspace`).
- **Companion strip**: Links to [docs.authkestra.com](https://docs.authkestra.com) and [akv.authkestra.com](https://akv.authkestra.com).
- **Redirects & AI discovery**: Preserves all 21+ legacy `docs.authkestra.com` redirects in `astro.config.mjs`, plus `/llms.txt` and `/sitemap.xml`.

## Design invariants

- `src/styles/tokens.css` is immutable (verbatim copy of `authkestra/design/tokens.css`).
- Semantic role tokens only (zero hex literals in components).
- Zero `@keyframes` animations.

## Commands

```bash
pnpm install
pnpm dev          # http://localhost:4321
pnpm run build    # Static build to dist/
pnpm run verify   # Acceptance, SEO, redirect, animation, and token checks
pnpm run preview  # Serve dist/ locally
```

## License

Dual-licensed under MIT or Apache-2.0, at your option.
