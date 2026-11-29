---
description: Finish a piece of MCDSS work - test, check the plan, update PROGRESS.md, then offer a commit
---

Follow `CLAUDE.md` sections 6 and 7 for the work done in this session:

1. Run the formatter and linter, then the tests for the areas changed, then the full suite. Report the real results, including any failure.
2. Tick the acceptance criteria met in `docs/PHASE-1-PLAN.md` and list the ones still open.
3. Check that no new file is over about 250 lines, that nothing outside Phase 1 scope was added, and that no sample X-ray image was added to the frontend.
4. Give me numbered manual test steps with the expected result for each.
5. Add a new entry at the top of the log in `PROGRESS.md` and update its status table and open questions. Record any decision I made in `docs/DECISIONS.md`.
6. Ask me if I am satisfied with the work. If yes, show the files to commit and a short one-line commit message (no co-author or AI lines), and commit after I agree.
7. Ask me whether to push. Push only after a clear yes, then note in `PROGRESS.md` that it is pushed so the other team member can pull.
