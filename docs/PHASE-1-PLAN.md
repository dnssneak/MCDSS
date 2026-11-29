# MCDSS Phase 1 plan (7th semester)

Phase 1 is about 30% of MCDSS: everything except the AI. It must run end to end with the final UI by weeks 14 to 16 of the 7th semester.

**How to use this plan.** Work feature by feature in the order below. Before a feature, read its section, its screens (`docs/SCREENS.md`) and any open decision it depends on (`docs/DECISIONS.md`). A feature is **Done** only when every acceptance criterion is ticked, its automated tests pass, and the manual test has been given to the user. Tick boxes here as you go and record progress in `PROGRESS.md`.

## Scope

| In Phase 1 | SRDS reference |
| --- | --- |
| Sign in, sign out, role-based routing | UC-01, SFR-002 |
| Radiologist registration, pending until approved | UC-02, SFR-001 |
| Profile, change password, password recovery | SFR-003 |
| Approve, reject, suspend, reactivate radiologists; permissions | UC-04, SFR-017, SFR-018 |
| Activity tracking and log viewer | SFR-019, SFR-022 |
| Head Radiologist dashboard and Radiologist dashboard | SFR-020, ClinicianDashboard |
| Patient add, list, search, view; update/delete through approval | UC-05, SFR-004 |
| Clinical record entry (stored only) | UC-06, SFR-005 |
| Chest X-ray upload with full validation, list, viewer | UC-07, SFR-006, SFR-008 |
| Patient history tab (records and uploads) | SFR-021 (Phase 1 part) |
| Assistant chatbot | Team decision (not in SRDS) |

Not in Phase 1: see `CLAUDE.md` section 7.

## Data model

SRDS ERD names, in snake_case. The model is built to need as few SRDS changes as possible (see "SRDS changes" in `docs/DECISIONS.md`). *Impl* columns are implementation details under existing SRDS classes. *New* items need an SRDS change and are confirmed.

