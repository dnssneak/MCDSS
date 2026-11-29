MCDSS is a clinical tool for radiologists. The interface should feel like a well-kept hospital system: calm, exact, quick to scan, and obviously built for the people using it. Every rule below serves one goal: a radiologist should always know which patient they are looking at, what state the record is in, and what will happen when they press a button.

## Principles

1. **Clarity over decoration.** Colour, weight and space carry meaning. If an element only looks nice, remove it.
2. **The patient is always named.** Any screen that changes a record shows the patient's name and short ID in its header or dialog.
3. **State is visible.** Account status, X-ray validation and pending approvals are always shown as a Badge with words, never by colour alone.
4. **Consequences are explicit.** Actions that remove access or data are confirmed in a Modal that says exactly who or what is affected.
5. **Dense, not cramped.** Base text is 14px, controls are 36px, tables show 25 rows. Space comes from the 4px scale, never from guesswork.

## Voice and copy

- Plain, professional English. Sentence case everywhere: "Add patient", "Chest X-rays", "Pending registrations".
- Buttons are verb + object. Headings are nouns. Errors say what is wrong and how to fix it, with the real value: "The file is 14.2 MB. Chest X-rays must be 10 MB or smaller."
- Address the user as "you". The system does not say "I" except in the Assistant.
- Use clinical terms correctly: "chest X-ray" (not "scan" or "image"), "clinical record", "vital signs", "PA view", "SpO₂". Units always: °C, bpm, mmHg, %, /min, mg/dL.
- Dates as `27 Nov 2026`, times in 24-hour `14:05`. No relative times ("2h ago") in logs or records.
- No emoji, no exclamation marks, no marketing words ("seamless", "powerful", "AI-powered", "magic").

## Colour

Clinical Calm. One teal, cool neutrals, and four status colours that only ever mean status.

