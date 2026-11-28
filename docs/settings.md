# Pipeline & Tooling Settings

## Purpose

This file is the canonical source of truth for the Solidcraft build/development pipeline and tooling behavior.

## Tooling Overview

- Runtime baseline: Node.js `>=22.19.0`.
- Local dev server: dependency-free native Node.js server (`scripts/dev-server.mjs`).
- HTML composition: build-time partial renderer (`scripts/utils/partials.js`) expanding `partials/header.html` and `partials/footer.html` into every maintained page.
- CSS pipeline: PostCSS (`postcss-import`, `postcss-preset-env`, `autoprefixer`, `cssnano`) via `postcss-cli`.
- JS pipeline: `esbuild` (bundle + minify, target `es2018`, format `iife`).
- Image pipeline: `sharp` via `scripts/images.js`.
- Sitemap: `scripts/generate-sitemap.mjs`, invoked with `SITE_URL` supplied through `cross-env`.
- Service Worker: `scripts/generate-sw.js`, which derives the production precache list and cache version from the finished `dist/` tree.
- Formatting: Prettier 3.3.3 for `.html`, `.css`, `.js`, `.mjs`, `.json`, and `.md` files, subject to `.prettierignore`.
- Lighthouse: `lighthouse` + `chrome-launcher`, run by `scripts/qa-lighthouse.mjs` via `lighthouse.config.json`.
- Continuous integration: GitHub Actions, one workflow (`.github/workflows/ci.yml`).

## Scripts

- `start`: alias for `dev`.
- `dev`: runs `scripts/dev-server.mjs`, which serves the project locally on `127.0.0.1:15500` by default (see "Development Server Environment" for a per-session port override), opens the server root in the browser, and answers every HTML request through the shared partial renderer so `partials/` edits are visible on refresh. Live reload is delivered over Server-Sent Events: a CSS change refreshes stylesheets in place, any other source change reloads the page.
- `build:css`: builds `dist/css/style.min.css` and verifies no `@import` remains.
- `build:js`: builds `dist/js/theme-init.min.js` and `dist/js/script.min.js` and verifies no `import`/`export` remains in either.
- `build`: recreates `dist/`, renders every maintained HTML page with its `partials/` header and footer expanded, copies the optional runtime files and `assets/` (excluding `assets/img-src/`), and rewrites the HTML copies' references to minified assets; then runs `build:css` and `build:js` with their verification, `build:sitemap`, and finally `build:sw` to produce the complete deployment artifact. Required stages run once in sequence with `&&`, so any failure stops the build with a non-zero exit code.
- `build:sitemap`: scans real HTML pages and generates `dist/sitemap.xml`.
- `build:sw`: rewrites the marked manifest block in `sw.js` from the finished `dist/` tree and writes `dist/sw.js`.
- `build:dist`: backward-compatible alias for `build`, producing the same complete `dist/` without repeating any stage.
- `images:build`: generates production images from `assets/img-src` into `assets/img` and removes obsolete outputs; behavior and options are in "Image Pipeline".
- `images:clean`: removes the generated outputs of the pipeline-owned image directories.
- `check:links`: validates broken internal/external links and missing anchors across all HTML files.
- `check:assets`: validates local asset references in HTML (`img/src`, `script/src`, `link[href]`, `source/srcset`, `img/srcset`).
- `check:html`: runs `check:links` and `check:assets`.
- `qa:a11y`: runs `scripts/qa-a11y.mjs`, an axe-core scan in headless Chromium over the required routes `index.html`, `404.html`, `thank-you.html`, the six `services/` service pages and the three root-level legal pages, plus `offline.html` when it exists. Every route is scanned in the light and dark themes, and the home page is scanned with the first-visit project modal open and again after dismissal. A missing required route fails the run.
- `qa:functional`: runs `scripts/qa-functional.mjs`, a Playwright-driven functional regression pass in headless Chromium over the scenario groups in `scripts/functional/`: navigation (mobile drawer, Oferta submenu, current-service state, back-to-top link, home scroll spy), the service-gallery lightbox, the home service index and service-page quote links, the contact form (validation, anti-spam window, submission paths, `?usluga=` service prefill), the first-visit project notice, and the consent-gated footer map. Pages are served locally and nothing reaches the network. `--only=<substring>` limits the run to scenarios whose name contains the substring.
- `qa:sw`: runs `scripts/qa-sw-lifecycle.mjs`, the Service Worker lifecycle and fetch-strategy suite, over the canonical root `sw.js`, evaluated as committed and with fixture manifests written into its `build:sw-manifest` block. Lifecycle-contract scenarios run in Node against stubbed worker globals; browser scenarios run in headless Chromium against an in-process fixture origin on an ephemeral loopback port. It needs no `dist/`, and nothing reaches the network or is written to disk. `--only=<substring>` limits the run to scenarios whose name contains the substring.
- `qa:lighthouse`: runs `build:dist` and then `scripts/qa-lighthouse.mjs` against `lighthouse.config.json`, serving `dist/` on an ephemeral loopback port and failing when a category falls below its threshold. The config audits `/`, `/services/renovations.html` and `/privacy-policy.html` with thresholds of performance `0.6`, accessibility `0.85`, SEO `0.85` and best practices `0.75`. `qa:lhci` is retained as an alias.
- `check:predeploy`: runs `check:html` and `qa:a11y` as the local pre-deploy gate.
- `format`: applies Prettier writes.
- `format:check`: validates formatting without writes.
- `check:links`, `check:assets` and `qa:a11y` each render pages through `scripts/utils/partials.js` before inspecting them, so they validate the same document `dist/` ships.

