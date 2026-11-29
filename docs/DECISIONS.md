# MCDSS decisions

This file records what the team has decided, and what is still open. Where a decision differs from the SRDS, the decision wins (see `CLAUDE.md` section 2).

**Rule for Claude Code:** never choose an open decision yourself. When a task depends on one, ask the user, show the options and the recommendation below, then record the answer here (date and who decided) and move it to "Decided".

## Open decisions (ask before building anything that depends on them)

"SRDS impact" says whether an option needs the SRDS to change. The team wants as few SRDS changes as possible, so options with no impact are preferred where they work.

| ID | Question | Options | Recommendation | SRDS impact | Needed by |
| --- | --- | --- | --- | --- | --- |
| D1 | Which LLM provider runs the Assistant? | Gemini API (free tier), Groq (free tier), OpenAI, Claude API, a local model | A provider with a free tier (Gemini or Groq), behind one small adapter so it can be swapped. API key in the server `.env` only. | None beyond the Assistant entry below | F15 |
| D2 | Which chest X-ray formats and limits? | PNG + JPEG only, or PNG + JPEG + DICOM (.dcm, needs pydicom). Size and resolution limits. | The designs show PNG/JPEG, max 10 MB, min 1024 × 1024 px. The earlier plan suggested 10 KB to 20 MB and min 512 × 512 px, plus DICOM. Placeholders until decided. | None (SFR-006 does not fix formats) | F12 |
| D3 | How does password recovery work? | Email reset link through a free SMTP service (Gmail app password, Brevo), or the Head Radiologist resets passwords | Email reset link. The designs (AU-12 to AU-17) and the approval emails assume email. | None (SFR-003 and `recoverAccount()` already cover it) | F3, F4, F5 |
| D4 | How is the first Head Radiologist account created? | One-time seed script reading `.env` values, or a manual SQL insert | Seed script from `.env`, since nobody can approve the first admin. | None | F0, F1 |
| D5 | Where is the activity log stored? | A: use the SRDS `DiagnosisHistory` (the login and register sequence diagrams already call `DiagnosisHistory.recordActivity()`; it has `activityType` and `activityTimestamp`), adding who did it and making the patient link optional. B: a new `ActivityLog` class. | **A**, because it needs the smallest SRDS change: one class gets a user link and an optional patient link, and no sequence diagram changes. B adds a new class and changes every sequence diagram that records activity. | A: small. B: larger | F1, F7 |
| D6 | How is an approved patient or X-ray deletion done? | Soft delete (hidden, kept with who and when) or hard delete | Soft delete, so approved deletions can still be audited. | None (implementation detail) | F10 |
| D7 | Who builds what? | Proposal split, or another | Yahya: auth, patients, clinical records, Assistant, dashboard UI. Talal: admin portal, approvals, permissions, X-ray upload and validation. | None | Planning |
| D8 | Session timeout values | Any | Designs show 30 minutes idle with a warning 2 minutes before; placeholders. | None | F1, F16 |
| D9 | Exact fields of a clinical record | Free text per SRDS (`symptoms`, `medicalHistory`, `smokingStatus`, `vitalSigns`, `labResults`), or the structured form in CL-03 stored inside those same fields | Build CL-03 as designed and store it inside the SRDS fields (vital signs and labs as structured text/JSON), so the SRDS does not change. Fields may change when the AI dataset is chosen in 8th semester. | None if stored in the SRDS fields | F11 |
| D10 | Valid ranges for vital signs and labs | Any | Propose ranges when building F11 and get approval. | None | F11 |
| D11 | What happens to `licenseNumber` (Radiologist class and ERD), now that the app has no licence numbers? | Remove the attribute from the two diagrams, or leave the diagrams and keep an unused, empty column | Remove it: two one-line diagram edits, and the system then matches the diagrams exactly. | Small | F0, F2 |
| K1 | Tooling not named in the SRDS (see `docs/CONVENTIONS.md`) | As proposed, or changes | Confirm once at the first coding session. | None | F0 |

## Decided

Decided by the team on 27 and 28 Nov 2026 unless a date says otherwise. Where these differ from the SRDS, see "SRDS changes" at the end.

### Scope
- Phase 1 = 7th semester: UC-01, UC-02, UC-04, UC-05, UC-06 (store only), UC-07 (upload and view only), SFR-001 to 006, 008, 017 to 020, 022, plus the Assistant.
- UC-03 View Scan & Report History moves to the 8th semester.
- No AI analysis, heatmaps, RAG, reports or PDF in Phase 1.

### Roles and access
- Two roles: Radiologist and Head Radiologist. The Head Radiologist does everything a Radiologist does, plus admin (matches the class diagram: HeadRadiologist is-a Radiologist).
- The Head Radiologist has one sidebar (Clinical + Administration sections) and lands on the admin dashboard after sign-in. No portal switcher.
- A Radiologist sees only the patients they added. The Head Radiologist sees all patients, with an "Added by" column. Enforced in backend queries.
- Account statuses: `PENDING`, `APPROVED` (shown as "Active"), `REJECTED`, `SUSPENDED`. Only `APPROVED` can sign in.
- The Head Radiologist can approve, reject, suspend and reactivate radiologist accounts, and edit each radiologist's permissions (AD-14 lists them).
- Rejecting a registration, suspending an account and rejecting a change request all need a reason, which is shown to the radiologist.
- Approval and rejection emails are sent to the radiologist (depends on the email service in D3).
- New radiologists get the default radiologist permissions on approval.

