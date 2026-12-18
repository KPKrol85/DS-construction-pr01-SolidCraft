
# Pipeline & Tooling Settings

This document is the canonical reference for the SolidCraft development environment, build pipeline, asset generation, quality assurance, continuous integration, and deployment contracts.

## 1. Tooling & Runtime

| Area | Tool / Configuration |
| --- | --- |
| Node.js | `^22.22.3 \|\| ^24.15.0 \|\| >=26.0` |
| Package manager | npm with `package-lock.json` |
| Development server | Native Node.js — `scripts/dev-server.mjs` |
| HTML composition | `scripts/utils/partials.js` |
| CSS | PostCSS, postcss-import, postcss-preset-env, autoprefixer, cssnano |
| JavaScript | esbuild — bundled, minified, ES2018, IIFE |
| Images | Sharp — `scripts/images.js` |
| Sitemap | `scripts/generate-sitemap.mjs` |
| Service Worker | `scripts/generate-sw.js` |
| Formatting | Prettier 3.3.3 |
| Browser testing | Playwright, Chromium, axe-core |
| Lighthouse | Lighthouse and chrome-launcher |
| CI | GitHub Actions |
| Hosting | Netlify |

`package.json` defines npm scripts and dependency ranges. `package-lock.json` records the resolved versions.
Use `npm ci` to install the locked dependency set. Install the browser used by the local Playwright suites with `npx playwright install chromium`.

Sharp's optional Windows x86 binary requires Node.js 20, which is outside the project's supported Node.js range.

## 2. Development Environment

The dependency-free development server serves canonical source files and expands shared HTML partials on every HTML request.

- Default address: `http://127.0.0.1:15500`.
- Live reload: Server-Sent Events (SSE).
- CSS changes refresh stylesheets without reloading the page.
- Other watched source changes trigger a page reload.
- The browser opens automatically unless explicitly disabled.

### Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `DEV_SERVER_PORT` | `15500` | Overrides the local server port. |
| `DEV_SERVER_NO_OPEN` | Unset | Set to `1` to disable automatic browser opening. |

`DEV_SERVER_PORT` accepts decimal integers from `1` to `65535`. Invalid, empty, or occupied ports fail with a non-zero exit code. No automatic port fallback is used.

Use a separate port for each parallel worktree session.

PowerShell:

```powershell
$env:DEV_SERVER_PORT = "15501"
npm run dev
```

POSIX shell:

```sh
DEV_SERVER_PORT=15501 npm run dev
```

## 3. Available Commands

### Development and build

| npm script | Purpose |
| --- | --- |
| `start` | Alias for `dev`. |
| `dev` | Starts the local development server. |
| `build` | Generates the complete production artifact. |
| `build:dist` | Backward-compatible alias for `build`. |
| `build:css` | Generates and validates production CSS. |
| `build:js` | Generates and validates production JavaScript. |
| `build:sitemap` | Generates the production sitemap. |
| `build:sw` | Generates the production Service Worker. |

### Image processing

| npm script | Purpose |
| --- | --- |
| `images:build` | Generates image variants and removes obsolete outputs. |
| `images:clean` | Removes outputs from pipeline-owned image directories. |

### Quality assurance

| npm script | Purpose |
| --- | --- |
| `check:links` | Validates internal links and anchors and checks external HTTP URLs. |
| `check:assets` | Validates local HTML asset references. |
| `check:html` | Runs link and asset validation. |
| `check:predeploy` | Runs `check:html` and `qa:a11y`. |
| `qa:a11y` | Runs axe-core accessibility checks. |
| `qa:functional` | Runs functional Playwright regression tests. |
| `qa:sw` | Runs Service Worker lifecycle and fetch-strategy tests. |
| `qa:lighthouse` | Builds and audits the production artifact. |
| `qa:lhci` | Alias for `qa:lighthouse`. |

### Formatting

| npm script | Purpose |
| --- | --- |
| `format` | Applies Prettier formatting. |
| `format:check` | Checks formatting without modifying files. |

Run scripts using `npm run <script>`.

## 4. Source & Generated Assets

### Source ownership