## Development Server Environment

- `DEV_SERVER_PORT`: optional decimal integer from `1` through `65535`, using digits only. When unset, the port is `15500`; the host is always `127.0.0.1`. An explicitly empty, malformed, zero, or out-of-range value fails before listening with a clear error and a non-zero exit code. An occupied port also fails non-zero and identifies the selected port; no random or incremented fallback is used.
- `DEV_SERVER_NO_OPEN=1`: disables automatic browser launching, including during automated checks.

Choose a different port for each parallel worktree session. For example, in PowerShell:

```powershell
$env:DEV_SERVER_PORT = "15501"
npm run dev
```

In a POSIX shell:

```sh
DEV_SERVER_PORT=15501 npm run dev
```

## Source vs Generated Assets

- Source assets (editable, canonical, used directly by local development):
  - `css/style.css` and `css/modules/**`
  - `js/script.js` and `js/modules/**`
  - `js/theme-init.js`
  - `js/sw-register.js`
  - `sw.js` (runtime logic only; the block between the `build:sw-manifest` markers is generated)
  - `partials/header.html` and `partials/footer.html`
  - `assets/img-src/**`
- Generated assets (pipeline outputs):
  - `dist/css/style.min.css`
  - `dist/js/script.min.js`
  - `dist/js/theme-init.min.js`
  - `dist/**/*.html` (maintained pages with their `partials/` header and footer already expanded)
  - `dist/sitemap.xml` (from `build:sitemap`)
  - `dist/sw.js` (from `build:sw`)
  - `assets/img/**` (from `images:build`)
- Rule: modify source files only; minified CSS/JS are production-only artifacts, exist solely under `dist/`, and are generated by the production build. The maintained source tree contains no `.min.css` or `.min.js` files, and `.gitignore` blocks `/css/*.min.css` and `/js/*.min.js` so they cannot reappear beside their sources.
- Shared layout markup has one source: `partials/header.html` and `partials/footer.html`. Maintained pages reference them with `<!-- @layout … -->` / `<!-- @include partials/… -->` directives; the expansion happens at build time, never in the browser. Edit the partial, not the rendered copy.
- `dist/` is generated output: it is recreated from source by `npm run build` (`build:dist` remains an alias), is never maintained by hand, and is not tracked in Git. A clean checkout plus installed dependencies is enough to produce a complete `dist/`.

## Image Pipeline

