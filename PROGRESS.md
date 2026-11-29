# MCDSS progress log

Claude Code updates this file at the end of every prompt that changes code or docs. Anyone starting a new session pulls the repository and reads it first.

The team works one person at a time. This file is committed together with the code it describes, so after `git pull` the next person (and their Claude Code) continues exactly where the last one stopped.

- Newest entry goes **at the top** of the log.
- Keep each entry short and factual. Link files and test results; do not paste code.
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

Status values: Not started, In progress, Blocked (say on what), Done (all acceptance criteria met and tests pass).

## Open questions waiting for the team

List anything Claude Code asked that has not been answered yet. Remove it once the answer is in `docs/DECISIONS.md`.

- D1 to D11 and K1 in `docs/DECISIONS.md` (not answered as of 28 Nov 2026).

## Log

<!--
Copy this block for each new entry, newest first.

### YYYY-MM-DD HH:MM (time zone) · <team member> · <feature IDs>

**Asked:** what the user asked for, in one line.
**Done:**
- what was built or changed, with the main files
**Tests:** command(s) run and the result (for example "pytest backend/tests/auth: 24 passed"). Say clearly if anything failed or was not run.
**Manual check:** steps given to the user, or "not yet checked by the user".
**Decisions:** any decision the user made (also recorded in docs/DECISIONS.md), or "none".
**Plan check:** acceptance criteria ticked; criteria still open.
**Git:** "not committed", "committed <short hash>: <message>", or "committed and pushed to <branch>".
**Next:** the very next step, so a new session can start from it.
-->

### 2026-11-28 · Starter kit added · none

**Asked:** set up the project rules, progress log and Phase 1 plan for Claude Code.
**Done:**
- Added `CLAUDE.md`, `.claude/` (settings and the `/start` and `/wrap-up` commands), this file, and `docs/`: plan, decisions, conventions, screen index, the SRDS and proposal with every SRDS diagram as PNG, the design system, logo files and the final Phase 1 screen designs.
**Tests:** none yet (no code).
**Manual check:** not applicable.
**Decisions:** none new. D1 to D11 and K1 still open.
**Plan check:** no features started.
**Git:** committed: `Add project docs and Claude Code rules`.
**Next:** run `/start`, confirm the tooling in `docs/CONVENTIONS.md` and answer the open decisions (at least K1, D4, D5 and D11, which F0 and F1 need), then build F0 Project setup.
