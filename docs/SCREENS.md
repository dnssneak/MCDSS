# Phase 1 screens

The final designs for Phase 1, exported from the team's design canvas on 28 Nov 2026. Each board is in `docs/design/screens/`:

- `png/<board>.png`: what the screen must look like. Match it.
- `html/<board>.html`: the same board as static HTML using the real `mc-*` classes, tokens and copy. Open it in a browser and read its markup to get exact structure, text, icons (inline SVG) and classes. It is a reference, not code to paste: rebuild it as React components.
- `source/<board>.dc.html`: the original design-canvas files (with props for role and tab), only needed if the static export is unclear.

Most boards show the desktop layout, but **every screen must also work in mobile browsers**. Follow the `m-*` boards and "Web and mobile" in `docs/design/design-guidelines.md`. A screen does not need its own phone board. The `m-patients` image is wider than a phone because the exported page overflows; do not copy that overflow.

Screen codes (AU-01, PT-08 ...) are used in the plan, in code comments and in verification reports. "States" boards hold several small states of one area; each state is labelled with its code inside the board. Items labelled **8th** inside a board (AD-27, CL-07, XR-14) are not built in Phase 1.

| Board | Codes it shows | Feature |
| --- | --- | --- |
| `Main` | Logo, sizes and rules | All |
| `Logo`, `Sidebar`, `Topbar`, `AuthPanel`, `PatientHead` | Shared parts (GL-02 sidebar, top bar, auth brand panel, patient header and tabs) | F1, F9 |
| `au01-sign-in` | AU-01 | F1 |
| `au02-sign-in-states` | AU-02 to AU-07 | F1 |
| `au08-register` | AU-08 | F2 |
| `au09-register-states` | AU-08 sending, AU-09, AU-10 | F2 |
| `au11-registration-sent` | AU-11 | F2 |
| `au12-forgot-password` | AU-12 | F3 |
| `au13-link-sent` | AU-13 | F3 |
| `au14-set-new-password` | AU-14 | F3 |
| `au15-recovery-states` | AU-12 sending, AU-15, AU-16, AU-17 | F3 |
| `rd01-radiologist-dashboard` | RD-01 | F8 |
| `rd02-dashboard-first-use` | RD-02 | F8 |
| `ad01-head-dashboard` | AD-01 | F8 |
| `ad02-head-dashboard-clear` | AD-02 | F8 |
| `ad03-registrations` | AD-03 | F4 |
| `ad05-registration-detail` | AD-05 | F4 |
| `ad06-admin-modals` | AD-06, AD-07, AD-12, AD-20, AD-21, AD-28 | F4, F5, F10 |
| `ad04-admin-states` | AD-04, AD-08, AD-10, AD-13, AD-15, AD-16, AD-18, AD-22, AD-24, AD-29 (AD-27 is 8th) | F4 to F7, F10 |
| `ad09-radiologists` | AD-09 | F5 |
| `ad11-radiologist-detail` | AD-11 | F5 |
| `ad14-edit-permissions` | AD-14 | F6 |
| `ad17-change-requests` | AD-17 | F10 |
| `ad19-change-request-detail` | AD-19 | F10 |
| `ad23-activity-log` | AD-23 | F7 |
| `pt01-patients` | PT-01 | F9 |
| `pt02-patient-states` | PT-02, PT-03, PT-05, PT-06, PT-07, PT-09, PT-11 to PT-14, PT-16, PT-18, PT-19 | F9, F10 |
| `pt04-add-patient` | PT-04 | F9 |
| `pt08-patient-detail` | PT-08 | F9 |
| `pt10-request-update` | PT-10 | F10 |
| `pt15-patient-history` | PT-15 | F9 |
| `pt17-edit-patient` | PT-17 | F9 |
| `cl01-clinical-records` | CL-01 | F11 |
| `cl02-clinical-states` | CL-02, CL-03 saving, CL-04, CL-05 (CL-07 is 8th) | F11 |
| `cl03-add-clinical-record` | CL-03 | F11 |
| `cl06-clinical-record-detail` | CL-06 | F11 |
| `xr01-chest-xrays` | XR-01 | F13 |
| `xr02-upload-states` | XR-02, XR-03 dragging, XR-04 to XR-11, XR-13, XR-16 (XR-14 is 8th) | F12, F13, F10 |
| `xr03-upload` | XR-03 | F12 |
| `xr12-viewer` | XR-12 | F13 |
| `ac01-my-profile` | AC-01, AC-04 | F14, F3 |
| `ac02-account-states` | AC-02, AC-03, AC-05, CH-01, CH-05, CH-06, CH-07 | F14, F15 |
| `ch02-assistant` | CH-02, CH-03 | F15 |
| `ch04-assistant-chat` | CH-04 | F15 |
| `gl01-splash` | GL-01 | F16 |
| `gl03-global-states` | GL-03, GL-04, GL-07, GL-08, GL-09, GL-10, GL-12, GL-13 | F1, F16 |
| `gl05-access-denied` | GL-05 | F1, F16 |
| `gl06-server-error` | GL-06 | F16 |
| `gl11-not-found` | GL-11 | F16 |
| `gl13-page-loading` | GL-13 | F16 |
| `m-sign-in`, `m-dashboard`, `m-patients` | Phone layouts, and the patterns for every other screen | F1, F8 and F9; patterns: all |

Notes:
- Sample data in the designs (names, numbers, dates) is placeholder content. Build the layout and copy; fill data from the API.
- Leave out "COMSATS University Islamabad, Wah Campus" wherever a design shows it, including GL-01 (`docs/DECISIONS.md`).
- Upload limits (PNG/JPEG, 10 MB, 1024 px) shown in the designs are placeholders until D2 is decided. Session times (30 min, 2 min warning) are final.
- The dark box labelled "Uploaded chest X-ray" in the boards only marks where an uploaded image appears. The app shows real uploads only; never add a sample X-ray image to the frontend.
- The 8th-semester boards (AI analysis, reports, recommendations, scan & report history, X-ray comparison) are not in this kit. They stay in the design canvas: https://claude.ai/artifact/7xjS6E6jgcP7MAU6CapVDi