- `scripts/images.js` maps each source group in `assets/img-src/` to the output directory of the same name in `assets/img/`: `hero/`, `services/`, `gallery/`, `og/`, and `screenshots/`. These five output directories are owned by the pipeline; `favicon/`, `logo/`, `partners-logos/`, and `shortcuts/` are hand-maintained and never touched.
- `hero/` uses `HERO_SIZES` (`<name>-<w>-<h>`). `services/` uses `SERVICE_SIZES` and `gallery/` uses `GALLERY_SIZES` (both `<name>-<w>x<h>`). All three groups generate AVIF, WebP, and JPG.
- `og/` and `screenshots/` produce one output per master with the source basename, dimensions, and format. PNG is preferred for these masters. The pipeline accepts `.jpg`, `.jpeg`, and `.png` inputs and ignores other files such as `.gitkeep`.
- Hero sources also produce the `HERO_PORTRAIT_CROP` art-directed variant (`<name>-portrait-<w>-<h>`, 4:5, 480–1440 px wide) for portrait viewports: the largest 4:5 region of the same source at full height, centered horizontally on `focusX` and clamped to the frame. It is derived on every run, so the master remains the only hero source.
- A source keeps its subdirectory below its group. Gallery masters use one directory per service — `bathrooms/` (`bathr-0N`, `services/bathrooms.html`), `electrical/` (`elec-0N`, `services/electrical.html`), `painting/` (`paint-0N`, `services/painting.html`), `plumbing/` (`plum-0N`, `services/plumbing.html`), `renovations/` (`reno-0N`, `services/renovations.html`), and `tiling/` (`tiling-0N`, `services/tiling.html`) — and produce `assets/img/gallery/<category>/<name>-<w>x<h>.<ext>`.
- Every run plans all outputs before writing. A case-insensitive output path collision, such as `x.jpg` and `x.png` in a multi-format group, fails the run before any writes. All writes and deletions stay inside the owned directory.
- `images:build` creates missing outputs and skips existing ones, then deletes every file in the owned directories that the current sources would not produce, together with emptied subdirectories. A group whose source directory is missing is skipped and its outputs are left alone. `images:clean` empties the owned directories.
- Options, passed after `--` through npm (`npm run images:build -- --only=gallery`): `--only=<group>[,<group>]` limits a build, clean, or dry run to the named groups; `--force` (build only) re-encodes the existing outputs of the selected groups; `--dry-run` writes and deletes nothing, lists obsolete outputs, and counts outputs to write; `--verbose` lists per-file actions.
- After adding, removing, or renaming a source, run `images:build`. After replacing a source under the same name, use `npm run images:build -- --only=<group> --force` to update its existing outputs. Review the planned changes with `--dry-run` first. Forced re-encoding of unchanged sources is byte-identical with the locked `sharp` version.
- Generated outputs carry no EXIF or XMP metadata. `assets/img-src/PROVENANCE.md` is the image provenance record and is not published, because `build` excludes `assets/img-src/`.
- The production Service Worker fetches same-origin runtime images outside the precache network-first with `cache: "no-cache"`. This revalidates even a fresh browser HTTP-cache entry, so a replacement at the same URL can reach returning visitors at the existing `CACHE_VERSION`. Successful responses are returned and written to Cache Storage under the original request. Non-OK HTTP responses pass through and preserve any cached image. If the network request rejects, the worker serves the matching cached image or propagates the failure on a cache miss.

## QA / Validation

- CSS validation is embedded in `build:css` through `scripts/verify-css-build.js`.
- JS validation is embedded in `build:js` through `scripts/verify-js-build.js`.
- `build` stages `dist/` first and then generates the minified assets into it through `build:css` and `build:js`; the verification scripts fail the build if a production asset is missing (`dist/css/style.min.css`, `dist/js/script.min.js`, `dist/js/theme-init.min.js`).
- Service Worker generation is self-verifying: `scripts/generate-sw.js` fails the build when a precache rule matches nothing (which is what running it before `build` looks like), when `sw.js` does not carry exactly one `build:sw-manifest:start` / `build:sw-manifest:end` pair, or when a derived entry is duplicated, out of sorted order, not a site-root web path, or does not resolve to a file in `dist/`.
- Partial rendering is itself a gate: `scripts/utils/partials.js` throws on a missing partial, an undeclared `{{variable}}`, a malformed or duplicated `@layout`, an `@include` escaping `partials/`, an include cycle, or any directive or `{{token}}` surviving rendering. Every caller — `build` (including its `build:dist` alias), `check:links`, `check:assets`, `qa:a11y`, `dev` — fails loudly instead of emitting an incomplete page.
- `format:check` is the formatting gate.
- A11y validation: `npm run qa:a11y` fails on `serious`/`critical` axe impacts, while `minor`/`moderate` are reported only.
- Service Worker validation: `npm run qa:sw` checks that the `install` and `activate` promises passed to `event.waitUntil()` cover the precache with `skipWaiting()` and the cache cleanup with `clients.claim()`, that the committed development manifest opens no cache, still calls `skipWaiting()` and `clients.claim()`, and clears every `solidcraft-v` cache, and that an activated worker precaches, deletes only superseded `solidcraft-v` caches, and takes over an open client. The fetch-strategy scenarios cover network-first navigation with the `ignoreSearch` and `/offline.html` fallbacks, cache-first precached assets including images, non-OK response handling, and non-GET requests bypassing the worker.
- The runtime-image regression verifies conditional HTTP revalidation of a fresh entry, replacement of the cached image at the same URL and cache version, and offline reuse after an HTTP error. It checks response and Cache Storage content, origin requests, and transport failure for uncached images.
- `qa:sw` tests the canonical `sw.js` runtime logic with its committed development manifest and fixture manifests; it does not validate the generated `dist/sw.js` or the deployed site. The production manifest is checked separately by `scripts/generate-sw.js` during `build:sw`.
- Run local pre-deploy regressions with `npm run check:predeploy`.
- `check:predeploy`, `qa:functional` and `qa:sw` also run automatically in CI; the contract is in "Continuous Integration" below.

