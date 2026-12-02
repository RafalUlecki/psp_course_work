# Hoverate brand assets

Static SVG mascot, wordmark lockups, and favicon source for PropHover (product brand name **Hoverate** in artwork only). User-facing app copy still says PropHover until rename is approved.

## Files

| Path | Purpose |
|------|---------|
| `mascot.svg` | Full-color mascot (Ink fill) for Paper backgrounds |
| `mascot-small.svg` | Mascot without headband `%` (very small sizes) |
| `mascot-keyline.svg` | White keyline halo for Ink/dark backgrounds |
| `favicon-16.svg` | Pixel 16×16 favicon source |
| `lockups/*.svg` | Horizontal, stacked, icon-only, wordmark-only, app tile — each on Paper and Ink |

Chrome extension toolbar icons live in `apps/extension/public/icons/` (built into `dist/icons/`).

## Colors

- **Ink** `#0B0B0C` — primary dark
- **Paper** `#FFFFFF` — primary light

## Usage rules

1. **Do not** stretch, squash, or change aspect ratio; scale uniformly only.
2. **Do not** rotate the logo or mascot (headband angle is part of the art).
3. **Do not** recolor, add gradients, glows, shadows, or outlines beyond approved keyline art.
4. On **Ink** backgrounds, use `mascot-keyline.svg` (or lockups labeled `-ink`), not the flat Ink-only mascot without keyline.
5. **Minimum size:** mascot 24 px tall on screen; wordmark cap height ≥ 12 px.
6. **Clear space:** padding around the mark ≥ 0.2 × mascot height (built into lockup SVG viewBoxes).

## Regenerating outlines (optional)

Lockups and the mascot `%` glyph are outlined paths (Space Grotesk Bold, JetBrains Mono ExtraBold). To rebuild from fonts in a dev VM:

```bash
pip install fonttools
# Download OFL fonts, then run a local generator (not committed) if you change proportions.
```

Committed SVG/PNG outputs are the source of truth for the repo.

## Misuse

- No mascot on Ink without keyline.
- No unofficial lockups mixing wrong background/contrast pairs.
- Do not embed web fonts in SVG; all type is outlined.