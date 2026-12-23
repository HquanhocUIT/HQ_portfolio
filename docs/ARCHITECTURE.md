# Architecture

## Responsibilities

Frontend owns presentation and browser preferences. Backend owns portfolio content and the read-only HTTP contract. Build scripts package the two into one deployable artifact; neither layer imports the other layer's implementation. No database is needed for this portfolio's current features.

```mermaid
flowchart LR
  Visitor[Visitor browser] --> Frontend[frontend: HTML / CSS / ES modules]
  Frontend -->|GET /api/portfolio| API[backend: createApp]
  API --> Content[backend: VI/EN content and projects]
  API --> Assets[Allowlisted frontend assets]
  API --> Local[Local Node adapter]
  API --> Hosted[Hosted Worker adapter]
```

## API

| Method | Path | Response |
| --- | --- | --- |
| GET / HEAD | `/api/portfolio` | `{ copy: { vi, en }, projects: [...] }` |
| GET / HEAD | `/api/health` | `{ status: "ok" }`; process readiness only |
| GET / HEAD | `/`, `/index.html`, known `/src/*`, known `/assets/*` | Allowlisted frontend asset |
| Any mutation method | Any path | 405, `Allow: GET, HEAD` |
| Unknown path | Any unknown API/asset | 404 |

Errors use `{ error: { code, message } }` on API routes. There is no write endpoint, login, contact submission, or visitor tracking. The email action opens the visitor's mail app; clipboard writes occur only after the visitor clicks Copy. Optional language preference is stored locally. Query `?lang=vi` or `?lang=en` takes precedence over the saved preference.

The server never constructs filesystem paths from requests. Assets are collected from explicit frontend directories and looked up by exact map keys. Only these assets and the public portfolio content are exposed. CSP, MIME sniffing protection, referrer and permissions policies apply to responses. No CORS headers grant another origin API access.

## Runtime and build

`backend/src/app.mjs` exports the fetch handler factory. `server.mjs` adapts Node HTTP requests for local development. `scripts/build.mjs` serializes public content and allowlisted assets alongside that same handler into the self-contained Worker. Binary assets are base64-encoded at build time and returned with their actual MIME type. Only the generated artifact is embedded, with no environment variables or source-repository credentials.

This trades CDN asset separation for a dependency-free small portfolio deployment. If a future gallery makes the Worker too large, move assets to native static hosting rather than embedding more media. Current source has three project screenshots and local fonts.

## Design contract

White / pale blue surfaces, navy type, restrained cobalt links. Lora display typography with Be Vietnam Pro body typography, both hosted locally and including Vietnamese characters. Original asymmetric hero with an HQ monogram, screenshot-led project cards, readable project dialogs, compact education/recognition section. No fabricated portrait, certifications, employment or results.

Native buttons, anchors and dialog preserve keyboard semantics. Mobile navigation exposes expanded state. Dialog closes with Escape and restores focus. Filters retain selection when the language changes. Browser QA covers 320, 390, 768, 1024 and 1440 pixels, both locales, reload persistence, filtering, dialog behavior, mobile navigation, copy email, reduced motion and missing assets.
