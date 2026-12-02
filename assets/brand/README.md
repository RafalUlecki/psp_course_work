# Hoverate brand assets

Brand artwork for PropHover uses the product brand name **Hoverate** in logos only; user-facing app copy remains **PropHover** until rename is approved.

## Primary mark

| Path | Purpose |
|------|---------|
| `mascot-3d.png` | **Primary** 3D mascot master (641×847, transparent) |
| `mascot-3d-512.png` | 3D mascot export at 512×512 (app stores, large raster uses) |
| `lockups/*.svg` | Lockups embed the 3D master as base64 PNG + outlined **Hoverate** wordmark |

## Flat / secondary (SVG)

Use for **≤16 px**, favicon, and single-colour vector contexts where the 3D render is too small:

| Path | Purpose |
|------|---------|
| `mascot.svg` | Flat Ink mascot for Paper backgrounds |
| `mascot-small.svg` | Flat mascot without headband `%` |
| `mascot-keyline.svg` | Flat keyline halo for dark/Ink backgrounds |
| `favicon-16.svg` | Pixel 16×16 favicon source |

## Extension icons

`apps/extension/public/icons/` → `dist/icons/` after `npm run build --prefix apps/extension`.

| File | Art |
|------|-----|
| `icon16.png`, `icon16k.png` | Flat pixel art (toolbar 16 px; `icon16k` optional on dark UI, not in manifest) |
| `icon32.png`, `icon48.png`, `icon128.png` | Approved **3D** renders at native sizes |

## Colors

- **Ink** `#0B0B0C`
- **Paper** `#FFFFFF`

## Usage rules

1. **Do not** stretch, squash, or change aspect ratio; scale uniformly only.
2. **Do not** rotate the logo or mascot.
3. **Do not** recolor or add unapproved effects on the 3D render (lockups on Ink add a built-in soft white glow for separation only).
4. On **Ink** backgrounds, prefer 3D lockups labeled `-ink` (subtle white glow) or flat `mascot-keyline.svg` where vector is required.
5. **Minimum size:** 3D mascot ≥24 px tall; wordmark cap height ≥12 px; at 16 px use flat `icon16` / `favicon-16.svg`.
6. **Clear space:** ≥0.2 × mascot height (built into lockup viewBoxes).

## Regenerating lockups (optional, VM-only)

Outlined wordmark uses Space Grotesk Bold (−3% tracking) via `fonttools`. 3D lockups re-embed `mascot-3d.png` as base64; committed outputs are source of truth — no generator script in repo.

## Misuse

- No unofficial lockups or recoloured 3D art.
- No flat Ink mascot on Ink without keyline.
- Do not embed web fonts in SVG; wordmark paths are outlined only.