| Canonical source | Generated output |
| --- | --- |
| Maintained HTML pages and `partials/` | `dist/**/*.html` |
| `css/style.css`, `css/modules/**` | `dist/css/style.min.css` |
| `js/script.js`, `js/modules/**` | `dist/js/script.min.js` |
| `js/theme-init.js` | `dist/js/theme-init.min.js` |
| `js/sw-register.js` | Copied into `dist/js/` |
| Maintained HTML routes | `dist/sitemap.xml` |
| Root `sw.js` and production files | `dist/sw.js` |
| `assets/img-src/**` | Pipeline-owned directories in `assets/img/` |

### Source rules

- Modify canonical source files only.
- Never edit generated `dist/` files or minified bundles manually.
- Shared markup belongs in `partials/` and is expanded through `@layout` and `@include` directives before delivery.
- HTML partial rendering is performed by the development server and build tooling, never by the browser.
- Generated image variants must be maintained through the image pipeline.
- `dist/` is recreated by the production build and is not tracked in Git.
- Minified CSS and JavaScript exist exclusively in `dist/`.

## 5. Production Build Pipeline

The canonical production command is:

```sh
npm run build
```

### Build sequence

1. Recreate `dist/`.
2. Discover maintained HTML pages and expand shared partials.
3. Copy runtime configuration and public assets.
4. Rewrite HTML references to production bundles.
5. Generate and validate minified CSS.
6. Generate and validate minified JavaScript.
7. Generate the sitemap.
8. Generate and validate the production Service Worker.

Each stage runs once through an `&&` command sequence. A failed stage stops the build with a non-zero exit code.

Service Worker generation runs last because its precache manifest and cache fingerprint depend on the completed production artifact.

### HTML discovery and staging

- Source discovery uses `scripts/utils/html-discovery.js`.
- Development, generated output, tooling-report, and partial directories are excluded from source discovery.
- Runtime staging includes `_headers`, `_redirects`, `netlify.toml`, `robots.txt`, `manifest.webmanifest`, `js/sw-register.js`, and `assets/`.
- The build requires `LICENSE.md` and `THIRD-PARTY-NOTICES.md` and publishes them at the artifact root. The terms page links to both files.
- `assets/img-src/` is excluded from production output.
- The build stages neither a pre-existing sitemap nor a pre-existing production Service Worker.

### Production bundles

| Asset | Public URL |
| --- | --- |
| Main stylesheet | `/css/style.min.css` |
| Application script | `/js/script.min.js` |
| Theme initialization | `/js/theme-init.min.js` |

CSS and JavaScript validation is integrated into their respective build commands. Missing bundles, unresolved CSS imports, or remaining JavaScript module syntax fail the build.

### Sitemap

- Generator: `scripts/generate-sitemap.mjs`.
- Output: `dist/sitemap.xml`.
- `SITE_URL` is supplied by the npm script through `cross-env`.
- Production origin: `https://ds-construction-pr01-solidcraft.netlify.app`.
- All maintained HTML pages are included except `404.html`, `offline.html`, and `thank-you.html`.
- `index.html` is represented by the root URL.
- `robots.txt` references the public `/sitemap.xml`.

The sitemap is generated from source discovery and must not be maintained manually.

## 6. Image Pipeline

The image pipeline uses `scripts/images.js` to generate production variants from canonical image masters.

- Source directory: `assets/img-src/`.
- Output directory: `assets/img/`.
- Supported inputs: `.jpg`, `.jpeg`, `.png`.
- Other files are ignored.

### Pipeline-owned groups

| Group | Output formats | Naming convention |
| --- | --- | --- |
| `hero/` | AVIF, WebP, JPG | `<name>-<w>-<h>` |
| `services/` | AVIF, WebP, JPG | `<name>-<w>x<h>` |
| `gallery/` | AVIF, WebP, JPG | `<name>-<w>x<h>` |
| `og/` | Source format | Original basename |
| `screenshots/` | Source format | Original basename |

Responsive dimensions are defined by `HERO_SIZES`, `SERVICE_SIZES`, and `GALLERY_SIZES` in the pipeline.

