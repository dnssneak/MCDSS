# Implementation

How to use the system in the React frontend. The token values live in `tokens.json`; the blocks below are the same values ready to paste.

## 1. Fonts

Add to `index.html`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap">
```

## 2. CSS variables (`src/styles/tokens.css`)

```css
:root {
  /* Brand */
  --primary: #069494;          /* marks: focus ring, active edge, progress */
  --primary-strong: #057A7A;   /* primary button fill, links, teal text */
  --primary-stronger: #046C6C; /* hover/pressed */
  --primary-tint: #E6F4F4;     /* selection */
  --on-primary: #FFFFFF;
  --on-primary-muted: #D2ECEC; /* secondary text on primary-stronger (auth panel) */

  /* Neutrals */
  --bg: #FFFFFF;
  --surface: #F7FAFA;
  --surface-sunken: #F0F4F5;
  --text: #1F2A2E;
  --text-muted: #5B6B70;
  --text-disabled: #8FA3A8;
  --border: #D9E3E5;
  --border-strong: #7E8F94;    /* control borders, 3:1 */

  /* Status: base = icon/dot/border, -text = words, -tint = background */
  --success: #16A34A; --success-text: #15803D; --success-tint: #F0FDF4;
  --warning: #D97706; --warning-text: #B45309; --warning-tint: #FFFBEB;
  --error:   #DC2626; --error-text:   #B91C1C; --error-tint:   #FEF2F2;
  --info:    #0284C7; --info-text:    #0369A1; --info-tint:    #F0F9FF;

  /* X-ray viewing surface */
  --viewer-bg: #0B1214;
  --viewer-text: #E6EEF0;
  --viewer-muted: #9FB0B5;
  --viewer-line: rgba(230, 238, 240, 0.12);
  --overlay: rgba(31, 42, 46, 0.48);

  /* Type */
  --font-sans: "IBM Plex Sans", "Segoe UI", system-ui, -apple-system, sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace;

  /* Spacing (4px base) */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 16px;
  --space-5: 20px; --space-6: 24px; --space-8: 32px; --space-10: 40px; --space-12: 48px;

  /* Radius */
  --radius-xs: 4px; --radius-sm: 8px; --radius-md: 12px; --radius-lg: 16px; --radius-full: 9999px;

  /* Elevation (floating things only) */
  --shadow-sm: 0 1px 2px rgba(16, 24, 28, 0.06);
  --shadow-md: 0 4px 12px rgba(16, 24, 28, 0.08);
  --shadow-lg: 0 12px 32px rgba(16, 24, 28, 0.16);

  /* Sizes */
  --control-sm: 32px; --control-md: 36px; --control-lg: 44px;
  --topbar-height: 56px; --sidebar-width: 240px; --chat-width: 380px;
  --content-max: 1280px; --form-max: 720px;
  --icon-sm: 16px; --icon-md: 20px;
}

