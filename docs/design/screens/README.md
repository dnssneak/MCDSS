# Phase 1 screen designs

- `png/`: one image per design board. This is how each screen must look.
- `html/`: the same boards as static HTML. Open any file in a browser (it loads `../css/` and Google Fonts). Use it to read exact markup, copy, classes and inline SVG icons.
- `css/`: the design system CSS the HTML uses (same files as `docs/design/`).
- `source/`: original design-canvas files (`*.dc.html`, `canvas.json`). They need the canvas runtime to display; use them only to see props such as role or active tab.

Most boards show the desktop layout. `m-sign-in`, `m-dashboard` and `m-patients` show the phone layouts. Every screen must work on both, even without its own phone board: see "Web and mobile" in `docs/design/design-guidelines.md`.

The index of boards and screen codes is `docs/SCREENS.md`.