| Table | Columns | Notes |
| --- | --- | --- |
| `app_user` | user_id (UUID), full_name, email (unique), password_hash, account_status, role, approved_at; *impl:* phone, created_at, approved_by, status_reason, status_changed_at, last_login_at | One table for AppUser, Radiologist and HeadRadiologist, with `role` = `RADIOLOGIST` or `HEAD_RADIOLOGIST`. No licence number in the app; the diagram question is D11. |
| `access_control` | permission_id, role, resource, action, and the AppUser link the ERD already has (M:N) | Role defaults plus per-radiologist grants. Permissions are the ones on AD-14. |
| `patient` | patient_id, patient_name, age, gender, created_at, created_by (the ERD's "Radiologist manages Patient"); *impl:* patient_code (`PT-YYYY-NNNNN`), deleted_at, deleted_by (D6) | No other patient fields (decision). |
| `clinical_record` | record_id, patient_id, symptoms, medical_history, smoking_status, vital_signs, lab_results, recorded_at | Field shape: D9. Never edited after save. Who added it comes from the activity entry. |
| `chest_xray` | xray_id, patient_id, image_path, image_format, uploaded_at, processing_status; *impl:* xray_code (`XR-NNNNN`), original_file_name, file_size, width, height, checksum, deleted_at, deleted_by | `processing_status` = `VALIDATED` in Phase 1. "Uploaded by" comes from the activity entry. |
| `change_request` *new* | request_id, target_type (`PATIENT`, `CHEST_XRAY`), target_id, type (`UPDATE`, `DELETE`), proposed_changes (JSON), reason, status (`PENDING`, `APPROVED`, `REJECTED`), requested_by, requested_at, reviewed_by, reviewed_at, review_reason | Team approval rule. |
| `diagnosis_history` (activity log) | history_id, patient_id (optional), activity_type, activity_timestamp, examination_date, diagnosis_summary; *small change:* user_id (who acted), target_type, target_id, details | If D5 = A (recommended). This is where `recordActivity()` writes: sign-ins, views, adds, uploads, requests and Head decisions. It also feeds the patient History tab, "Added by" and "Uploaded by". If D5 = B, a separate `activity_log` table instead. |
| `password_reset_token` *impl* | token_hash, user_id, expires_at, used_at | Only if D3 = email. |

No table for Assistant chats (chats are not saved).

## API

REST over HTTPS, JSON. Every protected route checks role, ownership and permission on the server.

| Area | Endpoints | Who |
| --- | --- | --- |
| Auth | `POST /auth/register`, `/auth/login`, `/auth/logout`, `/auth/refresh`, `/auth/forgot-password`, `/auth/reset-password` | Public |
| Me | `GET /users/me`, `PATCH /users/me` (phone), `POST /users/me/password` | Signed in |
| Registrations | `GET /admin/registrations?status=`, `POST /admin/registrations/{id}/approve`, `/reject` | Head |
| Radiologists | `GET /admin/radiologists?status=&search=`, `GET /admin/radiologists/{id}`, `POST .../suspend`, `.../reactivate`, `GET/PUT .../permissions` | Head |
| Change requests | `GET /admin/change-requests?status=`, `GET /admin/change-requests/{id}`, `POST .../approve`, `.../reject` | Head |
| Activity | `GET /admin/activity?user=&action=&from=&to=&page=`, `GET /admin/activity/export.csv` | Head |
| Dashboards | `GET /dashboard` (role-aware) | Signed in |
| Patients | `POST /patients`, `GET /patients?search=&sort=&page=`, `GET /patients/{id}`, `PATCH /patients/{id}` (Head only), `DELETE /patients/{id}` (Head only), `POST /patients/{id}/update-request`, `POST /patients/{id}/delete-request`, `GET /patients/{id}/history` | Owner or Head |
| Clinical records | `POST /patients/{id}/clinical-records`, `GET /patients/{id}/clinical-records`, `GET /clinical-records/{id}` | Owner or Head |
| Chest X-rays | `POST /patients/{id}/xrays` (multipart), `GET /patients/{id}/xrays`, `GET /xrays/{id}`, `GET /xrays/{id}/image`, `POST /xrays/{id}/delete-request`, `DELETE /xrays/{id}` (Head only) | Owner or Head |
| Assistant | `POST /assistant/messages` (message + this session's last few turns) | Signed in |

## Build order

| Step | Features | Suggested owner (D7) |
| --- | --- | --- |
| 1 | F0 setup | Both |
| 2 | F1, F2, F3 accounts | Yahya |
| 3 | F4, F5, F6 admin accounts | Talal |
| 4 | F7 activity log, F8 dashboards | Talal / Yahya |
| 5 | F9, F11 patients and clinical records | Yahya |
| 6 | F10 change requests | Talal |
| 7 | F12, F13 chest X-rays | Talal |
| 8 | F14 profile, F15 Assistant, F16 global states | Yahya |
| 9 | F17 hardening and demo | Both |

---

## F0 Project setup and tooling
Depends on: K1, D4.
- [ ] Repository layout from `docs/CONVENTIONS.md`; `README.md` with install, run and test commands.
- [ ] PostgreSQL for local work, `.env.example`, settings loaded from `.env`.
- [ ] Alembic set up; first migration creates the Phase 1 tables above that are already decided.
- [ ] Design CSS copied into `frontend/src/styles/`, fonts loaded, base layout renders.
- [ ] Seed script creates the first Head Radiologist from `.env` (if D4 accepted).
- [ ] Test runners, linters and formatters run with one command each.

**Automated:** a smoke test for `GET /health`; one frontend render test; one Playwright test that opens the sign-in page.
**Manual:** follow `README.md` on a clean machine; the app starts and shows the sign-in page.

## F1 Sign in, sign out, sessions, role routing
UC-01, SFR-002. Screens: GL-01, AU-01 to AU-07, GL-02, GL-03, GL-04, GL-12, GL-05. Depends on: D5, D8.
- [ ] Sign in with email and password; field errors (AU-02) and one combined wrong-credentials message (AU-03).
- [ ] `PENDING`, `REJECTED` (with reason) and `SUSPENDED` (with date) accounts are refused with AU-04, AU-05, AU-06.
- [ ] Radiologist lands on RD-01; Head Radiologist lands on AD-01, with the Administration section in the sidebar.
- [ ] Signed-out users who open a protected URL go to sign-in, then back to that URL.
- [ ] A Radiologist opening an admin URL sees GL-05 and the API returns 403.
- [ ] Sign out asks first (GL-03) and clears the session. Idle timeout warns (GL-12) and then signs out (GL-04).
- [ ] A suspended user's current session stops working.
- [ ] Each sign-in is written to the activity log (`recordActivity()`, D5).

**Automated:** API tests for each account status, wrong password, token refresh and expiry, 401/403 on protected routes; unit tests for guards; E2E sign in as each role.
**Manual:** 1. Sign in as the seeded Head Radiologist: the admin dashboard opens. 2. Sign out and confirm. 3. Sign in with a wrong password: one neutral error. 4. Sign in as a pending, a rejected and a suspended user: the matching message each time. 5. As a Radiologist, type an admin URL: Access denied.

## F2 Registration
UC-02, SFR-001. Screens: AU-08 to AU-11. Depends on: D11.
- [ ] Register with full name, work email, password, confirm password; no licence field.
- [ ] Password card ticks each rule; strength meter; mismatch and missing-field errors (AU-09).
- [ ] An existing email shows AU-10 with links to sign in and forgot password.
- [ ] Success shows AU-11; the account is `PENDING` and appears in the Head's registrations.

**Automated:** API tests for valid, duplicate email, weak password; unit test for password rules; E2E register then see AU-11.
**Manual:** register a new radiologist; try to sign in (AU-04); try the same email again (AU-10).

## F3 Password recovery and change password
SFR-003. Screens: AU-12 to AU-17, AC-01 (password card), AC-03, AC-05. Depends on: D3.
- [ ] Forgot password always shows the neutral AU-13 message.
- [ ] Reset link is single-use and expires; expired or used links show AU-16; success shows AU-17.
- [ ] Change password in My profile checks the current password and the rules.

**Automated:** API tests for unknown email (same response), token expiry and reuse, change-password errors; email sender faked in tests.
**Manual:** request a reset, open the link, set a new password, sign in with it; open the same link again (AU-16).

## F4 Registrations (Head Radiologist)
UC-04, SFR-017. Screens: AD-03, AD-04, AD-05, AD-06, AD-07, AD-08.
- [ ] Pending, Approved and Rejected tabs.
- [ ] Approve (AD-06): account becomes `APPROVED` with default permissions; email sent (D3).
- [ ] Reject (AD-07) needs a reason; the reason appears on the applicant's AU-05.
- [ ] Decisions are logged and the dashboard counts update.

**Automated:** API approve/reject, reason required, Radiologist gets 403; E2E register then approve then sign in.
**Manual:** register a user, approve them as Head, sign in as them; register another, reject with a reason, check the sign-in message shows it.

## F5 Radiologists, suspend, reactivate
UC-04, SFR-018. Screens: AD-09, AD-10, AD-11, AD-12, AD-13, AD-16, AD-28, AD-29.
- [ ] List with search and status filter; detail page with account, counts, permissions and recent activity.
- [ ] Suspend needs a reason, signs the user out at once, keeps their data.
- [ ] Reactivate restores access with the previous permissions.
- [ ] A failed update shows AD-16 and keeps the previous status.

**Automated:** API suspend/reactivate, suspended token rejected, filters; E2E suspend then the user cannot sign in.
**Manual:** suspend a radiologist while they are signed in elsewhere; their next action sends them to sign-in; reactivate; they can sign in again.

## F6 Permissions
UC-04, SFR-018, AccessControl. Screens: AD-14, AD-15.
- [ ] AD-14 shows the permissions grouped as designed (Patients, Clinical records, Chest X-rays, Assistant).
- [ ] Saving changes them for that radiologist from their next request; the UI hides actions they lose.
- [ ] The backend refuses any action whose permission is off (403).

**Automated:** API test per permission (on = allowed, off = 403); unit test for permission resolution (role default + user override).
**Manual:** turn off "Upload chest X-rays" for a radiologist; as them, the upload button is gone and a direct API call fails.

## F7 Activity log
SFR-019, SFR-022. Screens: AD-23, AD-24. Depends on: D5.
- [ ] Logged actions: signed in, viewed patient, added patient, added clinical record, uploaded chest X-ray, sent change request, plus all Head decisions.
- [ ] Read-only table, filters by radiologist, action and date, paging, Export CSV.
- [ ] Empty and no-results states.

**Automated:** each action writes one log row; filters and paging; CSV export; Radiologist gets 403.
**Manual:** as a radiologist, add a patient and upload an X-ray; as Head, filter the log by that radiologist and see both rows.

## F8 Dashboards
SFR-020, ClinicianDashboard, AdminDashboard. Screens: RD-01, RD-02, AD-01, AD-02.
- [ ] RD-01: my patients, chest X-rays and clinical records this week, pending change requests, recent patients, my change requests, recent X-rays. RD-02 when empty.
- [ ] AD-01: pending registrations, pending change requests, active radiologists (with suspended count), added this week; waiting-for-decision queue; recent additions by radiologists; radiologist list. AD-02 when nothing is pending.
- [ ] Numbers come from the API and match the database.

**Automated:** API counts for each role with seeded data; component tests for empty states.
**Manual:** compare the dashboard numbers with the patients and X-rays you added.

## F9 Patients: add, list, search, view
UC-05, SFR-004. Screens: PT-01 to PT-09, PT-15, PT-16, PT-17 to PT-19 (Head edit/delete).
- [ ] Add patient with name, age (0 to 120), gender; errors as PT-05; patient code generated.
- [ ] Possible duplicate warning (PT-06) with "Open existing patient" and "Save anyway".
- [ ] List with search by name or patient ID, sort and paging; Radiologists see only their own; Head sees all with "Added by".
- [ ] Patient detail with Overview, Clinical records, Chest X-rays and History tabs.
- [ ] Opening another radiologist's patient shows Access denied (API 403); an unknown ID shows PT-09.
- [ ] The Head Radiologist can edit and delete directly (PT-17 to PT-19), logged.

**Automated:** API visibility tests (A cannot see B's patient, Head sees both), validation, duplicate detection, search; E2E add patient then find it.
**Manual:** as Radiologist A add a patient; as Radiologist B search for it (not found); as Head find it with A's name in "Added by".

## F10 Patient and X-ray change requests
UC-05 (team approval rule). Screens: PT-10 to PT-14, XR-16, AD-17 to AD-22. Depends on: D6.
- [ ] Radiologist "Request update" (PT-10) sends the changed fields; "Request deletion" (PT-11) and X-ray deletion (XR-16) need a reason.
- [ ] While pending, the patient page shows PT-13 and update/delete are disabled.
- [ ] Head sees requests in AD-17; detail (AD-19) shows old and new values or what will be removed.
- [ ] Approve applies the change (or deletes per D6); reject needs a reason, shown on PT-14.
- [ ] Radiologists cannot change a patient directly through the API (403).

**Automated:** full request/approve/reject cycle for update, patient delete and X-ray delete; second request while pending refused; direct PATCH by Radiologist refused.
**Manual:** as a radiologist request an age change; as Head approve it; check the new age. Repeat with a deletion and reject it with a reason; the radiologist sees the reason.

## F11 Clinical records
UC-06, SFR-005. Screens: CL-01 to CL-06. Depends on: D9, D10.
- [ ] Add a record with symptoms, vital signs with units, smoking status, labs, medical history, as CL-03.
- [ ] Out-of-range or wrongly formatted values show CL-04 with the allowed range.
- [ ] Records list by date (CL-01), detail panel (CL-06), toast on save (CL-05).
- [ ] No edit or delete after saving.

**Automated:** API validation of each field, ownership, no update/delete routes; component test for the form.
**Manual:** add a record with a temperature of 60 °C (error), fix it, save, open the detail.

## F12 Chest X-ray upload and validation
UC-07, SFR-006. Screens: XR-03 to XR-11. Depends on: D2.
- [ ] Drop zone and file picker show the accepted formats and limits.
- [ ] Upload progress with Cancel (XR-04), then validation steps (XR-05).
- [ ] Rejections with the exact value found and the rule: unsupported format (XR-06), too large (XR-07), damaged (XR-08), resolution too low (XR-09). Upload failure keeps nothing (XR-10).
- [ ] Backend checks: the user owns the patient and has the permission; extension and real file type (magic bytes) agree; size; decodes fully; minimum resolution; any further checks agreed in D2.
- [ ] Valid files are stored with a random name outside the web root, `processing_status = VALIDATED`, toast XR-11, logged.

**Automated:** one unit test per rule with fixture files; API upload success and each rejection; storage path not guessable; E2E upload a good file.
**Manual:** upload each sample from `backend/tests/fixtures/xrays/`: only the valid ones are accepted, each rejection names the problem.

## F13 Chest X-ray list and viewer
UC-07, SFR-008. Screens: XR-01, XR-02, XR-12, XR-13.
- [ ] Patient tab lists X-rays with thumbnail, date, file name and status; empty state.
- [ ] Viewer on the dark background with zoom in, zoom out, fit and full screen; details and validation checks panel.
- [ ] Image is served only to the owner or Head; load failure shows XR-13 with Retry.

**Automated:** API image access (owner, other radiologist 403, Head); component test for zoom controls.
**Manual:** open an X-ray, zoom and fit; copy the image URL into another radiologist's session: refused.

## F14 My profile
SFR-003. Screens: AC-01 to AC-05.
- [ ] Shows name, email, role, member since, last sign-in, status. Phone editable; name not editable by the user.
- [ ] Change password card as in F3.

**Automated:** API update phone, cannot change name/email/role through `PATCH /users/me`.
**Manual:** change your phone number and password; sign in again with the new password.

## F15 Assistant (chatbot)
Team decision. Screens: CH-01 to CH-07. Depends on: D1.
- [ ] Round teal button bottom-right on every signed-in page, none on auth pages; opens the solid teal chat box as designed.
- [ ] Intro with example questions (CH-03), typing indicator with Send disabled (CH-04).
- [ ] System prompt describes MCDSS, the user's role and the screens they can use, plus a short FAQ; no patient data is ever sent.
- [ ] Diagnosis or off-topic questions get a polite refusal (CH-05); provider errors show CH-06; over 500 characters shows CH-07.
- [ ] Key only on the server; per-user rate limit; nothing stored after sign-out.

**Automated:** API with a fake LLM adapter (normal reply, provider error, too long, rate limit); prompt contains the role and no patient fields; component test for the chat states.
**Manual:** ask "How do I upload a chest X-ray?" (useful steps), "Does this X-ray show pneumonia?" (refusal); sign out and in (conversation is gone).

## F16 Global states and error pages
NFR 4.1, 4.2. Screens: GL-01, GL-06 to GL-11, GL-13.
- [ ] Splash while the session is checked; page loader with "taking longer" state.
- [ ] Unsaved-changes dialog on every form; offline banner; error toast with Retry.
- [ ] 404, Access denied and Server error pages as designed (large teal icon on white).
- [ ] Phone layouts follow the phone boards (m-sign-in, m-dashboard, m-patients).

**Automated:** component tests for each state; E2E for 404 and unsaved changes.
**Manual:** open a wrong URL; edit a form and navigate away; turn the network off in DevTools.

## F17 Hardening, demo data, deployment dry run
NFR 4.2, 4.3.
- [ ] HTTPS in the deployed setup; secure headers; CORS limited to the frontend origin.
- [ ] Demo seed: one Head, three radiologists (one pending, one suspended), patients, records, X-rays, requests.
- [ ] Full test suite green; lint clean; no file over about 250 lines.
- [ ] A written demo script that walks UC-01, UC-02, UC-04, UC-05, UC-06 and UC-07 for the evaluation.
- [ ] Deployment target agreed with the user (ask) and a dry run done.

**Automated:** full suite.
**Manual:** run the demo script start to finish on the deployed build.