Open Graph artwork and PWA screenshots produce one output per master, preserving its basename, dimensions, and format. PNG is preferred for these groups.

The directories `favicon/`, `logo/`, `partners-logos/`, and `shortcuts/` are maintained manually and are never modified by the pipeline.

### Hero variants

Hero masters also produce art-directed portrait variants using `HERO_PORTRAIT_CROP`:

- Aspect ratio: 4:5.
- Width range: 480–1440 px.
- Naming: `<name>-portrait-<w>-<h>`.
- Crop positioning uses `focusX`, constrained to the source frame.

Portrait variants are derived from the same master. No separate portrait source is required.

### Gallery organization

Source subdirectories are preserved in generated output.

| Gallery directory | Filename prefix | Service page |
| --- | --- | --- |
| `bathrooms/` | `bathr-0N` | `services/bathrooms.html` |
| `electrical/` | `elec-0N` | `services/electrical.html` |
| `painting/` | `paint-0N` | `services/painting.html` |
| `plumbing/` | `plum-0N` | `services/plumbing.html` |
| `renovations/` | `reno-0N` | `services/renovations.html` |
| `tiling/` | `tiling-0N` | `services/tiling.html` |

Gallery output follows:

`assets/img/gallery/<category>/<name>-<w>x<h>.<ext>`

### Pipeline options

| Option | Behavior |
| --- | --- |
| `--only=<group>[,<group>]` | Restricts processing to selected groups. |
| `--force` | Re-encodes existing outputs; build only. |
| `--dry-run` | Reports planned writes and deletions without modifying files. |
| `--verbose` | Reports individual file operations. |

Preview planned changes:

```sh
npm run images:build -- --only=gallery --dry-run
```

Generate missing outputs and remove obsolete variants:

```sh
npm run images:build
```

Regenerate outputs after replacing a master under the same filename:

```sh
npm run images:build -- --only=gallery --force
```

### Generation safeguards

- All outputs are planned before writing.
- Case-insensitive output collisions fail before any writes.
- Existing outputs are skipped unless `--force` is provided.
- Obsolete outputs and empty subdirectories are removed only within pipeline-owned directories.
- Groups with missing source directories are skipped without deleting their existing outputs.
- `images:clean` empties only pipeline-owned directories.
- Unchanged masters produce byte-identical forced outputs with the locked Sharp version.
- Generated outputs contain no EXIF or XMP metadata.

Image provenance is documented in [PROVENANCE.md](../assets/img-src/PROVENANCE.md), which remains excluded from production output.

## 7. Service Worker & PWA

### Development and production contract

| Property | Development | Production |
| --- | --- | --- |
| Worker source | Root `sw.js` | Generated `dist/sw.js` |
| `CACHE_VERSION` | `dev` | Content-derived fingerprint |
| `ASSETS` | Empty array | Generated precache URLs |
| Precache | Disabled | Application shell |
| Manifest ownership | Source placeholder | Production generator |

The root `sw.js` is the canonical runtime implementation. The block between the `build:sw-manifest` markers is owned by the production generator.

The generator writes `dist/sw.js` without modifying the canonical worker.

### Production precache

The application shell includes:

- All rendered HTML pages and the root URL.
- `manifest.webmanifest`.
- Production CSS and JavaScript.
- Local WOFF2 fonts.
- ICO, PNG, and SVG files in `assets/img/favicon/`.

Shortcut icons and screenshots remain outside the precache. Runtime caching applies to the eligible requests listed below.

The cache version is derived from a SHA-256 fingerprint of the precached URLs and their file contents, truncated to 16 hexadecimal characters.

Identical precache inputs produce identical cache versions. Timestamps, random values, and absolute filesystem paths are excluded from fingerprint generation.

### Runtime caching

| Request type | Strategy |
| --- | --- |
| Navigation and other HTML requests | Network-first with a cached page or `/offline.html` on network failure. |
| Eligible static assets | Cache-first with successful network responses cached on a miss. |
| Runtime images outside precache | Network-first with HTTP revalidation. |
| Other same-origin GET requests | Network only. |
| Cross-origin or non-GET requests | Bypass the worker. |