## Continuous Integration

- One workflow: `.github/workflows/ci.yml`, workflow name `CI`, one job `quality-gate`. GitHub reports the status check as `CI / quality-gate`. Both names are part of the contract — branch protection selects a check by name, so renaming either silently detaches a required check.
- Triggers: `push` to `main`, `pull_request` targeting `main`, and `workflow_dispatch`. Development branches are not built on every push: a pull request validates a branch before merge, and `main` is validated independently of it.
- Runner: one `ubuntu-24.04`. No OS matrix, no Node matrix, no browser matrix.
- Node: `24` LTS, pinned in the workflow only, tracking the current Active LTS line. `engines` is `">=22.19.0"`, the floor required by the Lighthouse QA tooling; the repository pins no version elsewhere (no `.nvmrc`, and `netlify.toml` sets no `NODE_VERSION`).
- Actions: `actions/checkout@v7` and `actions/setup-node@v7` only. `setup-node` supplies the npm cache, keyed on `package-lock.json`. No third-party action is used.
- Permissions: `contents: read`. No secret is read, nothing is written back to the repository, no release is created, and nothing is deployed — deployment stays with Netlify.
- Step order: `npm ci` → `npm run build:dist` → `npx playwright install --with-deps chromium` → `npm run check:predeploy` → `npm run qa:functional` → `npm run qa:sw`. The build precedes the browser install because it needs no browser, so a broken build fails the job before the Chromium download is paid for.
- Dependencies are installed deterministically with `npm ci` from `package-lock.json`. `npm install`, `npm update` and any other dependency mutation are not used.
- Browsers: Chromium only, installed explicitly. The `playwright` package ships no install script, so `npm ci` downloads no browser on its own; Chromium is the only browser `qa:a11y`, `qa:functional` and `qa:sw` launch, so Firefox and WebKit are never installed. The one Chromium install serves all three suites.
- The workflow invokes existing npm scripts and never reproduces their internals in YAML. `check:predeploy`, `qa:functional` and `qa:sw` are separate steps so a failed run identifies which gate broke, and `check:predeploy` is not widened to absorb either browser suite.
- Concurrency: group `${{ github.workflow }}-${{ github.ref }}` with `cancel-in-progress: true`. Groups are already repository-scoped, and `refs/heads/main` and each `refs/pull/<n>/merge` are distinct, so a newer run cancels only the same ref's obsolete run and independent branches and pull requests never cancel each other.
- Timeout: `timeout-minutes: 15`. No step uses `continue-on-error`, so the first non-zero exit code fails the run.
- Deliberately absent from CI: `qa:lighthouse` and Lighthouse, `format:check`, Netlify deployment, artifact upload, coverage services, dependency-update automation, and any OS, Node or browser matrix.
- Making `CI / quality-gate` a required status check is a GitHub branch-protection setting rather than a repository file. It is performed by the maintainer and is not part of any npm script.

## Deployment Notes

