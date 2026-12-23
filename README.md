# Nguyễn Phan Hoàng Quân — Portfolio

Vietnamese / English internship portfolio for an Information Systems student at UIT (2024–2028, expected). Original light navy-and-blue design informed by the reference portfolio, using actual project screenshots and user-confirmed contributions.

## Run

Requires Node.js 22 or newer. No third-party dependencies or installation step.

```powershell
npm run dev
```

Open http://127.0.0.1:4173. For another local port, set `$env:PORT = '4180'` before starting. The Node process serves both the frontend and the backend API on the same origin. Restart after changes to images or content; `npm run dev` watches imported JS modules.

```powershell
npm test
npm run build
```

The build creates a self-contained Worker ES module at `dist/server/index.js` with the frontend assets embedded. If present locally, the private `.openai/hosting.json` file is copied alongside the Worker. The portfolio has no database, API keys, or external font dependencies.

## Deploy

- **Vercel** uses `vercel.json` and `api/portfolio-app.mjs` to serve the portfolio and read-only API on the same origin. Deploy production from the `main` branch.
- **Render** runs a Node web service from `main` with `npm test` as the build command, `npm start` as the start command, `HOST=0.0.0.0`, and `/api/health` as the health check. The server reads the port from Render's `PORT` environment variable.

## Directory responsibilities

```text
frontend/
  index.html              Semantic page and initial Vietnamese content
  src/app.mjs             Language, project filters, dialogs and navigation
  src/model.mjs           Pure locale/filter rules
  src/styles.css          Responsive design tokens and styles
  public/assets/          Real screenshots, local fonts and licenses
backend/
  src/content.mjs         One source for VI/EN copy and project descriptions
  src/app.mjs             Read-only API and allowlisted asset responses
  src/server.mjs          Node HTTP adapter for local development and Render
api/                      Vercel function entry point
scripts/
  assets.mjs              Explicit frontend asset collection
  build.mjs               Frontend + backend Worker packaging
tests/                    Native Node tests
docs/                     Specification, architecture and source notes
```

API contract and deployment boundaries: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Content provenance and pending additions: [docs/CONTENT.md](docs/CONTENT.md).

## Update content

Edit `backend/src/content.mjs`. Keep `copy.vi` and `copy.en` keys aligned. Project titles, descriptions, contributions, outcomes and details each have `vi` and `en` values. Category identifiers (`web`, `data`, `ai`) stay unchanged across languages.

Contact links and SEO fallback content also appear in `frontend/index.html`; keep these consistent when changing identity or contact details. Replace the HQ monogram when a portrait is supplied. No CV download is shown until an up-to-date CV is confirmed.

## Browser verification

The browser check uses an existing Playwright installation without adding a dependency:

```powershell
node scripts/verify-browser.mjs D:/CODING/ganhmuusinh/node_modules/playwright/index.mjs
```

Start the server first. Screenshots are written to ignored `test-results/`.