Caching strategies apply to same-origin GET requests. Eligible static assets include precached images, styles, scripts, fonts, and manifests.

Runtime images use `cache: "no-cache"` to revalidate existing HTTP-cache entries.

- Successful responses update Cache Storage under the original request.
- Non-OK HTTP responses pass through without replacing the cached image.
- Transport failures use the matching cached image when available.
- Transport failures without a cached image propagate the failure.

Activation removes only superseded caches belonging to the `solidcraft-v` namespace.

In development, the empty precache manifest opens no cache and activation clears existing SolidCraft production caches.

### PWA delivery

The manifest and Service Worker use site-root URLs. Production hosting must therefore serve the application from the domain root.

Manifest icons, shortcuts, and screenshots must reference existing public assets.

The production Service Worker and sitemap are generated exclusively through the build pipeline.

## 8. Quality Assurance

### Build validation

| Component | Verification |
| --- | --- |
| CSS | `scripts/verify-css-build.js` |
| JavaScript | `scripts/verify-js-build.js` |
| HTML composition | `scripts/utils/partials.js` |
| Service Worker manifest | `scripts/generate-sw.js` |

Partial rendering fails on missing partials, undeclared variables, malformed or duplicated layout directives, invalid include paths, include cycles, and unresolved template tokens.

Service Worker generation fails on missing required precache groups, invalid manifest markers, duplicate or unsorted entries, invalid web paths, and references to missing production files.

### HTML validation

`check:links`, `check:assets`, and `qa:a11y` use the shared partial renderer.

`check:links` checks internal link targets and fragment IDs. Some external URLs can be skipped with warnings when the endpoint rejects or prevents verification.

Asset validation covers local references in `img`, `script`, `link`, and responsive image sources.

### Accessibility

`npm run qa:a11y` uses axe-core in headless Chromium.

Coverage includes:

- The home page, six service pages, three legal pages, `404.html`, and `thank-you.html`. The suite also scans `offline.html` when present.
- Light and dark themes.
- First-visit project notice in open and dismissed states.

Missing required routes, unsettled scan states, and serious or critical axe violations fail the suite. The gate filters out minor and moderate violations from its output.

### Functional QA

`npm run qa:functional` runs the scenarios maintained in `scripts/functional/`.

Coverage includes:

- Mobile navigation, service submenu, current-page state, back-to-top, and scroll spy.
- Service galleries and lightbox interactions.
- Service navigation and contact links.
- Contact validation, anti-spam timing, submission, and `?usluga=` prefill.
- First-visit project notice.
- Consent-gated map behavior.

Tests serve rendered sources locally, intercept contact POST requests, and abort Google Maps requests locally. Hosted form processing and the live map require separate verification.

### Service Worker QA

`npm run qa:sw` validates the canonical worker and fixture manifests through Node.js and headless Chromium scenarios.

Coverage includes:

- Installation, activation, `skipWaiting()`, and `clients.claim()`.
- Development and production cache ownership.
- Precache population from fixture manifests and superseded-cache cleanup.
- Navigation fallback, including `ignoreSearch` and `/offline.html`.
- Cache-first asset handling and non-OK responses.
- Runtime image revalidation, replacement, and offline reuse.
- Non-GET request bypass.

The suite requires no production build and writes no files.

It does not validate the generated production worker, deployed hosting, or physical-device PWA installation. Production manifest validation is performed separately during `build:sw`.

Both functional and Service Worker suites support focused execution:

```sh
npm run qa:functional -- --only=<substring>
npm run qa:sw -- --only=<substring>
```

### Lighthouse

`npm run qa:lighthouse` builds and serves the production artifact on a local ephemeral port.

Configuration: `lighthouse.config.json`.

The default configuration runs one headless audit per route and writes reports to `.lighthouse-reports/`. The runner prefers the installed Playwright Chromium and otherwise uses chrome-launcher detection.

Audited routes:

- `/`
- `/services/renovations.html`
- `/privacy-policy.html`

| Category | Minimum score |
| --- | ---: |
| Performance | 0.60 |
| Accessibility | 0.85 |
| SEO | 0.85 |
| Best practices | 0.75 |

