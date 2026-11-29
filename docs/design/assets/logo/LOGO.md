# MCDSS logo

The mark is a chest outline: the trachea and a short crossbar form a medical cross above the two lungs. It is drawn with one 2.4 px rounded stroke (on a 40 × 40 grid) and sits on a tile with 10 px rounded corners. The wordmark is IBM Plex Sans 600 with 4% letter spacing; the tagline "Clinical Decision Support" is IBM Plex Sans 400 at 11 px.

## Files

| File | Use |
| --- | --- |
| `mcdss-mark.svg` | Mark on a `#057A7A` (primary-strong) tile, white lines. Default. |
| `mcdss-mark-reverse.svg` | White tile, `#046C6C` lines. On primary-stronger backgrounds (auth brand panel) and the dark X-ray viewer. |
| `mcdss-mark-mono.svg` | One colour `#1F2A2E` outline. Print, fax, stamps. |
| `mcdss-lockup.svg` | Mark + wordmark + tagline, for light backgrounds (sidebar). Text is live SVG text: load IBM Plex Sans on the page. |
| `mcdss-lockup-reverse.svg` | Same on primary-stronger (auth brand panel). Wordmark white, tagline `#D2ECEC`. |
| `favicon.svg` | Browser tab icon (same as the mark). |
| `png/mcdss-mark-<size>.png` | Mark at 16, 32, 48, 64, 128, 180 (Apple touch icon), 192 and 512 px. |
| `png/mcdss-mark-reverse-512.png`, `png/mcdss-mark-mono-512.png` | Other mark versions as PNG. |
| `png/mcdss-lockup@4x.png`, `png/mcdss-lockup-reverse@4x.png` | Lockups as PNG (768 × 136, transparent) for documents and slides. |

## Where it is used in the app

- Sidebar (GL-02): lockup at 32 px mark height.
- Sign in, register and recovery pages: reversed lockup at 32 px on the brand panel (on the left, or above the form at 900px and below).
- Browser tab: `favicon.svg`, with `png/mcdss-mark-32.png` as fallback and `png/mcdss-mark-180.png` as the Apple touch icon.
- Splash (GL-01) and page loader (GL-13): the mark, animated as in the design boards.

In React, copy the SVGs into `frontend/src/assets/logo/` (and `favicon.svg` into `frontend/public/`). Build a small `Logo` component with `tone` (default or reverse), `size` and `wordmark` props, matching the `Logo` board in `docs/design/screens/html/Logo.html`.

## Rules

- Clear space around the lockup: half the tile height on every side.
- Smallest size: 16 px for the mark alone, 24 px when shown with the wordmark.
- Use the reversed tile on primary-stronger and on the dark X-ray viewer. Never put the full-colour tile on primary or primary-strong backgrounds.
- Do not recolour the tile outside the palette, add gradients, shadows or outlines, stretch, rotate, redraw with another stroke weight, or set the wordmark in another font.

The full brand sheet is `docs/design/screens/png/Main.png`.
