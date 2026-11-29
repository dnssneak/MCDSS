---
description: Start an MCDSS work session - pull, read progress, plan and decisions, then propose the next step
---

Follow `CLAUDE.md` section 1:

1. Run `git status`. If there are no local changes, run `git pull`; if there are, ask me first.
2. Read `PROGRESS.md` (status table, open questions, newest log entry, who worked last).
3. Read `docs/PHASE-1-PLAN.md` and pick the next unfinished feature, or the one named here: $ARGUMENTS
4. Read `docs/DECISIONS.md` and list any open decision that feature depends on.
5. Look at the feature's screens in `docs/design/screens/png/` (index in `docs/SCREENS.md`), the phone boards (`m-*`) and "Web and mobile" in `docs/design/design-guidelines.md`, the SRDS diagrams in `docs/reference/diagrams/` and the SRDS sections it cites.
6. Reply with: what was done last time and by whom, the feature you propose to work on now with its acceptance criteria, and any question or decision you need from me. Do not write code until I confirm.