- Page `bg` (white); app shell, sidebar and table headers on `surface`; hovered rows and disabled fields on `surface-sunken`.
- Text in `text`; secondary text in `text-muted`. `text-disabled` only for disabled controls and placeholders.
- `primary` (#069494) is the brand teal for non-text marks: focus ring, active nav edge, progress bars, tab underline, selected row edge.
- `primary-strong` (#057A7A) fills primary buttons and colours links and teal text. White on #069494 is only 3.7:1, below the 4.5:1 that 13–14px labels need, so buttons use the darker teal from the same palette. `primary-stronger` is its hover.
- `primary-tint` marks selection: current nav item, selected row, the user's chat bubble.
- Status: `success`, `warning`, `error`, `info` for icons, dots and borders; `*-text` for words; `*-tint` for backgrounds. `error` also fills the danger button.
- `viewer-bg` sits behind chest X-rays only. Nothing else in the light UI is dark.
- About 90% of any screen is white, surface and text. Teal appears in the primary action, the current location and focus. If a screen looks teal, there is too much.

## Typography

- **IBM Plex Sans** for all interface text, **IBM Plex Mono** for identifiers and data (patient and X-ray IDs, licence numbers, file names, pixel dimensions, log times). Both load from Google Fonts at weights 400, 500, 600.
- Scale (px, size/line): `page-title` 24/32 600, `section-title` 18/26 600, `subsection-title` 15/22 600, `body` 14/22, `body-sm` 13/20, `label` 13/18 500, `caption` 12/16, `overline` 11/16 600 uppercase with 0.06em tracking, `metric` 28/34 500, `mono` 13/20.
- Weights 400, 500 and 600 only. No light or black weights, no italics for emphasis (use 500), no all-caps except the overline style.
- Running text max 70 characters wide. Numbers in tables and tiles use tabular figures.

## Spacing and layout

- 4px base: `space-1` 4, `space-2` 8, `space-3` 12, `space-4` 16, `space-5` 20, `space-6` 24, `space-8` 32, `space-10` 40, `space-12` 48.
- Shell: sidebar 240px on `surface`, top bar 56px, content padded `space-6` up to `content-max` 1280px. At 720px and below: sidebar becomes a menu, padding drops to `space-4`.
- Content uses a 12-column grid with 24px gutters. Common splits: list pages full width; detail pages 8 + 4 (record + side details); forms single column at `form-max` 720px.
- Stack sections with `space-6`; fields with `space-4`; related controls with `space-2`.

## Web and mobile

Every screen must work in both desktop and mobile browsers. Most boards show the desktop layout. `m-sign-in`, `m-dashboard` and `m-patients` show the phone layouts; screens without a phone board follow the same patterns. Making a screen fit a phone must not change its desktop layout.

- **Widths:** 720px and below: sidebar becomes a menu, padding is `space-4`, `.cols3` is one column. 900px and below: the auth pages become one column. 1000px and below: `.split` and `.cols2` become one column, `.cols3` becomes two. Do not add other breakpoints without asking.
- **Page:** it never scrolls sideways, from 320px wide up. Nothing is cut off or overlaps, and every action can be reached, including with the phone held sideways.
- **Menu:** the top bar has a 36px menu button, the page title and the avatar. The button opens the sidebar, with the same links, from the left. It closes after choosing a link, with Escape, by tapping outside it or with its close button. Long titles end with "…".
- **Tables:** put the table in `.mc-table-scroll`, so only the table scrolls sideways inside its card. The toolbar, empty state and pager stay outside it. Do not turn rows into cards.
- **Toolbars:** search takes the full width, and the filters wrap below it.
- **Dialogs and panels:** they fit the window, and their content scrolls when it is too tall. The buttons can always be reached. Panels fill the width of a phone.
- **Forms:** one column. On touch screens, field text is 16px, so iPhones do not zoom in. This is the one planned difference from the phone boards.
- **Touch:** control sizes follow the boards. Every tap area is at least 24px high; enlarge smaller ones without moving anything. Nothing may depend on hover.
- **Long text:** names, emails, reasons and other typed text wrap. Full-height pages use `100dvh` at 900px and below, because of the browser's address bar.

## Shape, borders, elevation

- Corners are soft and consistent: `radius-sm` 8px for buttons, inputs, selects, badges and nav items; `radius-md` 12px for cards, tables, alerts, the dropzone and the X-ray viewer; `radius-lg` 16px for modals and the chat panel; `radius-xs` 4px for checkboxes. `radius-full` for dots, avatars, radios and counts. Nested corners get smaller inside larger ones (an 8px button inside a 12px card), never the same or larger.
- Structure comes from 1px `border` lines, not shadows. Cards and panels are flat.
- Shadows only for things that float: `shadow-sm` menus, `shadow-md` popovers and the chat panel, `shadow-lg` modals.

## Iconography

- Lucide (`lucide-react`), outline, stroke width 1.75, at `icon-sm` 16px in buttons, badges and rows, `icon-md` 20px in the sidebar, alerts and empty states. Icons take the colour of their text.
- An icon goes with a label. Icon-only buttons (close, delete in a row) need `aria-label` and a tooltip.
- Core set: users (patients), image (chest X-rays), upload, user-check (registrations), shield (radiologists and permissions), clock (activity), pencil, trash, message-square (assistant), search, x, check, alert-triangle, info.
- No emoji, no sparkles icon for the Assistant, no filled duotone icons.
- There is no logo yet. Write "MCDSS" in Plex Sans 600 beside the small "Mc" square mark in `primary-strong`; replace both when the team has a mark.

## Motion

- 120ms ease for colour changes on hover and focus; 160ms for menus and modals (fade plus 4px move). Nothing else animates.
- No bouncing, pulsing glows, shimmer skeletons on every load, or page transitions. With `prefers-reduced-motion`, keep only colour changes.

## States

| State | Treatment |
|---|---|
| Hover | One step darker fill, or `surface-sunken` behind rows and nav items |
| Focus | 2px solid `primary` outline, 2px offset, on every interactive element, keyboard only (`:focus-visible`) |
| Selected | `primary-tint` fill, `primary-strong` text, 2–3px `primary` edge |
| Disabled | `surface-sunken` fill, `text-disabled`, `border`; explain why nearby |
| Loading | Spinner inside the triggering button; tables keep old rows and show a thin progress bar above them |
| Error | `error` border, `error-text` message below, `aria-invalid` |
| Empty | EmptyState with the action that fills it |

## Screens covered

| Screen | Components |
|---|---|
| Sign in, register, recover password (UC-01, UC-02) | AuthForm, RegisterForm, TextField, Alert |
| Head Radiologist dashboard | AppShell, MetricCard, ApprovalQueue, ActivityLog |
| Registrations, radiologists, permissions (UC-04) | DataTable, Badge, Choice (permission checkboxes), Modal |
| Change requests (patient edit and delete approval) | ApprovalQueue, Modal |
| Activity log | ActivityLog, DataTable filters |
| Patients list and detail (UC-05) | DataTable, Tabs, EmptyState, Modal |
| Clinical record entry (UC-06 data entry) | ClinicalForm, TextField, Choice |
| Chest X-ray upload and view (UC-07) | XrayUpload, XrayViewer, Badge |
| Assistant | ChatPanel |

## What to avoid

These are the things that make an interface look generated or generic. Do not use them anywhere in MCDSS.

- Gradients of any kind, including on buttons, headers or text.
- Glows, glassmorphism, blurred backdrops, neon accents, purple or violet.
- Sparkle, star or magic-wand icons, robot avatars, emoji.
- Soft shadows under every card (cards use a 1px border); fully pill-shaped buttons; radii above 16px; coloured left-border "accent" cards.
- Hero banners, illustrations and stock imagery inside the app.
- Centred everything. Content is left-aligned; only the auth form and empty states are centred.
- Big decorative stat tiles on every page, fake trend arrows, filler numbers.
- Inter or Roboto as the brand font, and mixing more than the two Plex families.
- Teal used as a background for whole sections.

## Do

- Use real labels, real units, real identifiers.
- Keep one primary button per view.
- Show status as Badge words plus a dot.
- Put chest X-rays on `viewer-bg`.
- Build and check every screen on both desktop and mobile.
- Confirm reject, suspend and delete in a Modal that names the person or patient.