html { font-family: var(--font-sans); font-size: 14px; line-height: 22px; color: var(--text); background: var(--bg); -webkit-font-smoothing: antialiased; }
:where(a, button, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
```

The component classes (`mc-btn`, `mc-input`, `mc-table`, `mc-badge`, `mc-chat` and the rest) are in this system's `components/bundle.css`. Copy it to `src/styles/components.css` if you build with plain CSS, or use it as the reference when writing Tailwind components.

## 3. Tailwind (`tailwind.config.js`)

Colours point at the CSS variables, so the values stay in one place.

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    // Replace, not extend: only MCDSS colours are available.
    colors: {
      transparent: "transparent",
      current: "currentColor",
      white: "#FFFFFF",
      primary: {
        DEFAULT: "var(--primary)",
        strong: "var(--primary-strong)",
        stronger: "var(--primary-stronger)",
        tint: "var(--primary-tint)",
        on: "var(--on-primary)",
        "on-muted": "var(--on-primary-muted)",
      },
      bg: "var(--bg)",
      surface: { DEFAULT: "var(--surface)", sunken: "var(--surface-sunken)" },
      text: { DEFAULT: "var(--text)", muted: "var(--text-muted)", disabled: "var(--text-disabled)" },
      border: { DEFAULT: "var(--border)", strong: "var(--border-strong)" },
      success: { DEFAULT: "var(--success)", text: "var(--success-text)", tint: "var(--success-tint)" },
      warning: { DEFAULT: "var(--warning)", text: "var(--warning-text)", tint: "var(--warning-tint)" },
      error:   { DEFAULT: "var(--error)",   text: "var(--error-text)",   tint: "var(--error-tint)" },
      info:    { DEFAULT: "var(--info)",    text: "var(--info-text)",    tint: "var(--info-tint)" },
      viewer:  { bg: "var(--viewer-bg)", text: "var(--viewer-text)", muted: "var(--viewer-muted)", line: "var(--viewer-line)" },
      overlay: "var(--overlay)",
    },
    fontFamily: {
      sans: ["IBM Plex Sans", "Segoe UI", "system-ui", "-apple-system", "sans-serif"],
      mono: ["IBM Plex Mono", "ui-monospace", "Menlo", "Consolas", "monospace"],
    },
    fontSize: {
      overline: ["11px", { lineHeight: "16px", letterSpacing: "0.06em", fontWeight: "600" }],
      caption: ["12px", { lineHeight: "16px" }],
      "body-sm": ["13px", { lineHeight: "20px" }],
      label: ["13px", { lineHeight: "18px", fontWeight: "500" }],
      body: ["14px", { lineHeight: "22px" }],
      "subsection-title": ["15px", { lineHeight: "22px", fontWeight: "600" }],
      "section-title": ["18px", { lineHeight: "26px", fontWeight: "600" }],
      "page-title": ["24px", { lineHeight: "32px", fontWeight: "600", letterSpacing: "-0.01em" }],
      metric: ["28px", { lineHeight: "34px", fontWeight: "500" }],
    },
    fontWeight: { normal: "400", medium: "500", semibold: "600" },
    borderRadius: { none: "0", xs: "4px", sm: "8px", md: "12px", lg: "16px", full: "9999px", DEFAULT: "8px" },
    boxShadow: {
      none: "none",
      sm: "0 1px 2px rgba(16, 24, 28, 0.06)",
      md: "0 4px 12px rgba(16, 24, 28, 0.08)",
      lg: "0 12px 32px rgba(16, 24, 28, 0.16)",
    },
    extend: {
      // Spacing: Tailwind's default scale is already 4px based (p-1 = 4px ... p-12 = 48px) and matches space-1..space-12.
      height: { control: "36px", "control-sm": "32px", "control-lg": "44px", topbar: "56px" },
      width: { sidebar: "240px", chat: "380px" },
      maxWidth: { content: "1280px", form: "720px" },
      ringColor: { DEFAULT: "var(--primary)" },
    },
  },
  plugins: [],
};
```

Replacing `colors` and `borderRadius` (instead of extending) means `bg-purple-500`, `rounded-3xl` or `bg-gradient-to-r from-...` simply do not exist, which keeps generic styles out of the codebase.

Example primary button in Tailwind:

```jsx
<button className="inline-flex h-control items-center gap-2 rounded-sm bg-primary-strong px-4 text-label text-primary-on hover:bg-primary-stronger focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:bg-surface-sunken disabled:text-text-disabled">
  Add patient
</button>
```

## 4. Icons

```bash
npm install lucide-react
```

```jsx
import { Upload } from "lucide-react";
<Upload size={16} strokeWidth={1.75} aria-hidden="true" />
```

## 5. Component map

| Component | Base classes | Notes |
|---|---|---|
| Button | `mc-btn` + `--primary` / `--secondary` / `--ghost` / `--danger`, `--sm` / `--lg` / `--icon` / `--block` | `aria-busy` while loading |
| TextField | `mc-field`, `mc-label`, `mc-input`, `mc-help`, `mc-error`, `mc-affix .unit` | `aria-invalid`, `aria-describedby` |
| Choice | `mc-select`, `mc-check` | radios in a `fieldset` |
| Badge | `mc-badge` + `--success` / `--warning` / `--error` / `--info` / `--neutral` / `--brand`, `.dot` | |
| Card, MetricCard | `mc-card`, `mc-card__head`, `mc-card__body`, `mc-metrics`, `mc-metric` | |
| DataTable | `mc-table-wrap`, `mc-toolbar`, `mc-table-scroll` (around the table only), `mc-table`, `mc-pager` | `aria-sort`, `aria-selected` |
| Alert | `mc-alert` + variant | `role="alert"` for errors |
| Modal | `mc-overlay`, `mc-modal`, `__head`, `__body`, `__foot` | focus trap |
| AppShell | `mc-shell`, `mc-sidebar`, `mc-nav`, `mc-topbar`, `mc-main`, `mc-content`, `mc-pagehead`; phone menu: `menu-btn`, `menu-page` | `aria-current="page"`; the menu is a labelled dialog |
| Tabs | `mc-tabs` | `role="tablist"` |
| XrayUpload | `mc-drop[data-state]`, `mc-filerow`, `mc-thumb`, `mc-progress`, `mc-checks` | |
| XrayViewer | `mc-viewer`, `mc-viewer__img`, `mc-viewer__meta`, `mc-dl` | |
| ChatPanel | `mc-chat`, `__head`, `__log`, `mc-msg--user` / `--assistant`, `__foot`, `__compose`, `__note` | `aria-live="polite"` |
| ApprovalQueue | `mc-queue`, `mc-queue__item`, `mc-diff` | |
| ActivityLog | `mc-log` | |
| EmptyState | `mc-empty` | |
| AuthForm, RegisterForm | `mc-auth`, `mc-auth__panel`, `mc-auth__side`, `mc-auth__card`, `mc-input-icon`, `mc-pwrules`, `mc-steps`, `mc-link` | split layout, one column at 900px and below. All screens: see "Web and mobile" in `design-guidelines.md` |
