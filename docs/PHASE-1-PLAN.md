# MCDSS Phase 1 plan (7th semester)

Phase 1 is about 30% of MCDSS: everything except the AI. It must run end to end with the final UI by weeks 14 to 16 of the 7th semester.

**How to use this plan.** Work feature by feature in the order below. Before a feature, read its section, its screens (`docs/SCREENS.md`) and any open decision it depends on (`docs/DECISIONS.md`). A feature is **Done** only when every acceptance criterion is ticked, and Claude Code has checked everything in its **Claude Code verifies** line.

**How Claude Code verifies.** For every feature, it opens each screen and flow with Playwright, takes screenshots, and compares them with the PNGs in `docs/design/screens/` (layout, text, spacing, states). **Every feature with screens must work on both desktop and mobile before it is Done**, even where its section does not mention phones: each screen and state is also checked at the mobile sizes in `docs/CONVENTIONS.md`, section 3. It also calls the backend endpoints, including the access-denied cases. It fixes and rechecks anything that fails or does not match, then reports the results honestly. The user does not test in the browser. All testing files stay in a temporary folder outside the repository and are never committed (`docs/CONVENTIONS.md`, section 3). Tick boxes here as you go and record progress in `PROGRESS.md`.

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

Not in Phase 1: see `CLAUDE.md` section 8.

## Data model

Use the ERD (figure 5.4, SRDS V2) with snake_case names. There are no implementation columns. `is_allowed`, `activity_log` and `change_request` are in the V2 ERD. Apart from the ERD's entities, the only extra tables are link tables for the ERD's many-to-many relationships. Foreign keys represent the ERD's relationships. `docs/DECISIONS.md` lists the mapping details that still need the user's confirmation.

| Table | Columns | Notes |
| --- | --- | --- |
| `app_user` | user_id (UUID), full_name, email (unique), phone, password_hash, account_status, role, license_number, approved_at, status_reason | AppUser, Radiologist and HeadRadiologist, with `role` = `RADIOLOGIST` or `HEAD_RADIOLOGIST`. |
| `access_control` | permission_id, role, resource, action | The permissions on AD-14, plus `ACCESS_DASHBOARD`. |
| `permissions` | user_id, permission_id, is_allowed | The ERD's PERMISSIONS link. `is_allowed` is the approved allow/deny value; a missing link means denied. |
| `activity_log` | log_id, activity_type, activity_timestamp, details, user_id, patient_id (optional) | ERD: AppUser RECORDS ActivityLog (1 to many); ActivityLog LOGGED FOR Patient (0..1). For the actions listed in F7 (D5). Entries remain after a hard delete, so `patient_id` becomes empty when the patient is deleted. |
| `change_request` | request_id, request_type, details, reason, status, requested_at, review_note, requested_by, patient_id (optional) | ERD: Radiologist SUBMITS ChangeRequest (1 to many); ChangeRequest CONCERNS Patient (0..1). `details` is JSON text that includes the patient's name (`docs/DECISIONS.md`, 30 Nov 2026). The reviewer has no link of its own in the ERD (see the D19 recommendation). |
| `clinician_dashboard` | dashboard_id, last_accessed, user_id | One for each radiologist, including the Head Radiologist. |
| `admin_dashboard` | dashboard_id, pending_registrations, user_id | One for each Head Radiologist. |
| `patient` | patient_id, patient_name, age, gender, created_at, created_by | `created_by` is the ERD's "Radiologist manages Patient". |
| `clinical_record` | patient_id, record_id, symptoms, medical_history, smoking_status, vital_signs, lab_results, recorded_at | Key: `(patient_id, record_id)`. Form fields: D9. Can be edited after saving. |
| `chest_xray` | patient_id, xray_id, image_path, image_format, uploaded_at, processing_status | Key: `(patient_id, xray_id)`. `processing_status` = `VALIDATED` in Phase 1. |
| `diagnosis_history` | patient_id, history_id, examination_date, diagnosis_summary, dashboard_id (optional) | Key: `(patient_id, history_id)`. `dashboard_id` is the ERD's MONITORS (AdminDashboard 0..1 to many). Only the diagnoses a radiologist makes for a patient, and nothing else. It is not the activity log, which has its own table. |

Deletes are hard deletes. The `PT-...` and `XR-...` IDs come from each record's UUID, and X-ray requests keep the X-ray's UUID in `details` (`docs/DECISIONS.md`, 30 Nov 2026). Some other designed details have no place in the ERD. Ask about them when building the feature, and only if they cannot work without extra storage (D19).