### Patients, records and X-rays
- Patient fields are only those in the SRDS: name, age, gender (Female, Male, Other). **No** extra fields (no MRN, CNIC, phone or date of birth).
- Patient ID is generated on save, shown as `PT-YYYY-NNNNN`.
- A possible duplicate (same name, age and gender) shows a warning with "Open existing patient" and "Save anyway".
- A Radiologist cannot update or delete a patient directly: they send an update or deletion request, and the Head Radiologist approves or rejects it. While a request is pending, update and delete are paused for that patient.
- The Head Radiologist edits and deletes patients directly (still logged).
- Deleting a chest X-ray also needs Head Radiologist approval (XR-16).
- Clinical records cannot be edited or deleted after saving. A new record is added instead.
- No "My change requests" page; the radiologist dashboard card and patient-page banners cover it.

### Accounts and sessions
- No licence or PMDC number anywhere in the app (register, admin, profile). What happens to `licenseNumber` in the diagrams is D11.
- Password rules: at least 10 characters, upper and lower case, a number, a symbol. Shown as one small card, one rule per line, ticked when met, plus a strength meter.
- Forgot password always shows a neutral message ("If this email is registered, a link was sent").
- Change password lives in My profile. The user's name is changed only by the Head Radiologist; the user can edit their phone number.
- Session expiry warning before timeout (values in D8).
- No "Remember me", no Settings page, no notification bell.

### Assistant (chatbot)
- Not in the SRDS; the team added it. A round 60 px teal button bottom-right on every signed-in page (not on sign-in or register pages), opening a solid teal chat box.
- Answers questions about using MCDSS and general terms only. It never reads patient data and never gives a diagnosis; out-of-scope questions get a polite refusal (CH-05).
- Chats are **not saved**: a conversation lasts until sign-out. Messages are limited to 500 characters.
- The LLM is called only from the backend, with the key in `.env`.

### Design
- Design system v1 "Clinical Calm" and the screen designs in `docs/design/` are final.
- Primary buttons and teal text use `#057A7A`; `#069494` is for focus rings, active edges and progress.
- No chest-X-ray content check, no brightness/contrast, no X-ray comparison in Phase 1.
- No dummy or sample X-ray images in the frontend. Images only come from uploads. The logo files in `docs/design/assets/logo/` are the only brand assets.

### Team workflow (28 Nov 2026)
- The two team members work one at a time. Each pulls before starting and commits when satisfied, with `PROGRESS.md` updated in the same commit, so the next person continues from it.
- Commit messages are one short, clean line. No co-author, "generated with" or AI lines.
- Claude Code never pushes, opens a pull request or merges without asking in the terminal first.

## SRDS changes (kept to the minimum)

The team wants to change the SRDS as little as possible. Everything Phase 1 needs was checked against the SRDS text and diagrams; most of it already fits. Claude Code keeps this list current and never adds to it without the team's approval (see `CLAUDE.md` section 2). Editing the SRDS itself is the team's job.

### Already covered by the SRDS (no change needed)
- **Suspend and reactivate:** UC-04 step 5 ("change its access status") and its post-condition ("only approved and active radiologists are permitted"). Statuses go in the existing `accountStatus` attribute.
- **Who added a patient:** the ERD relationship "Radiologist manages Patient (1:N)" is the `created_by` column.
- **Who uploaded an X-ray or added a clinical record:** read from the activity entry recorded at that moment (D5), so no new attribute.
- **Head Radiologist doing clinical work:** the class diagram already has HeadRadiologist is-a Radiologist.
- **Clinical records not editable after saving:** UC-06 has no edit step.
- **Password recovery, reset tokens, soft delete, display IDs (PT-..., XR-...), file size and checksum columns:** implementation details under existing classes and `recoverAccount()`.
- **UC-03 moved to the 8th semester:** a schedule choice, not a requirement change.
- **No licence numbers in the UI:** a UI choice; the diagram question is D11.

### Changes the SRDS does need
1. **Patient and X-ray change requests** (team rule: radiologists cannot update or delete directly). UC-05: update and the new delete go to the Head Radiologist for approval. UC-07: delete an X-ray with approval. UC-04: the Head Radiologist approves or rejects these requests. Add one class/entity `ChangeRequest` (target, type, proposed changes, reason, status, requested by, reviewed by) and show it in sequence diagram 5.4.5.
2. **Assistant chatbot.** One new SFR, one use case "Use Assistant" with an LLM system actor, and the external LLM API box on the deployment diagram (5.2).
3. **Activity log in `DiagnosisHistory`** (if D5 = A). Add a link to the AppUser who acted and make the Patient link optional (0..1), so sign-ins can be stored. Sequence diagrams stay as they are.
4. **`licenseNumber` removed** from the Radiologist class and the ERD (if D11 = remove).

### Recommended but optional
- Use case diagram 3.1: one generalization arrow from Head Radiologist to Radiologist, so the diagram shows the Head doing clinical work (the class diagram already does).
- UC-05: one sentence that a radiologist sees only the patients they added, and the Head Radiologist sees all.
