# HPF® Digital Hub — Foldable GOB LED Poster

One unified portal bundling five independent web apps and two rendered 3:4 commercial film deliverables for the **HPF Foldable GOB LED Poster**:

- **Product Microsite** — bilingual EN/ID story, interactive folding & splicing demos, specs filter, gallery, and quote flow
- **Social Studio** — multi-format post editor (`4:5`, `9:16`, `1:1`, `16:9`), 24 templates, EN/ID copy, QR/badge overlays, and PNG export
- **Living Brand Kit** — brand core & voice, logo system, color palette lab, typography controls, co-branding & QR, and ZIP kit download
- **30s Commercial Film Studio** — 6-act Three.js player (`3:4`, `9:16`, `16:9`) with footage upload and in-app MP4 export
- **60s Commercial Film Studio** — 8-act Three.js player (`3:4`, `9:16`, `16:9`) with footage upload, playback controls, and chapter navigation

Each app keeps its own source and styles isolated, while `hub/build_site.mjs` produces a subpath-safe static bundle under `hub/site/` with an injected Shadow DOM module switcher (`<hpf-hub-switcher>`).

---

## Quick Start

Requires **Node.js** (no `npm install` needed to run the prebuilt hub):

```bash
node hub/serve_site.mjs
```

Open `http://127.0.0.1:4180/`. You can change the port with `--port`:

```bash
node hub/serve_site.mjs --port 4181
```

### Routes

| Route | Destination |
| --- | --- |
| `/` | Hub landing page (`hub/index.html`) |
| `/poster/` or `/site/poster/` | Product Microsite (`04_product_microsite`) |
| `/studio/` or `/site/studio/` | Social Studio (`01_social_studio`) |
| `/brand/` or `/site/brand/` | Living Brand Kit (`02_brand_kit`) |
| `/film/30/` or `/site/film/30/` | 30s Film Studio (`05_commercial_film_30s`) |
| `/film/60/` or `/site/film/60/` | 60s Film Studio (`06_commercial_film_60s`) |
| `/outputs/commercial_film/*.mp4` | Rendered film deliverables (Range-capable `video/mp4`) |

The server supports `GET`/`HEAD`, MIME types, ETag revalidation, byte-range requests (for MP4 scrubbing), per-module SPA fallback, and path-traversal guards.

---

## Modules

| # | Module | Source folder | Route | Stack highlights |
| --- | --- | --- | --- | --- |
| 01 | Product Microsite | `raw_exports/04_product_microsite` | `site/poster/` | React 19, Vite 8, Tailwind v4, TypeScript 5.7 |
| 02 | Social Studio | `raw_exports/01_social_studio` | `site/studio/` | React 19, Vite 8, Tailwind v4, TypeScript 5.7 |
| 03 | Living Brand Kit | `raw_exports/02_brand_kit` | `site/brand/` | React 19, Vite 8, Tailwind v4, TypeScript 5.7, `qrcode.react`, `fflate` |
| 04 | 30s Film Studio | `raw_exports/05_commercial_film_30s` | `site/film/30/` | React 19, Vite 8, Three.js `^0.188.0`, Tailwind v4, TypeScript 5.7 |
| 05 | 60s Film Studio | `raw_exports/06_commercial_film_60s` | `site/film/60/` | React 19, Vite 8, Three.js `0.180.0`, Tailwind v4, TypeScript 5.7 |

> **Not included in source exports:** No standalone 1U/2U–6U LED signage loop project, standalone splicing calculator archive, or 15-second commercial film archive were present in the original Figma Make exports.

---

## Rendered Film Deliverables

Both portrait (`3:4`) videos were captured headless at `2160×2880` (`deviceScaleFactor: 2`), downscaled with Lanczos to `1080×1440`, and encoded with `libx264` (`-crf 15 -pix_fmt yuv420p`, silent video-only streams).

| File | Resolution | Duration | Frames | FPS | Codec | Size (bytes) | SHA-256 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `outputs/commercial_film/HPF_Film_30s_3x4.mp4` | `1080×1440` | `30.0 s` | `900` | `30/1` | H.264 High (`yuv420p`) | `22,713,895` | `0ba2ff7a59c6daa9765d93718dafb4effa7a001274d6e1350248ccf0b4557273` |
| `outputs/commercial_film/HPF_Film_60s_3x4.mp4` | `1080×1440` | `60.0 s` | `1800` | `30/1` | H.264 High (`yuv420p`) | `42,326,395` | `4eff087a5ff74842608984c3ad4c27bfcf9a2e1aa3e18a810a8ad76b648c9626` |

Both film apps expose `window.__setFilmTime(t)` and `window.__pauseFilm()` for deterministic scrubbing/capture and support pressing `H` to toggle clean capture mode.

---

## Rebuilding & Assembling the Hub

`hub/site/` is committed prebuilt (`109` files, `14,138,177` bytes). After editing any app under `raw_exports/`:

1. Install dependencies inside the edited app folder (if not already installed):

   ```bash
   cd raw_exports/01_social_studio
   npm ci
   ```

2. Rebuild and reassemble into `hub/site/`:

   ```bash
   # Rebuild every app and reassemble hub/site/
   node hub/build_site.mjs --rebuild

   # Rebuild only selected slug(s): poster, studio, brand, film/30, film/60
   node hub/build_site.mjs --rebuild --only=studio,brand

   # Reassemble from existing dist/ builds without invoking Vite
   node hub/build_site.mjs
   ```

