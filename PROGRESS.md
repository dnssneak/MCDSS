# MCDSS progress log

Claude Code updates this file at the end of every prompt that changes code or docs. Anyone starting a new session pulls the repository and reads it first.

The team works one person at a time. This file is committed together with the code it describes, so after `git pull` the next person (and their Claude Code) continues exactly where the last one stopped.

- Newest entry goes **at the top** of the log.
- Keep each entry short and factual. Link files and summarise what was verified; do not paste code.
- The status table below is kept current (update it in the same edit).

## Current status

| # | Phase 1 feature (see docs/PHASE-1-PLAN.md) | Status | Last touched |
| --- | --- | --- | --- |
| F0 | Project setup and tooling | Not started | |
| F1 | Sign in, sign out, sessions, role routing | Not started | |
| F2 | Registration and account states | Not started | |
| F3 | Password recovery and change password | Not started | |
| F4 | Head Radiologist: registrations | Not started | |
| F5 | Head Radiologist: radiologists, suspend, reactivate | Not started | |
| F6 | Head Radiologist: permissions | Not started | |
| F7 | Activity log | Not started | |
| F8 | Dashboards (Radiologist and Head) | Not started | |
| F9 | Patients: add, list, search, view | Not started | |
| F10 | Patient change requests and Head approval | Not started | |
| F11 | Clinical records | Not started | |
| F12 | Chest X-ray upload and validation | Not started | |
| F13 | Chest X-ray list and viewer | Not started | |
| F14 | My profile | Not started | |
| F15 | Assistant (chatbot) | Not started | |
| F16 | Global states and error pages | Not started | |
| F17 | Hardening, seed data, deployment dry run | Not started | |

Status values: Not started, In progress, Blocked (say on what), Done (all acceptance criteria met and verified by Claude Code).

## Open questions waiting for the team

List anything Claude Code asked that has not been answered yet. Remove it once the answer is in `docs/DECISIONS.md`.

- Figure 5.3 needs `updateClinicalData()` back in `ClinicalRecord`. Needed by F11; this does not block F0.
- D20: SRDS V2 has removed the `recordActivity()` call from figure 5.4.3. Confirm option A ("administrative actions" in SFR-022) at F4.
- F0 needs the user's clear go-ahead and the Supabase connection string. Other open decisions in `docs/DECISIONS.md` are asked when their feature is built.

## Log

<!--
Copy this block for each new entry, newest first.

### YYYY-MM-DD HH:MM (time zone) · <team member> · <feature IDs>

**Asked:** what the user asked for, in one line.
**Done:**
- what was built or changed, with the main files
**Verified by Claude Code:** the screens and flows (compared with which PNGs) and endpoints checked, including access-denied cases. Say what passed, what failed and what was not checked. Keep screenshots out of the repository.
**Decisions:** any decision the user made (also recorded in docs/DECISIONS.md), or "none".
**Plan check:** acceptance criteria ticked; criteria still open.
**Git:** "not committed", "committed <short hash>: <message>", or "committed and pushed to <branch>".
**Next:** the very next step, so a new session can start from it.
-->

### 2026-11-29 · Muhammad Yahya (git user) · Clinical records can be edited

**Asked:** why SFR-004 and SFR-005 were a problem. The user then said that clinical records can be edited.
**Done:**
- Replaced the "cannot be edited" rule in `docs/DECISIONS.md` and F11 of `docs/PHASE-1-PLAN.md`. The rule was in the first docs commit (`2c38953`) and the CL-01 text. SFR-005 stays as it is.
- Claude Code had wrongly asked for `updateClinicalData()` to be removed from figure 5.3. Recorded that it needs to go back, in `docs/DECISIONS.md` and the diagrams README.
- Added D21: how editing looks and which permission controls it, to ask at F11.
**Verified by Claude Code:** searched the docs, the clinical record designs and AD-14 for the old rule. There is no code to check.
**Decisions:** clinical records can be edited after saving (user). D21 is open.
**Plan check:** no criteria ticked; all F0 criteria are open.
**Git:** committed: `Update docs and diagrams to SRDS V2`. Not pushed.
**Next:** ask the user before pushing. F0 needs a clear go-ahead and the Supabase connection string in `.env`.