The Phase 1 patient History tab shows clinical records and X-ray uploads, read from `clinical_record` and `chest_xray`.

There is no table for Assistant chats, because chats are not saved.

## API

REST over HTTPS, JSON. Every protected route checks role, ownership and permission on the server.

| Area | Endpoints | Who |
| --- | --- | --- |
| Auth | `POST /auth/register`, `/auth/login`, `/auth/logout`, `/auth/refresh`, `/auth/forgot-password`, `/auth/reset-password/check`, `/auth/reset-password` | Public |
| Me | `GET /users/me`, `PATCH /users/me` (name and phone), `POST /users/me/password` | Signed in |
| Registrations | `GET /admin/registrations?status=`, `POST /admin/registrations/{id}/approve`, `/reject` | Head |
| Radiologists | `GET /admin/radiologists?status=&search=`, `GET /admin/radiologists/{id}`, `POST .../suspend`, `.../reactivate`, `PUT .../permissions` (the details include the current ones) | Head |
| Change requests | `GET /admin/change-requests?status=`, `GET /admin/change-requests/{id}`, `POST .../approve`, `.../reject` | Head |
| Activity | `GET /admin/activity?user=&action=&from=&to=&page=`, `GET /admin/activity/options`, `GET /admin/activity/export.csv` | Head |
| Dashboards | `GET /dashboard` (role-aware), `POST /dashboard/visit` ("Last active") | Signed in |
| Patients | `POST /patients`, `GET /patients?search=&sort=&page=`, `GET /patients/{id}`, `PATCH /patients/{id}` (Head only), `DELETE /patients/{id}` (Head only), `POST /patients/{id}/update-request`, `POST /patients/{id}/delete-request`, `GET /patients/{id}/history` | Owner or Head |
| Clinical records | `POST /patients/{id}/clinical-records`, `GET /patients/{id}/clinical-records`, `GET /clinical-records/{id}`, `PATCH /clinical-records/{id}` | Owner or Head |
| Chest X-rays | `POST /patients/{id}/xrays` (multipart), `GET /patients/{id}/xrays`, `GET /xrays/{id}`, `GET /xrays/{id}/image`, `POST /xrays/{id}/delete-request`, `DELETE /xrays/{id}` (Head only) | Owner or Head |
| Assistant | `POST /assistant/messages` (message + this session's last few turns) | Signed in |

## Build order

The user changed this order on 30 Nov 2026: after F8 come F14, F15 and the parts of F16 that do not need F9 to F13. The rest follows the table (`docs/DECISIONS.md`).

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
K1 and D4 are decided. Needs the Supabase connection string in `.env`.
- [x] Repository layout from `docs/CONVENTIONS.md`; `README.md` with install and run commands.
- [x] Supabase database connected, `.env.example`, settings loaded from `.env`.
- [x] Alembic set up; the migrations (one file per table) create the tables above.
- [x] Plain CSS set up: design tokens and `mc-*` classes in `frontend/src/styles/`, fonts loaded, base layout renders. No Tailwind or other CSS framework, and no Docker.
- [x] The dummy Head Radiologist is in the database, with their details read from `.env`.
- [x] The project has no test files, test scripts, test dependencies or test runner setup.

**Claude Code verifies:** follows `README.md` in a clean copy outside the repository; calls `GET /health`; checks the tables and the dummy Head Radiologist in Supabase; opens the sign-in page with Playwright and compares a screenshot with AU-01.

## F1 Sign in, sign out, sessions, role routing
UC-01, SFR-002. Screens: GL-01, AU-01 to AU-07, GL-02, GL-03, GL-04, GL-12, GL-05. The rejection and suspension reason is `Radiologist.statusReason` (SRDS V2); for a suspension it also holds the date (`docs/DECISIONS.md`).
- [x] Sign in with email and password; field errors (AU-02) and one combined wrong-credentials message (AU-03).
- [x] `PENDING`, `REJECTED` (with reason) and `SUSPENDED` (with date) accounts are refused with AU-04, AU-05, AU-06.
- [x] Radiologist lands on RD-01; Head Radiologist lands on AD-01, with the Administration section in the sidebar.
- [x] Signed-out users who open a protected URL go to sign-in, then back to that URL.
- [x] A Radiologist opening an admin URL sees GL-05 and the API returns 403.
- [x] Sign out asks first (GL-03) and clears the session. After 28 idle minutes GL-12 warns the user, and after 30 they are signed out (GL-04).
- [x] A suspended user's current session stops working.
- [x] Sign-in and sign-out are not written to the activity log or `DiagnosisHistory`.

**Claude Code verifies:**
- **API:** each account status, wrong password, token refresh and expiry, and 401/403 on protected routes; signing in and out writes nothing to `diagnosis_history` or the activity log.
- **Playwright:** signs in as each role and lands on the right dashboard; signs out; enters a wrong password (one neutral error); tries pending, rejected and suspended accounts (the matching message each time); opens a protected URL while signed out, then returns to it after sign-in; opens an admin URL as a Radiologist (Access denied); checks the idle warning and timeout; compares every screen and state with its PNG.

## F2 Registration
UC-02, SFR-001. Screens: AU-08 to AU-11, plus the licence number field.
- [x] Register with full name, work email, licence number, password, confirm password.
- [x] Password card ticks each rule; strength meter; mismatch and missing-field errors (AU-09).
- [x] An existing email shows AU-10 with links to sign in and forgot password.
- [x] Success shows AU-11; the account is `PENDING` and appears in the Head's registrations (from the API; F4 adds the screen).

**Claude Code verifies:**
- **API:** valid registration, missing fields, duplicate email, and each password rule.
- **Playwright:** registers a radiologist (AU-11), tries to sign in (AU-04), and tries the same email again (AU-10); checks the password card and errors; compares each screen with its PNG, allowing for the approved licence number field.

## F3 Password recovery and change password
SFR-003. Screens: AU-12 to AU-17, AC-01 (password card), AC-03, AC-05. Email: Gmail SMTP (D3).
- [x] Users reset their own password by email, without Head Radiologist approval.
- [x] Forgot password always shows the neutral AU-13 message.
- [x] Reset link is single-use and expires; expired or used links show AU-16; success shows AU-17.
- [x] Change password in My profile checks the current password and the rules.

**Claude Code verifies:**
- **API:** unknown email (same response), expired and reused links, and change-password errors. A temporary stand-in outside the repository replaces the email sender.
- **Playwright:** requests a reset, opens the link, sets a new password and signs in with it; opens the same link again (AU-16); changes the password in My profile; compares each screen with its PNG.

## F4 Registrations (Head Radiologist)
UC-04, SFR-017. Screens: AD-03, AD-04, AD-05, AD-06, AD-07, AD-08.
- [x] Pending, Approved and Rejected tabs.
- [x] Approve (AD-06): account becomes `APPROVED` with the default permissions, including the Assistant; email sent (D3).
- [x] Reject (AD-07) needs a reason; the reason appears on the applicant's AU-05.
- [x] A rejected request can be approved later.
- [x] Each decision is written to the activity log. The pending count updates in the API, the sidebar, the Pending tab and the dashboard.

**Claude Code verifies:**
- **API:** approve and reject, reason required, and a Radiologist gets 403.
- **Playwright:** registers a user, approves them as Head and signs in as them; registers another, rejects them with a reason and checks that sign-in shows it; checks the dashboard counts; compares each screen with its PNG.

## F5 Radiologists, suspend, reactivate
UC-04, SFR-018. Screens: AD-09, AD-10, AD-11, AD-12, AD-13, AD-16, AD-28, AD-29.
- [x] List with search and status filter; detail page with account, counts, permissions and recent activity.
- [x] Suspend needs a reason, signs the user out at once, keeps their data.
- [x] Reactivate restores access with the previous permissions.
- [x] A failed update shows AD-16 and keeps the previous status.

**Claude Code verifies:**
- **API:** suspend and reactivate, reason required, a suspended user's token is rejected, search and filters, and a Radiologist gets 403.
- **Playwright:** suspends a radiologist who is signed in in another browser session (their next action sends them to sign-in, and they cannot sign in again); reactivates them (they can sign in, with the same permissions); forces a failed update (AD-16); compares each screen with its PNG.

## F6 Permissions
UC-04, SFR-018, AccessControl. Screens: AD-14, AD-15.
- [x] AD-14 shows the permissions grouped as designed (Patients, Clinical records, Chest X-rays, Assistant).
- [x] The Assistant is on by default, and the Head can turn it off for one radiologist.
- [ ] Saving changes them for that radiologist from their next request; the UI hides actions they lose.
- [ ] The backend refuses any action whose permission is off (403).

For features not built yet, check that permission when its feature is built, and then tick the last two boxes. So far, the API check covers the dashboard and its patient, clinical record and X-ray data. The sidebar hides Patients, and the dashboard hides Add patient and the cards the radiologist cannot view.

**Claude Code verifies:**
- **API:** each available permission (on = allowed, off = 403), and a Radiologist cannot change permissions (403).
- **Playwright:** checks that the Assistant permission is on by default; turns permissions off for one radiologist and checks that the matching actions disappear for them but not for others; compares each screen with its PNG. When F12 is built, this includes "Upload chest X-rays": the button is gone and a direct API call gets 403.

## F7 Activity log
SFR-019, SFR-022. Screens: AD-23, AD-24. Stored in `activity_log` (D5, `ActivityLog` in SRDS V2).
- [x] Logged actions, and nothing else: added patient, viewed patient, added clinical record, uploaded chest X-ray, viewed chest X-ray, sent change request (patient or X-ray), the Head Radiologist's decisions on those requests, the Head Radiologist's account decisions (approved or rejected registration, suspended or reactivated account, changed permissions), and the Head Radiologist's direct patient edits and deletions.
- [x] Sign-in, sign-out, sending a registration, and users changing their own profile or password are not logged, and "Signed in" is left out of AD-11 and AD-23. The log is not stored in `DiagnosisHistory`.
- [x] Read-only table, filters by radiologist, action and date, paging, Export CSV.
- [x] Empty and no-results states.

Check each logged action when its feature is built (F9 to F13), and then tick the first box. All of them were checked by F13 (6 Dec 2026).

**Claude Code verifies:**
- **API:** each available logged action appears once; sign-in, sign-out, sending a registration, and users changing their own profile or password never appear; filters, paging and CSV export work; a Radiologist gets 403.
- **Playwright:** performs the available logged actions as a radiologist, then filters the log by that radiologist as Head and finds them; approves and rejects change requests as Head and finds both decisions (once F10 is built); checks the empty and no-results states; compares each screen with its PNG, leaving out any sign-in or account entries shown in the design.

## F8 Dashboards
SFR-020, ClinicianDashboard, AdminDashboard. Screens: RD-01, RD-02, AD-01, AD-02.
- [x] RD-01: my patients, chest X-rays and clinical records this week, pending change requests, recent patients, my change requests, recent X-rays. RD-02 when empty.
- [x] AD-01: pending registrations, pending change requests, active radiologists (with suspended count), added this week; waiting-for-decision queue; recent additions by radiologists; radiologist list. AD-02 when nothing is pending.
- [x] Numbers come from the API and match the database.

Check each count again when the feature that supplies it is built. So far, the patient, clinical record, X-ray and change request numbers and lists have only been checked with temporary records.

**Claude Code verifies:**
- **API:** the available counts for each role match the database; signed-out users get 401; a Radiologist never receives the Head's data.
- **Playwright:** checks that the dashboard numbers match the API; checks the empty states (RD-02, AD-02); compares each screen with its PNG.

## F9 Patients: add, list, search, view
UC-05, SFR-004. Screens: PT-01 to PT-09, PT-15, PT-16, PT-17 to PT-19 (Head edit/delete).
- [x] Add patient with name, age (0 to 120), gender; errors as PT-05; patient code generated.
- [x] Possible duplicate warning (PT-06) with "Open existing patient" and "Save anyway".
- [x] List with search by name or patient ID, sort and paging; Radiologists see only their own; Head sees all with "Added by".
- [x] Patient detail with Overview, Clinical records, Chest X-rays and History tabs.
- [x] Opening another radiologist's patient shows Access denied (API 403); an unknown ID shows PT-09.
- [x] The Head Radiologist can edit and delete directly (PT-17 to PT-19). Deletion is a hard delete, which also deletes the patient's clinical records, chest X-rays and diagnoses. These direct edits and deletions are logged, as PT-17 and PT-18 say (`docs/DECISIONS.md`, 6 Dec 2026).

**Claude Code verifies:**
- **API:** Radiologist A cannot open Radiologist B's patient (403), and the Head can open both; signed-out users get 401; a Radiologist cannot edit or delete directly (403); validation, duplicate detection, search, sort and paging work; a hard delete also removes everything listed above.
- **Playwright:** adds a patient as Radiologist A, searches as Radiologist B (not found), and finds it as Head with A's name in "Added by"; checks the duplicate warning, including "Save anyway"; checks the patient tabs; edits and deletes a patient as Head; compares each screen and state with its PNG.

## F10 Patient and X-ray change requests
UC-05 (team approval rule). Screens: PT-10 to PT-14, XR-16, AD-17 to AD-22. Patient requests are stored in `change_request` (SRDS V2, sequence 5.4.5). X-ray requests and the reviewer: D19.
- [x] Radiologist "Request update" (PT-10) sends the changed fields; "Request deletion" (PT-11) and X-ray deletion (XR-16) need a reason. X-ray deletion requests are built with F13 (`docs/DECISIONS.md`, 6 Dec 2026).
- [x] While pending, the patient page shows PT-13 and update/delete are disabled.
- [x] Head sees requests in AD-17; detail (AD-19) shows old and new values or what will be removed.
- [x] Approve applies the change (or hard-deletes the record); reject needs a reason, shown on PT-14.
- [x] Radiologists cannot change a patient directly through the API (403).
- [x] The three request permissions are off by default (`docs/DECISIONS.md`, 2 Dec 2026). With one off, the API refuses that request (403), and the page hides or disables the button and says "This action is not enabled for your account."

Check the X-ray deletion flow when F12 and F13 are built.

**Claude Code verifies:**
- **API:** requesting, approving and rejecting a patient update, patient deletion and X-ray deletion; a second request while one is pending is refused; a Radiologist cannot update or delete directly (403), request changes to another radiologist's patient (403), or approve or reject requests (403).
- **Playwright:** requests an age change as a radiologist, approves it as Head and checks the new age; requests a deletion, rejects it with a reason and checks that the radiologist sees it; approves a deletion and checks that the record is gone; compares each screen and state with its PNG.

## F11 Clinical records
UC-06, SFR-005. Screens: CL-01 to CL-06. Depends on: D9, D10, D21.
- [x] Add a record with symptoms, vital signs with units, smoking status, labs, medical history, as CL-03.
- [x] Out-of-range or wrongly formatted values show CL-04 with the allowed range.
- [x] Records list by date (CL-01), detail panel (CL-06), toast on save (CL-05).
- [x] Saved records can be edited, with the same validation as adding one (screen and permission: D21). The CL-01 "cannot be edited" text is left out. There is no separate delete option.

**Claude Code verifies:**
- **API:** validation of each field when adding and editing; saved edits appear when the record is read again; for adding, viewing and editing, another radiologist gets 403 and signed-out users get 401; there is no delete route.
- **Playwright:** enters a temperature of 60 °C (error), fixes it, saves, opens the record, edits it and checks the new value; checks the list, empty state and toast; compares each screen and state with its PNG.

## F12 Chest X-ray upload and validation
UC-07, SFR-006. Screens: XR-03 to XR-11. Depends on: D2.
- [x] Drop zone and file picker show the accepted formats and limits.
- [x] Upload progress with Cancel (XR-04), then validation steps (XR-05).
- [x] Rejections with the exact value found and the rule: unsupported format (XR-06), too large (XR-07), damaged (XR-08), resolution too low (XR-09). Upload failure keeps nothing (XR-10).
- [x] Backend checks: the user owns the patient and has the permission; extension and real file type (magic bytes) agree; size; decodes fully; minimum resolution; any further checks agreed in D2.
- [x] Valid files are stored with a random name outside the web root, `processing_status = VALIDATED`, toast XR-11, logged.

**Claude Code verifies** (with X-ray images generated in a temporary folder outside the repository, deleted afterwards and never committed):
- **API:** a valid upload and every rejection rule, with the problem named each time; a failed upload keeps nothing; storage paths cannot be guessed; uploads to another radiologist's patient or with the permission off get 403, and signed-out users get 401.
- **Playwright:** uploads a valid image and one for each rejection; checks progress, Cancel and the validation steps; compares each screen and state with its PNG.

## F13 Chest X-ray list and viewer
UC-07, SFR-008. Screens: XR-01, XR-02, XR-12, XR-13.
- [x] Patient tab lists X-rays with thumbnail, date, file name and status; empty state.
- [x] Viewer on the dark background with zoom in, zoom out, fit and full screen; details and validation checks panel.
- [x] Image is served only to the owner or Head; load failure shows XR-13 with Retry.
- [x] Request chest X-ray deletion (XR-16) with a reason, and the Head's approval or rejection on the Change requests page, as for patients (moved from F10, `docs/DECISIONS.md`, 6 Dec 2026). With "Request chest X-ray deletions" off, the API refuses (403) and the button is disabled with a line saying so.

**Claude Code verifies** (with generated images, as in F12):
- **API:** the owner and Head can open the image, another radiologist gets 403, and signed-out users get 401.
- **Playwright:** opens an X-ray and checks zoom in, zoom out, fit and full screen; opens the image URL in another radiologist's session (refused); forces a load failure and retries (XR-13); checks the empty state; compares each screen and state with its PNG, except for the placeholder image.

## F14 My profile
SFR-003. Screens: AC-01 to AC-05.
- [x] Shows name, email, role, member since, last active and status. Users can change their name and phone number, but not their email (`docs/DECISIONS.md`, 30 Nov 2026).
- [x] Change password card as in F3.

**Claude Code verifies:**
- **API:** email and role cannot be changed through `PATCH /users/me`; name and phone follow `docs/DECISIONS.md`; signed-out users get 401.
- **Playwright:** changes the password and signs in with the new one; checks name and phone as decided in `docs/DECISIONS.md`; compares each screen and state with its PNG.

## F15 Assistant (chatbot)
Team decision. Screens: CH-01 to CH-07. Provider: Groq. Purpose and limits: `docs/DECISIONS.md` (30 Nov 2026).
- [x] Round teal button bottom-right on every signed-in page, none on auth pages; opens the solid teal chat box as designed.
- [x] Intro with example questions (CH-03), typing indicator with Send disabled (CH-04).
- [x] System prompt describes MCDSS, the user's role, their permissions and what is not available yet. MCDSS never adds patient data, and messages with a patient, X-ray or record ID are not sent. Other details a user types cannot be reliably detected (`docs/DECISIONS.md`).
- [ ] Real replies checked with the Groq key, and the designed example questions put back when F9 to F13 are built.
- [x] Diagnosis or off-topic questions get a polite refusal (CH-05); provider errors show CH-06; over 500 characters shows CH-07.
- [x] Key only on the server; per-user rate limit; nothing stored after sign-out.

**Claude Code verifies** (a temporary stand-in outside the repository replaces the LLM; the report says that real replies were not checked):
- **API:** normal reply, provider error, message too long and rate limit; the prompt contains the role and no patient data; signed-out users get 401, and users with the Assistant turned off get 403.
- **Playwright:** asks "How do I upload a chest X-ray?" and "Does this X-ray show pneumonia?", and checks how the reply and the refusal are shown; checks that the conversation is gone after signing out and in; compares each chat state with its PNG.

## F16 Global states and error pages
NFR 4.1, 4.2. Screens: GL-01, GL-06 to GL-11, GL-13.
- [x] Splash while the session is checked; progress bar, then "Still loading" after 10 seconds.
- [x] The GL-13 loader with the patient's name (with F9).
- [x] Offline banner with Retry, then "Back online". Failed saves keep their message in the form or dialog (`docs/DECISIONS.md`).
- [x] Unsaved-changes dialog on every form (after F9 to F13). The page forms decided on 6 Dec 2026 (`docs/DECISIONS.md`).
- [x] 404, Access denied and Server error pages as designed (large teal icon on white).
- [x] Final check that every screen works on both desktop and mobile and follows the phone boards (m-sign-in, m-dashboard, m-patients). Each feature already does this for its own screens.

**Claude Code verifies** with Playwright: opens a wrong URL; edits a form and navigates away; turns the network off and on; forces slow loading, a failed save (message in the form) and a server error; checks every screen at the mobile sizes; compares each screen and state with its PNG. It also checks that the matching API errors return the right status and message.

## F17 Hardening, demo data, deployment dry run
NFR 4.2, 4.3.
- [ ] HTTPS in the deployed setup; secure headers; CORS limited to the frontend origin.
- [x] Demo seed: one Head, three radiologists (one pending, one suspended), patients, records, X-rays, requests. X-ray images are uploaded through the app and never committed.
- [x] Claude Code has verified every feature again, from F0 to F16; no file over about 250 lines.
- [x] The repository has no test files, fixtures, test scripts, test dependencies, test runner setup, screenshots or test images.
- [x] A written demo script (`docs/DEMO.md`) that walks UC-01, UC-02, UC-04, UC-05, UC-06 and UC-07 for the evaluation.
- [ ] Deployment target agreed with the user (ask) and a dry run done.

**Claude Code verifies:** repeats the checks for F0 to F16, including access-denied cases and comparing every screen with its PNG; runs the demo script from start to finish on the deployed build with Playwright; checks HTTPS, secure headers and CORS; confirms that nothing related to testing is in the repository.