What `hub/build_site.mjs` does:
- Copies each app's `dist/` into `hub/site/<slug>/` without mutating app source.
- Rewrites root-absolute public asset references in HTML, CSS, and JS to relative paths so modules work under any prefix (including GitHub Pages subpaths).
- Injects `<hpf-hub-switcher>` (Shadow DOM custom element) into each module's `index.html`.
- Fails with a non-zero exit code if any unresolved root-absolute asset reference or missing HTML link remains.
- Writes `hub/site/manifest.json` with per-app file counts, byte totals, and rewrite stats.

---

## GitHub Pages Deployment

A ready-to-use workflow is included at `.github/workflows/pages.yml`. To publish:

1. Open **Settings → Pages** in the GitHub repository.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Push to `main` (or trigger **Deploy HPF Digital Hub to GitHub Pages** manually from the **Actions** tab).

The workflow stages `hub/` (`index.html`, `hub.css`, `hub.js`, `assets/`, `site/`) plus `outputs/` into `_site/` with `.nojekyll`, so both module routes (`site/<slug>/`) and MP4 downloads (`outputs/commercial_film/*.mp4`) resolve cleanly under project subpaths.

---

## Fixes Applied

- **HTML placeholders:** Replaced `<!-- figma:lang -->` with `lang="en"` across all five apps and `<!-- figma:title -->` on both commercial film apps.
- **`01_social_studio/src/index.css`:** Added `grid-auto-rows: max-content` to `.gallery-grid` so template library cards no longer overlap.
- **`02_brand_kit/src/index.css`:** Added `width: 100%` to `.hero` to eliminate 267 px of horizontal overflow on 390 px mobile viewports.
- **`04_product_microsite/src/index.css`:** Added `pointer-events: none` to `.wall::after` so the glow overlay stops intercepting clicks on the splicing buttons.
- **`06_commercial_film_60s/src/titles.ts`:** Normalized connectivity-ring loop phase with `(((t-40)/2+i/3)%1+1)%1` to fix the negative `arc()` radius `IndexSizeError` at `t=39–40s`.
- **`01_social_studio/public/products/gob.webp`:** Replaced the placeholder poster cutout with a transparent Cycles (`OPTIX`, `AgX - Punchy`, `160` samples) render of the audited rigged model (`HPF_Foldable_GOB_LED_Poster_HighPoly_Rigged_v2_Audited.blend`) using the `1:3` crimson silk screen graphic (`552×1440` RGBA WebP, `113,116` bytes — ~28% smaller and ~2.3× more pixels than the original `368×940` / `156,730` bytes).
- **`hub/hub-switcher.js`:** Resolved links from `location.pathname` using `lastIndexOf("/" + slug + "/")` so all six routes work at any nesting depth (including `/film/30/`, `/site/film/60/`, and subpaths containing slug names); auto-hides in capture mode, clean film mode, open dialogs, modals, and fullscreen; compacts the tab into a bottom-right icon pill on `≤640px` mobile screens so it does not cover body text.
- **`hub/build_site.mjs`:** Invokes `ComSpec /d /s /c npm run build` on Windows to avoid Node `EINVAL` when spawning `npm.cmd` without a shell.
- **`hub/index.html`:** Uses relative `outputs/commercial_film/*.mp4` download links so downloads work both locally and on GitHub Pages project subpaths; corrected the Three.js stack label to `0.180 / 0.188`; wired `[data-year]` in the footer copyright.

---

## Verification

- Hub suite (`audit_hub.mjs`): **54/54 passed** (landing page, links, images, fonts, mobile menu, switcher mount/open/links/auto-hide, exports, splicing, quote drawer, film clean mode, 60s `t=39.6s` seek, zero console/page/network errors).
- Interactions suite (`audit_interactions_hub.mjs`): **50/50 passed**.
- Deep responsive/functional suite (`audit_deep_hub.mjs`): **47/47 passed** (`390/768/1024/1440` overflow checks, carousel/editor/undo-redo/zoom/upload/QR/anchors/playback controls).
- Both MP4s verified with `ffprobe`, full `ffmpeg` decode, and frame inspection.

---

## Repository Layout

```text
.
├── .github/workflows/pages.yml   GitHub Pages deployment workflow
├── hub/
│   ├── index.html                Hub landing page
│   ├── hub.css / hub.js          Landing styles & interactions
│   ├── hub-switcher.js           Shadow DOM module switcher (inlined at build)
│   ├── assets/                   Logo, favicon, fonts, module previews
│   ├── build_site.mjs            Static assembler & asset-path rewriter
│   ├── serve_site.mjs            Single-port local HTTP server (default 4180)
│   └── site/                     Prebuilt subpath-safe modules + manifest.json
├── outputs/commercial_film/      Rendered 3:4 H.264 MP4 deliverables
├── raw_exports/
│   ├── manifest.json             Export mapping, output hashes, and fix notes
│   ├── 01_social_studio/
│   ├── 02_brand_kit/
│   ├── 04_product_microsite/
│   ├── 05_commercial_film_30s/
│   └── 06_commercial_film_60s/
├── .gitignore
└── README.md
```

Original `code*.zip` archives, `raw_exports/*/dist/`, `**/node_modules/`, and `_work/` (local Playwright audit/capture scripts, screenshots, and render logs) are intentionally excluded via `.gitignore`.