### 2026-11-29 · Muhammad Yahya (git user) · SRDS V2 check

**Asked:** the user updated the project folder. Check the new diagrams.
**Done:**
- Checked the seven changed diagrams against the requested edits, and the V2 text against V1. All requested edits to these seven diagrams are there.
- V2 draws MONITORS as one-to-many, so `diagnosis_history` now has an optional `dashboard_id`, and the `monitors` table is gone from `docs/PHASE-1-PLAN.md`.
- Corrected the notes on MONITORS, X-ray requests, the reviewer and clinical records in `docs/DECISIONS.md`. Added the missing V2 changes to `docs/reference/diagrams/README.md`, and restored the missing heading on the entry below.
**Verified by Claude Code:** viewed all seven PNGs and compared the V1 and V2 ERDs. The PDF and text copy have the same content (only text extraction differences). Outside the changed diagrams, the V2 text is the same as V1. The PDF pages were not checked as images. There is no code to check.
**Decisions:** none new. Still open: D16, D19 and D20.
**Plan check:** no criteria ticked; all F0 criteria are open.
**Git:** committed: `Update docs and diagrams to SRDS V2`. Not pushed.
**Next:** get the user's permission to commit. F0 needs a clear go-ahead and the Supabase connection string in `.env`.

### 2026-11-29 · Not recorded (heading restored) · SRDS V2 and plain CSS

**Asked:** replace SRDS V1 with V2 (PDF, text and diagram PNGs), and fix the stack to FastAPI + React + plain CSS, with no Tailwind or Docker.
**Done:**
- `docs/reference/MCDSS-SRDS_V2.pdf` and `.txt` replace V1. The requirement and use case text, figure numbers and pages are unchanged.
- Re-cropped the 7 changed diagrams in `docs/reference/diagrams/`: 5.3 class, 5.4 ERD, 5.4.1 to 5.4.5 sequences. The README lists what V2 changed.
- V2 adds `ActivityLog`, `ChangeRequest`, `isAllowed`, `AppUser.phone` and `Radiologist.statusReason`; removes the activity attributes from `DiagnosisHistory` and every `recordActivity()` call from 5.4.1 to 5.4.3.
- Updated `docs/DECISIONS.md` (SRDS changes status, D16, D19, D20 notes, stack), the data model in `docs/PHASE-1-PLAN.md`, `docs/CONVENTIONS.md`, `docs/README.md` and `CLAUDE.md`.
- Stack: plain CSS instead of Tailwind; no Docker or containers.
**Verified by Claude Code:** not applicable (docs only, no code).
**Decisions:** plain CSS, no Tailwind or Docker (team, 29 Nov 2026). D16, D19 and D20 are still open, with V2 notes.
**Plan check:** none.
**Git:** committed: `Update docs and diagrams to SRDS V2`. Not pushed.
**Next:** review this entry, commit the docs, then start F0 when the user gives the go-ahead.

### 2026-11-29 · Muhammad Yahya (git user) · Required SRDS diagram changes

**Asked:** list only the SRDS diagram changes that are required. The first list was far too long, and the user rejected it.
**Done:**
- Gave the user a shorter list.
- Recorded the `ActivityLog` table (D5) and `isAllowed` as confirmed in `docs/DECISIONS.md`, `docs/PHASE-1-PLAN.md` and `docs/CONVENTIONS.md`. The other changes on the list are not recorded until the user accepts them.
**Verified by Claude Code:** checked the list against the SRDS diagrams. There is no code to check.
**Decisions:** D5 (`ActivityLog`) and `isAllowed` are confirmed. D20 is open.
**Plan check:** no criteria ticked; all F0 criteria are open.
**Git:** committed: `Update docs and diagrams to SRDS V2`. Not pushed.
**Next:** wait for the updated diagrams and check them. Wait for the user's permission before committing, and for a clear go-ahead before building F0.

### 2026-11-29 · Muhammad Yahya (git user) · Activity log rules completed

