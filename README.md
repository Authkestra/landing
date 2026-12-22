# Authkestra Landing Page (`authkestra.com`)

[![Site Status](https://img.shields.io/website?url=https%3A%2F%2Fauthkestra.com&label=authkestra.com&logo=astro&color=f4845f)](https://authkestra.com)
[![Documentation](https://img.shields.io/badge/docs-docs.authkestra.com-e85d2f)](https://docs.authkestra.com)
[![crates.io](https://img.shields.io/crates/v/authkestra.svg?color=ce422b)](https://crates.io/crates/authkestra)
[![License](https://img.shields.io/badge/license-MIT%2FApache--2.0-blue.svg)](https://github.com/Authkestra/authkestra)

Source for **[authkestra.com](https://authkestra.com)**, built with Astro. Targets **Authkestra `v0.16`**.

## What is on the page

- **Hero + Project Setup Configurator (`Hero.astro`)**: Interactive static configurator synced 1-to-1 with the `ak` CLI (`crates/authkestra-cli`). Pick HTTP framework (`axum`, `actix`, `none`), mode (`sessions`, `stateless`, `both`), storage backend, auth methods, and capabilities (`mcp`, `policy`, `op`, `ssf`) to preview the exact `ak new`, `ak init`, `cargo add`, and `src/auth.rs` output.
- **MCP Security Tiers + Typestate Safety (`AiMcpSecurity.astro`)**: Static 2D diagrams of the three MCP security tiers (`Public`, `Scoped`, `HumanApproved`) plus a static explanation of `Engine<S, T>` compile-time typestate safety with a real `rustc` `error[E0599]` diagnostic.
- **3-Tab Quickstart (`Quickstart.astro`)**: Copyable `cargo add` commands and Rust snippets for MCP Server Agent Guard, Passkeys with Re-Proof Gating, and Stateless OAuth2 (`v0.16`).
- **Capabilities, Ecosystem & Posture (`Capabilities.astro`)**: Sign-in methods, verified workspace crates (`authkestra-mcp`, `authkestra-engine`, `authkestra-op`, `authkestra-resource`, `authkestra-policy`, `authkestra-ssf`, `authkestra-store-sqlx`), companion link to [akv.authkestra.com](https://akv.authkestra.com), and pre-1.0 security posture.
- **Shared FAQ & JSON-LD (`src/data/faq.ts`, `Faq.astro`, `Layout.astro`)**: Single source of truth for rendered FAQs and `FAQPage` structured data.
- **Redirects & AI discovery**: Preserves all 21+ legacy `docs.authkestra.com` redirects in `astro.config.mjs`, plus `/llms.txt` and `/sitemap.xml`.

## Design token invariant

`src/styles/tokens.css` is a verbatim copy of `authkestra/design/tokens.css`. Do not edit it in place; `pnpm run verify` fails if `git diff src/styles/tokens.css` is non-empty. Components consume semantic role tokens (`hsl(var(--...))`), zero `@keyframes` animations, and Lucide icons at `1.5` stroke weight.

## Commands

```bash
pnpm install
pnpm dev          # http://localhost:4321
pnpm run build    # Static build to dist/
pnpm run verify   # Acceptance, SEO, redirect, and token immutability checks
pnpm run preview  # Serve dist/ locally
```

## Ecosystem links

- Main repository: [github.com/Authkestra/authkestra](https://github.com/Authkestra/authkestra)
- Authkestra Vault (`akv`): [akv.authkestra.com](https://akv.authkestra.com)
- Documentation: [docs.authkestra.com](https://docs.authkestra.com)
- Agent Skills: [github.com/Authkestra/skills](https://github.com/Authkestra/skills)
- crates.io: [crates.io/crates/authkestra](https://crates.io/crates/authkestra)

## License

Dual-licensed under MIT or Apache-2.0, at your option.