Results below configured thresholds fail the audit.

## 9. Continuous Integration

Workflow: `.github/workflows/ci.yml`.

| Setting | Value |
| --- | --- |
| Workflow | `CI` |
| Job | `quality-gate` |
| Status check | `CI / quality-gate` |
| Runner | `ubuntu-24.04` |
| Node.js | `^24.15.0` (24 LTS) |
| Timeout | 15 minutes |
| Permissions | `contents: read` |
| Dependency installation | `npm ci` |
| Browser | Chromium |
| Dependency cache | npm, keyed by `package-lock.json` |

### Triggers

- Pushes to `main`.
- Pull requests targeting `main`.
- Manual execution through `workflow_dispatch`.

### Execution sequence

1. Check out the repository with `actions/checkout@v7`.
2. Configure Node.js with `actions/setup-node@v7`.
3. Run `npm ci`.
4. Run `npm run build:dist`.
5. Install Chromium with `npx playwright install --with-deps chromium`.
6. Run `npm run check:predeploy`.
7. Run `npm run qa:functional`.
8. Run `npm run qa:sw`.

The build runs before browser installation to avoid unnecessary downloads when compilation fails.

All three QA suites reuse the same Chromium installation. Firefox and WebKit are not installed.

### CI contract

- The workflow uses existing npm scripts rather than duplicating their implementation.
- Each quality gate remains a separate step.
- Dependency installation must not modify the lockfile.
- The first failed step fails the workflow.
- Concurrency is scoped to the workflow and Git ref, with `cancel-in-progress: true`.
- Workflow and job names must remain consistent with the required branch-protection check.
- Branch protection is configured separately by the repository maintainer.

CI does not run Lighthouse, repository-wide formatting checks, coverage reporting, dependency updates, artifact uploads, or deployment.

No operating system, Node.js, or browser matrix is configured.

## 10. Deployment

Hosting provider: Netlify.

Production artifact: `dist/`.

Deployment configuration is maintained in:

- `netlify.toml` sets `npm run build:dist` as the build command and `dist` as the publish directory.
- `_headers` defines response headers for static hosting.
- `_redirects` defines legacy redirects, forced 301 rules for aliases that can be shadowed by existing files, and the fallback to `/404.html`.

Recommended local release checks:

```sh
npm run build
npm run check:predeploy
npm run qa:functional
npm run qa:sw
```

Manual production deployment uses Netlify CLI configured for the target site. Run it after building `dist/`.

```sh
netlify deploy --prod --dir=dist
```

Only the generated production artifact is published.

GitHub Actions verifies the repository but does not deploy the application.

Hosted redirects, response headers, form processing, external integrations, and physical-device PWA behavior require separate hosted verification.

## 11. Repository & Logging Standards

### Git conventions

- `.gitignore` excludes dependencies, generated builds, minified source-tree artifacts, local reports, agent worktrees, Netlify local files, environment files, logs, and editor or operating system files.
- `assets/` and `package-lock.json` remain tracked.
- `.gitattributes` enforces LF line endings for tracked text files.
- AVIF, ICO, JPG, PNG, WebP, and WOFF2 files are treated as binary.
- SVG remains a text format.
- Git renormalization is a maintainer operation, not part of the build pipeline.

### Formatting

Prettier covers HTML, CSS, JavaScript, MJS, JSON, and Markdown according to `.prettierignore`.

Shared partials are excluded because they contain custom template directives. Generated production files and minified bundles are also excluded.

### Logging

Tooling scripts use `scripts/utils/logger.js`.

- Default output: concise summaries and errors.
- Verbose output: `--verbose` or `VERBOSE=1`.

### Documentation ownership

This document is the single source of truth for pipeline, tooling, QA, CI, and deployment documentation.

`README.md` provides essential project information, entry commands, and references to this document.

Significant project changes are recorded in [CHANGELOG.md](CHANGELOG.md). Historical plans, audits, and improvement records belong in [`docs/archive/`](archive/).

Keep documentation concise, factual, and synchronized with the canonical implementation.