**Asked:** apply the full `DiagnosisHistory` and activity log correction, and record both team decisions (docs only).
**Done:**
- Recorded the testing and activity log decisions in `docs/DECISIONS.md` as decided by the team, with the full list of logged actions.
- Noted the conflict with figures 5.4.1 and 5.4.2. Removing `recordActivity()` from both is now item 3 of "Changes the SRDS does need".
- Rewrote D5 as an open question about where the log is stored, with three options and a recommendation. Added D20 for figure 5.4.3 and SFR-022.
- Updated the `diagnosis_history` row, F1, F4, F7 and F9 in `docs/PHASE-1-PLAN.md`, and the log rules in `docs/CONVENTIONS.md`. The old F1 sign-in logging criterion was already gone, so F1 now says sign-in and sign-out are not logged.
**Verified by Claude Code:** checked the changed documents for outdated log rules. There is no code to check.
**Decisions:** see "Team decisions, 29 Nov 2026" in `docs/DECISIONS.md`. D5 and D20 are open.
**Plan check:** no criteria ticked; all F0 criteria are open.
**Git:** committed: `Update docs and diagrams to SRDS V2`. Not pushed.
**Next:** get the D5 answer. Wait for the user's permission before committing, and for a clear go-ahead before building F0.

### 2026-11-29 · Muhammad Yahya (git user) · Testing and activity log corrections

**Asked:** correct the testing, `DiagnosisHistory` and activity log rules (docs only).
**Done:**
- Testing: Claude Code verifies everything itself, and no test files go in the project. Replaced every "Automated" and "Manual" line in the plan with what Claude Code verifies and how.
- `DiagnosisHistory` stores only diagnoses. The activity log is separate and covers only what radiologists do with patient data.
- Updated `CLAUDE.md`, `docs/CONVENTIONS.md`, `docs/PHASE-1-PLAN.md`, `docs/DECISIONS.md`, `docs/README.md`, `docs/SCREENS.md`, the `/wrap-up` command and this file.
**Verified by Claude Code:** searched the project documents for outdated testing and activity log text. There is no code to check.
**Decisions:** see "Team decisions, 29 Nov 2026" in `docs/DECISIONS.md`. D5 was reopened because the user's message was cut off (completed in the entry above).
**Plan check:** no criteria ticked; all F0 criteria are open.
**Git:** committed: `Update docs and diagrams to SRDS V2`. Not pushed.
**Next:** get the rest of the user's message (done in the entry above).

### 2026-11-29 · Muhammad Yahya (git user) · F0 planning

**Asked:** plan F0, then update the project files with the user's answers without adding any code.
**Done:**
- Checked the Phase 1 diagrams and related screens against the plan.
- Started an F0 backend draft without a clear go-ahead. The user stopped it and it was removed, so the project has no code.
- Recorded the answers in `docs/DECISIONS.md`, separately from details the user has not confirmed.
- Updated `CLAUDE.md`, `docs/CONVENTIONS.md`, `docs/PHASE-1-PLAN.md`, `docs/SCREENS.md`, `docs/README.md` and the `/wrap-up` command to match. This includes correcting the section number in the plan.
**Verified by Claude Code:** documentation only; there is no code to check.
**Decisions:** see "Answers from 29 Nov 2026" in `docs/DECISIONS.md`.
**Plan check:** no criteria ticked; all F0 criteria are open.
**Git:** committed: `Update docs and diagrams to SRDS V2`. Not pushed.
**Next:** wait for the user's clear go-ahead, then build F0.

### 2026-11-28 · Starter kit added · none

**Asked:** set up the project rules, progress log and Phase 1 plan for Claude Code.
**Done:**
- Added `CLAUDE.md`, `.claude/` (settings and the `/start` and `/wrap-up` commands), this file, and `docs/`: plan, decisions, conventions, screen index, the SRDS and proposal with every SRDS diagram as PNG, the design system, logo files and the final Phase 1 screen designs.
**Verified by Claude Code:** nothing to check (no code).
**Decisions:** none new. D1 to D11 and K1 still open.
**Plan check:** no features started.
**Git:** committed: `Add project docs and Claude Code rules`.
**Next:** run `/start`, confirm the tooling in `docs/CONVENTIONS.md` and answer the open decisions (at least K1, D4, D5 and D11, which F0 and F1 need), then build F0 Project setup.