- Deployment artifact is `dist/`, produced by the canonical `npm run build`; `npm run build:dist` delegates to it for compatibility with Netlify and CI. For manual production deployment, run `npm run build` followed by `netlify deploy --prod --dir=dist`.
- The asset build is part of the complete build: `build` runs `build:css` and `build:js` after staging `dist/`, so `dist/css/style.min.css`, `dist/js/script.min.js` and `dist/js/theme-init.min.js` are generated from the current sources on every deploy. No minified asset is ever committed.
- Sitemap generation is part of the complete build (`npm run build`) via `npm run build:sitemap`.
- `scripts/generate-sitemap.mjs` requires `SITE_URL` and exits non-zero if it is missing. The `build:sitemap` script supplies it through `cross-env` (`SITE_URL=https://ds-construction-pr01-solidcraft.netlify.app`), so no caller has to set it; overriding the variable is only needed for a different origin.
- `build:sitemap` includes real `.html` pages discovered from source and excludes non-indexable pages by default: `404.html`, `offline.html`, `thank-you.html`. Traversal skips `.git`, `.claude`, `.codex`, `node_modules`, `dist`, `build` and `partials`.
- `build` renders all maintained HTML files through `scripts/utils/partials.js` and copies selected optional files when present (`_headers`, `_redirects`, `netlify.toml`, `robots.txt`, `manifest.webmanifest`, `js/sw-register.js`) plus `assets/` with `assets/img-src/` excluded. Traversal skips the same local directories as the sitemap scan (`.git`, `.claude`, `.codex`, `node_modules`, `dist`, `partials`).
- During `dist` build, HTML references are rewritten from source assets to minified assets. Public asset URLs are unchanged (`/css/style.min.css`, `/js/script.min.js`, `/js/theme-init.min.js`), so the precache contract, CSP and deployment model stay stable.
- Build order is deterministic and production-safe: clear `dist/` → render pages with their shared partials and copy static content → rewrite HTML references → generate production CSS/JS into `dist/` → generate `dist/sitemap.xml` → generate `dist/sw.js`. Nothing after the asset build touches `dist/` wholesale, so generated assets are never deleted by a later step. `build:sw` is last because it reads and fingerprints the files it precaches.
- The sitemap has exactly one producer: `scripts/generate-sitemap.mjs`, writing `dist/sitemap.xml` in the `build:sitemap` step. No `sitemap.xml` is tracked at the repository root and `build-dist.js` stages none, so no hand-maintained file can drift from or be silently overwritten by the published one. `robots.txt` keeps advertising the public `/sitemap.xml`, which the generated file serves.
- The production Service Worker has exactly one producer: `scripts/generate-sw.js`, writing `dist/sw.js` in the `build:sw` step. `build-dist.js` stages no `sw.js`, so nothing is copied for that step to overwrite. The root `sw.js` remains canonical for runtime logic; its `CACHE_VERSION` and `ASSETS` live between the `build:sw-manifest` markers and are owned by the build. In the source tree they are `"dev"` and `[]`, so the worker installs against the development server instead of requesting production-only minified assets that do not exist there; the deployed values are derived from `dist/`. The precache set is the app shell — every rendered page plus `/`, `manifest.webmanifest`, `dist/css/*.css`, `dist/js/*.js`, `dist/assets/fonts/*.woff2` and `dist/assets/img/favicon/*` — and everything else in `dist/` stays runtime-cached. `CACHE_VERSION` is a SHA-256 fingerprint over each precached URL paired with the SHA-256 of its bytes, truncated to 16 hex characters: no timestamp, random value or absolute path enters it, equal output yields an equal version, and any change to a precached file changes it. Cache ownership is unchanged: activation deletes only keys prefixed `solidcraft-v`.

## Repository Hygiene

- `.gitignore` keeps generated and local output out of Git: `node_modules/`, `/dist/`, the minified artifacts `/css/*.min.css` and `/js/*.min.js`, report output (`/test-results/`, `/playwright-report/`, `/.lighthouse-reports/`), the local agent worktree directories `.claude/` and `.codex/`, `.netlify/`, environment files, logs, editor directories and OS files. `assets/` and `package-lock.json` are intentionally tracked.
- `.gitattributes` declares one line-ending convention for tracked text files — `* text=auto eol=lf` — so line endings never appear as a diff. The binary extensions present in the project (`.avif`, `.ico`, `.jpg`, `.png`, `.webp`, `.woff2`) are marked `binary` so normalisation can never rewrite them; `.svg` stays under the text rule because it is XML.
- The tracked working tree is already normalised to that convention, so no renormalisation step is pending: `git ls-files --eol` reports `i/lf w/lf` for every tracked text file, no entry is `crlf` or `mixed`, and `git add --renormalize .` produces no change. Renormalisation would only become relevant again if `.gitattributes` itself changed; it is a Git operation performed by the maintainer and is not part of any npm script.
- `.prettierignore` excludes `partials/` (Prettier cannot parse the `{{token}}` / `{{#if}}` template syntax), `dist/`, and any `*.min.css` / `*.min.js`.

## Logging Hygiene (tooling scripts)

- Tooling scripts use `scripts/utils/logger.js`.
- Default output is concise (summary/errors).
- Verbose logs are opt-in via `--verbose` or `VERBOSE=1`.

## Single Source of Truth

Pipeline, tooling, QA and CI documentation lives only in `settings.md`. `README.md` keeps only the essential entry commands and links here; keep pipeline notes out of separate docs to avoid drift.
