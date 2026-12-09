# MCDSS progress log

Claude Code updates this file at the end of every prompt that changes code or docs. Anyone starting a new session pulls the repository and reads it first.

The team works one person at a time. This file is committed together with the code it describes, so after `git pull` the next person (and their Claude Code) continues exactly where the last one stopped.

- Newest entry goes **at the top** of the log.
- Keep each entry short and factual. Link files and summarise what was verified; do not paste code.
- The status table below is kept current (update it in the same edit).

## Current status

| # | Phase 1 feature (see docs/PHASE-1-PLAN.md) | Status | Last touched |
| --- | --- | --- | --- |
| F0 | Project setup and tooling | Done | 2026-11-29 |
| F1 | Sign in, sign out, sessions, role routing | Done; stricter email rule (9 Dec) | 2026-12-09 |
| F2 | Registration and account states | Done; name and email rules, checks on leaving a field (9 Dec) | 2026-12-09 |
| F3 | Password recovery and change password | Done; same password refused on change (9 Dec) | 2026-12-09 |
| F4 | Head Radiologist: registrations | Done | 2026-11-29 |
| F5 | Head Radiologist: radiologists, suspend, reactivate | Done | 2026-11-29 |
| F6 | Head Radiologist: permissions | Done; every permission checked (F17 access check and live site) | 2026-12-07 |
| F7 | Activity log | Done; every logged action checked by F13 | 2026-12-06 |
| F8 | Dashboards (Radiologist and Head) | Built; approval banner shows once (2 Dec); check each count and list with its feature (F9 to F13) | 2026-12-02 |
| F9 | Patients: add, list, search, view | Done; name rule, Add patient without permission (9 Dec) | 2026-12-09 |
| F10 | Patient change requests and Head approval | Done; reasons need words (9 Dec) | 2026-12-09 |
| F11 | Clinical records | Done; text fields need words (9 Dec) | 2026-12-09 |
| F12 | Chest X-ray upload and validation | Done; no GL-08 after a finished upload (9 Dec) | 2026-12-09 |
| F13 | Chest X-ray list and viewer | Done | 2026-12-06 |
| F14 | My profile | Done; name rule (9 Dec) | 2026-12-09 |
| F15 | Assistant (chatbot) | Done; designed example questions and refusal back (9 Dec) | 2026-12-09 |
| F16 | Global states and error pages | Done; GL-08 dialog and final desktop and phone check of every screen (6 Dec) | 2026-12-06 |
| F17 | Hardening, seed data, deployment dry run | Done; demo script passed on localhost (9 Dec), demo database reset; live site cannot send email | 2026-12-09 |

Status values: Not started, In progress, Blocked (say on what), Done (all acceptance criteria met and verified by Claude Code).

## Open questions waiting for the team

List anything Claude Code asked that has not been answered yet. Remove it once the answer is in `docs/DECISIONS.md`.

- **Supabase email codes and X-ray storage:** registration and chest X-ray uploads need `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in `.env` (Project Settings > API Keys > Secret keys), and in Supabase the code length 6 and expiry 600 seconds. Until then, sending a registration shows "The code could not be sent".
- **Groq:** a key is in this computer's `.env`, but it was pasted in the chat, so it needs replacing. Also turn on Zero Data Retention. Real replies work from Pakistan (checked 2 Dec). The account allows 8,000 tokens a minute and 1,000 requests a day, which is about 5 messages a minute for everyone together. Everyone needs their own key in `.env`.
- **Wrap-up checks:** most were done on 2 Dec. The phone and Edge flows were stopped at the user's request; see the 2026-12-02 entry.
- **Number cards on phones (optional, does not block F9):** when an odd number of them fits in two columns, such as 3 with one permission off, there is an empty space beside the last one. This comes from the design's own card grid. Keep it (recommended), or make the last card wider?
- **Permission changes:** did someone on the team make the two changes on 30 Nov at 00:39? If not, check the radiologists' permissions. Also, can the old test server on port 8010 of this computer be stopped?
- Figure 5.3 needs `updateClinicalData()` back in `ClinicalRecord` (SRDS change 6 in `docs/DECISIONS.md`). Editing is built in F11; the diagram still needs the change before the viva.
- Before the viva: figure 5.4.3 needs `recordActivity()` back, pointing to `ActivityLog`, and the UC-04 text needs to allow approving a rejected request. Neither blocks F4.
- The user still needs to confirm that emails arrive in a real inbox (check spam too). The new HTML emails have not been sent for real. On the live site they cannot be sent at all (Render's free plan blocks email; left as it is, 9 Dec): Render Starter or an email service would fix it if the live site is needed.
- **Demo database (Talal, 9 Dec):** chest X-rays are uploaded for Ayesha Khan, Muhammad Imran and Saima Bibi. Talal keeps the extra data added on 9 Dec (radiologist Pakiza Hassan Khan, her patient with a record and an X-ray, a Head record on Imran Shah). After the internal, remove the stray X-ray XR-65756 on Tariq Mehmood: the Head first decides his waiting age request (the demo uses it), then Dr Sana Malik requests the X-ray's deletion and the Head approves. Talal's `.env` points at the demo database; the old one is `C:\Users\Talal\mcdss-dev.env`.
- Everyone needs their own `JWT_SECRET` in `.env`, or the API will not start (see `.env.example`).
- Other open decisions in `docs/DECISIONS.md` are asked when their feature is built.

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

### 2026-12-09 · Talal Ahmed Tarar · Wrap-up

**Asked:** wrap up the session (F15 example questions, F12 upload dialog fix, demo X-rays).
**Done:** status table and open questions updated; no code changed in this step.
**Verified by Claude Code:** Playwright with touch at 320, 360, 390, 430 and 768 px, sideways 667x375, 844x390 and 932x430, and 1024, 1280 and 1440 px. The Assistant intro on localhost (demo database, nothing sent or logged), as Dr Sana Malik and the Head Radiologist: the designed text, the right third question for each role, chat box inside the screen, no sideways scrolling, no script errors (22 of 22; screenshots match `ch02-assistant`). The upload page on a second copy with the development database: chosen file shown without sideways scrolling, then a finished upload went to the Chest X-rays tab with the toast and no GL-08 (11 of 11); the test patient was deleted afterwards. A greyed Upload button in one screenshot was its 120 ms colour fade, not a fault. API checks for both changes are in the entries below. Repository: largest changed file 97 lines; no test files, fixtures, test setup or screenshots; the only images outside `docs/` are the logos; nothing outside Phase 1.
**Decisions:** keep the extra demo data; remove XR-65756 only after the internal (Talal, 9 Dec).
**Plan check:** every box in `docs/PHASE-1-PLAN.md` is ticked.
**Git:** committed and pushed to main: `Add wrap-up notes`.
**Next:** the internal on 10 Dec (localhost, `docs/DEMO.md`); keep one more NIH image for the live UC-07 upload. After it: remove XR-65756, replace the Groq key, SRDS updates before the viva.

### 2026-12-09 · Talal Ahmed Tarar · F12 upload dialog fix

**Asked:** after uploading a chest X-ray, "Leave without saving?" (GL-08) appeared; Stay left "Checking size and resolution" spinning, although the X-ray was saved. Check the demo uploads too.
**Done:**
- Cause: the guard was released only when the page redrew after "all bytes sent". When the browser reports that together with the server's reply, the page moved on first, so GL-08 asked, and Stay kept the finished upload's spinner. `useUnsavedChanges()` now returns a function that releases the guard at once (`components/layout/UnsavedChanges.jsx`); the upload form calls it before moving on (`chest-xrays/UploadForm.jsx`). GL-08 still asks for a chosen file not yet uploaded, while it is being sent, and after a failed upload (`docs/DECISIONS.md`, 6 Dec).
- Demo database: X-rays checked on Ayesha Khan, Muhammad Imran and Saima Bibi (uploaded by Dr Sana Malik), plus one on Tariq Mehmood (12:22) and one on Pakiza Hassan Khan's patient. Talal keeps the extra data.
**Verified by Claude Code:** on a second copy of the app on other ports with the development database (the demo data was not touched): the bug did not show in normal or throttled uploads, and showed every time when the browser was made to report "all sent" together with the reply (dialog, then the spinner after Stay, as Talal saw). After the fix: 7 uploads (normal, throttled and "together") went straight to the Chest X-rays tab with the toast. At 1280 and 390 px: a chosen file asks on Back and Stay keeps it; leaving while sending asks; a finished upload does not ask; Add patient with a name typed still asks; no script errors. Build passes. The test patient and its X-rays were deleted from the development database afterwards.
**Decisions:** none.
**Plan check:** no boxes changed.
**Git:** committed and pushed to main: `Release upload guard before leaving after save`.
**Next:** commit; optionally download a fourth image for the live UC-07 upload.

### 2026-12-09 · Talal Ahmed Tarar · F15 example questions

**Asked:** put back the Assistant's designed example questions; Talal chose option 1 for the Head Radiologist.
**Done:**
- CH-03 intro and examples as designed (`features/assistant/Introduction.jsx`). The Head Radiologist sees the first two designed questions, then "How do I review a change request?".
- CH-05 diagnosis refusal as designed (`services/assistant_service.py`).
- `docs/DECISIONS.md` (Assistant, 30 Nov) updated with the new wording.
**Verified by Claude Code:** Playwright on localhost (demo database; the Assistant writes nothing to it) as Dr Sana Malik and the Head Radiologist at 1280, 390 and 320 px: intro and the three examples match `ch02-assistant` for the radiologist, the Head sees the review question, no sideways scrolling, no script errors. Real Groq replies at 1280 px: "Which image files are accepted?" answered "PNG or JPEG"; the Head's "How do I review a change request?" got five steps; "Does this X-ray show pneumonia?" showed the designed CH-05 refusal (compared with `ac02-account-states`). The API returns 401 when signed out. Build passes. Not checked: 403 with the Assistant off, because no demo radiologist has it off and turning it off would write to the demo activity log (that code did not change).
**Decisions:** Head Radiologist examples, option 1 (Talal, 9 Dec; `docs/DECISIONS.md`).
**Plan check:** the last F15 box is ticked; every box in the plan is now ticked.
**Git:** committed and pushed to main: `Restore designed Assistant example questions`.
**Next:** upload anonymised chest X-rays on localhost for Ayesha Khan, Muhammad Imran and Saima Bibi before the internal (10 Dec).

### 2026-12-09 · Talal Ahmed Tarar · Wrap-up

**Asked:** wrap up the session.
**Done:** XR-09 corrected to XR-08 ("Damaged or unreadable") in the comments of `xrayChecks.js` and `xray_checks.py`, in `docs/DECISIONS.md` and in this log. Status table and open questions updated.
**Verified by Claude Code:** Playwright, without writing to the demo database (no patient pages opened, no permissions changed), at 320, 360, 390, 430 and 768 px, sideways 667x375, 844x390 and 932x430, and 1024, 1280 and 1440 px: registration errors on leaving a field, sign-in email error, Add patient name error, My profile name and same-password errors, clinical record words error, fake .png upload, and the suspend dialog's words error: 77 of 77, with no sideways scrolling and no script errors. The first suspend run failed on a wrong locator in the script; fixed and run again. Screenshots compared with AU-09, XR-08 (`xr02-upload-states`), AC-01 and AD-12: they match. Demo data afterwards: 4 accounts, 9 patients, 8 records, 3 requests, 27 log entries, Hamza suspended. Repository: largest changed file 175 lines; no test files, fixtures, test setup or screenshots; no X-ray images (the only PNGs outside `docs/` are the two logo icons in `frontend/public/`); nothing outside Phase 1. The API checks were done earlier today (see the entries below). Not checked at every size: the patient deletion dialog and Add patient without permission (checked at 1280 and 390 px only, since repeating them would write to the demo log).
**Decisions:** none new.
**Plan check:** every box ticked except F15 (example questions), which is still open.
**Git:** committed and pushed to main: `Fix XR-08 reference and add wrap-up notes`.
**Next:** upload anonymised chest X-rays on localhost before the internal (10 Dec); then F15 example questions.

### 2026-12-09 · Talal Ahmed Tarar · Full walkthrough on localhost

**Asked:** a full walkthrough check on localhost. Talal chose: skip the steps that send emails, ask the Assistant one real question, then reset the demo database to the clean seed. Then fix the three issues found.
**Done:**
- A non-image named .png or .jpg is now shown as damaged (XR-08) instead of "This is a .png file. Chest X-rays must be PNG or JPEG." (`chest-xrays/xrayChecks.js`, `services/xray_checks.py`).
- Add patient opened from a link without "Add patients" shows Access denied with "Adding patients is not enabled for your account.", as the upload page does (`patients/AddPatientPage.jsx`).
- `docs/DEMO.md` now runs on localhost with the demo database, says the History tab shows "Record changed" (both steps are in the Activity log), and notes that pages take 1 to 3 seconds.
- Demo database reset to the clean seed state: radiologists, patients, records, requests, permissions and the whole activity log removed (only the Head Radiologist and the fixed access-control list kept), then `seed_demo` run. Result as on 7 Dec: 1 Head, 3 radiologists (active, pending, suspended), 9 patients, 8 records, 3 requests, 27 log entries, no X-rays, all of Dr Sana Malik's permissions on. Storage was already empty.
**Verified by Claude Code:** `docs/DEMO.md` with Playwright on localhost (desktop): UC-01 sign-in states and dashboard; UC-02 up to sending the code; UC-04 registration review, radiologist page, upload permission off and on (button and page), reactivate, sign in, suspend with reason, activity log, filter, CSV; UC-05 search, filter, sort, empty fields, duplicate, GL-08 on Open existing patient and on Dashboard, new patient ID, both banners, update request approved and the age changed, Head edit and delete, only own patients; UC-06 temperature 50 refused, record saved, panel, edit, Overview and History; UC-07 too small and non-image refused, upload, viewer tools and image, deletion approved with only that X-ray removed; the Assistant answered "How do I upload a chest X-ray?" through Groq in about 2.4 s and refused the pneumonia question. Phone (390 px), both roles: 13 pages with no sideways scrolling and no script errors. No server errors anywhere. After the fixes: fake .png refused as damaged and .txt as before (API 422 and page, desktop and phone), Add patient off shows Access denied and on shows the form, signed out gets 401. Build passes.
- **Found, not changed:** on 8 Dec at 15:01 (Pakistan time) someone signed in as the Head turned off "Add patients" and "Upload chest X-rays" for Dr Sana Malik in the demo database (most likely a live-site test); the reset put them back. Every API call takes about 0.6 s because the demo database is in Seoul (the development one is in Tokyo), so the radiologist dashboard takes 5 to 7 seconds to appear. Script mistakes (wrong locators, typing within 50 ms of closing GL-08) were fixed in the script, not the app.
- Not checked: emails (registration code, approve, reject, forgot password), as Talal chose.
**Decisions:** two message fixes (`docs/DECISIONS.md`, 9 Dec); the demo database reset (Talal).
**Plan check:** no plan boxes changed; F15 example questions still open.
**Git:** committed and pushed to main: `Fix walkthrough issues and point demo at localhost`.
**Next:** upload anonymised chest X-rays on localhost for Ayesha Khan, Muhammad Imran and Saima Bibi before the internal.

### 2026-12-09 · Talal Ahmed Tarar · Remaining form rules

**Asked:** check the other forms for missing constraints; then the two fixes below, and update the notes file in Talal's Downloads folder.
**Done:**
- Every reason box (suspend, reject registration, reject change request, request deletion of a patient or X-ray, request update) and the clinical record's Presenting symptoms, Other results and Medical history need at least 2 letters (`check_words()` in `schemas/fields.py`, used by `schemas/reason.py` and `schemas/clinical_record.py`; `getWordsError()` and `getReasonError()` in `lib/validators.js`). The reason dialogs now show the message they are given (`RequiredReason` takes `error`).
- Change password refuses the current password as the new one (`password_service.change_password`, `ChangePasswordCard.jsx`).
- The email rule in `lib/validators.js` is written as two strings so no line is over 100 characters; same results.
- Audit: the other forms were already checked on both sides with the same messages (listed in `docs/DECISIONS.md`, 9 Dec).
- `C:\Users\Talal\Downloads\MCDSS-remaining-work-and-testing.txt` rewritten with the state as of today.
**Verified by Claude Code:** API on localhost (demo database): "...", "1", "123", "!!", "42" and "7" are refused (422) on suspend, reject registration, reject change request, patient and X-ray deletion requests and request update; numbers-only symptoms and medical history are refused; a good reason gets past the checks (404 for an unknown account); a radiologist rejecting a change request gets 403; signed out gets 401; wrong current password gives WRONG_PASSWORD; the same password gives SAME_PASSWORD. Nothing was saved. Playwright at 1280 px and 390 px: patient deletion dialog, clinical record form, Change password (on leave and on save) and the suspend dialog show the new messages; symptoms with words pass; no script errors. Sign-in works after the email rule was rewritten. Build passes. Not opened in the browser: reject registration, reject change request, X-ray deletion and Request update (same checks; their API calls passed).
**Decisions:** words rule and same-password rule (`docs/DECISIONS.md`, 9 Dec).
**Plan check:** no plan boxes changed; F15 example questions still open.
**Git:** committed and pushed to main: `Require words in reasons and refuse same password`.
**Next:** upload anonymised chest X-rays on localhost for the internal (10 Dec).

### 2026-12-09 · Talal Ahmed Tarar · Form rules before the internal

**Asked:** fix the issues found before the internal (10 Dec): sign-in and registration on the live site, missing name and email checks, different patients on the live site and localhost.
**Done:**
- Name rule for the registration name, My profile name and every patient name form; stricter email rule; each filled-in field is checked when the user leaves it (`lib/validators.js`, `hooks/useForm.js`, `schemas/fields.py`, `schemas/auth.py`, `schemas/patient.py`, `schemas/user.py`). `useForm(values, validate)` now takes the checks, and `submit(send)` uses them. Decisions in `docs/DECISIONS.md` (9 Dec).
- Found, not changed: the live site uses the separate demo database (6 Dec decision), so local accounts do not exist there. The local database has no patients, which is why the local Patients list is empty. Registration on the live site fails after about 22 seconds because Render's free plan blocks outgoing email (live API call checked). The internal runs on localhost instead.
**Verified by Claude Code:** API on localhost: a bad name, a one-letter name and a bad email are refused with the new messages (422) on registration, sign-in, add patient, edit patient, request update and My profile; a good name gets past the checks; signed out gives 401; saving the same profile name gives 200. Playwright at 1280 px and 390 px phone: registration, sign-in, add patient and My profile show the errors when a field is left; fixing a field clears its error; moving through empty fields shows nothing; Send on an empty form shows the designed messages; no script errors. The build passes. Existing data: every account email and name in both databases passes; one test patient on the live site ("Talal Ahmed 0011%%%") does not, and can only be saved again with a valid name. Not checked in the browser: the clinical record, change password and new password forms (same hook, the build passes) and the 403 cases (permissions unchanged).
**Decisions:** name and email rules, checks on leaving a field, live site emails left as they are (`docs/DECISIONS.md`, 9 Dec).
**Plan check:** no plan boxes changed; F15 example questions still open.
**Git:** committed and pushed to main (a853199: Add name and email rules and check fields on leave).
- **Local data for the internal (Talal, 9 Dec):** Talal's local `.env` now points at the demo database (`DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY` from `C:\Users\Talal\mcdss-demo.env`). The old settings are kept in `C:\Users\Talal\mcdss-dev.env`: copy that file over `.env` and restart the API to go back to the development database, which has none of the demo data. `.env` is not committed, so Yahya is not affected. The test patient "Talal Ahmed 0011%%%" (PT-2026-16263) was deleted from the demo database as the Head Radiologist, so the activity log records it. Demo data now: 4 accounts, 9 patients, 8 clinical records, 3 requests, no chest X-rays. The local Patients page shows them (checked with Playwright).
- **Removing demo patients later:** the Head Radiologist can delete any of them in the app (Delete patient on the patient page), which also removes their clinical records and chest X-rays.
**Next:** upload anonymised chest X-rays for the walkthrough (`docs/DEMO.md`, preparation step 2); commit the form rules.

### 2026-12-08 · Talal Ahmed Tarar · F15 note

**Asked:** start a session; F15's designed example questions proposed, then postponed.
**Done:** no code changes. The F15 work and its open question (what the Head Radiologist sees) are noted under "Open questions waiting for the team".
**Verified by Claude Code:** no screens or endpoints to check, because no code changed. Wrap-up checks: only `PROGRESS.md` changed; no test files, test setup, screenshots or X-ray images in the repository (the only PNGs are the logos, design boards and SRDS diagrams).
**Decisions:** none (postponed).
**Plan check:** F15 example questions still open; every other box ticked.
**Git:** committed and pushed to main: `Note postponed F15 example questions`.
**Next:** F15 example questions, after the Head Radiologist question is answered.

### 2026-12-07 · Talal Ahmed Tarar · Wrap-up after the deployment

**Asked:** commit and push, list what is left and what is tested, a notes file for the team, then wrap up.
**Done:**
- Pushed 18e089e. A notes file outside the repository (Talal's Downloads folder) lists the remaining work, what was tested and what was not, and Yahya's setup steps.
- F6: the last two boxes ticked; the permission checks were done for every feature in F17.
- **Action for Yahya before running the project:** `git pull`; in his own `.env` change `VITE_API_URL` to `http://localhost:8000/api` and check `SUPABASE_URL`, `SUPABASE_SECRET_KEY` and `JWT_SECRET`; run `.venv\Scripts\python -m pip install -e .` in `backend/` (Pillow and python-multipart are new). No new migrations or frontend packages. The health check is now `/api/health`.
- **Live site:** pushing does not update https://mcdss.onrender.com; on Render select Manual Deploy, Deploy latest commit.
**Verified by Claude Code:** live `/api/health` ok; the reseeded demo dashboard shows Tariq Mehmood pending and Fatima Noor rejected (live run); no file over 200 lines; no test files, test setup, screenshots or X-ray images in the repository (the only PNGs are logos); scratch scripts, images and screenshots deleted. No screens changed in this session, so no new screen comparison was needed.
**Decisions:** none.
**Plan check:** every box in the plan is ticked except F15's example questions.
**Git:** see the next entry or `git log`.
**Next:** upload anonymised demo X-rays on the live site; replace the Groq key (`.env` and Render); put back F15's example questions; test the real emails and an Assistant reply once on the live site; SRDS updates listed in `docs/DECISIONS.md` before the viva.

### 2026-12-07 · Talal Ahmed Tarar · F17 deployment dry run

**Asked:** deploy to Render step by step, then run the demo script on the live site.
**Done:**
- Render web service `mcdss` (free instance, Singapore, Python 3.12.10 and Node 22.12.0) at https://mcdss.onrender.com, using the demo Supabase project. It is connected as a public Git repository, so it does not redeploy on push: select Manual Deploy, Deploy latest commit (added to `docs/DEMO.md`). Render asked for a card to verify the account; the free instance costs nothing. Its settings are kept outside the repository on Talal's computer, with their own JWT secret.
- `seed_demo.py`: requests are added oldest first, so the dashboard card shows Tariq Mehmood pending and Fatima Noor rejected, as `docs/DEMO.md` says.
- `docs/DEMO.md`: site address, the GL-08 question after Open existing patient, and the manual deploy step.
**Verified by Claude Code:**
- Live site: HTTPS (http redirects with 301), HSTS, CSP and the other headers, CORS allows only the site's own address (another origin gets 400), `/api/health` ok, sign-in page with no script errors.
- `docs/DEMO.md` run with Playwright on the live site: every step passed (UC-01 sign-in states; UC-02 form up to sending the code; UC-04 permission off and on, reactivate, sign in, suspend, activity log and CSV; UC-05 search, empty fields, duplicate, GL-08, banners, update request approved with History, Head edit and delete, only own patients; UC-06 temperature 50 refused and record saved, view and edit; UC-07 too small and non-image refused, upload, viewer tools, X-ray deletion approved with only that X-ray removed). No server errors during the run. The first runs failed on mistakes in the test script; fixed and run again.
- Not checked live (they send real emails or AI calls): the registration code, approving or rejecting a registration, forgot password, and Assistant replies.
- The demo database was then reset to the seed state (1 Head, 3 radiologists, 9 patients, 8 records, 3 requests, 27 log entries, no X-rays). Test images, scripts and screenshots deleted.
**Decisions:** none new (host and demo data as in `docs/DECISIONS.md`, F17).
**Plan check:** F17 all boxes ticked.
**Git:** committed and pushed to main (18e089e: Fix demo request order and update demo notes).
**Next:** before the evaluation, upload anonymised chest X-rays for Ayesha Khan, Muhammad Imran and Saima Bibi on the live site (`docs/DEMO.md`, preparation step 2); replace the Groq key in `.env` and on Render; F15 example questions.

### 2026-12-06 · Talal Ahmed Tarar · F17 steps 1 to 5

**Asked:** commit and push F16, then start F17. Decisions on deployment and demo data (`docs/DECISIONS.md`, Deployment and demo data (F17)), then a go-ahead for steps 1 to 5 including the `/api` address change.
**Done:**
- Security headers on every response (`core/security_headers.py`): content security policy, nosniff, frames denied, referrer and permissions policy, HSTS over HTTPS. CORS still only the frontend's address.
- The API is now under `/api` (`main.py`); FastAPI also serves the built frontend when `frontend/dist` exists (`api/routes/frontend.py`), so Render needs one service. Cookie path `/api/auth`; API docs at `/api/docs`.
- **Action for each team member:** in your own `.env`, change `VITE_API_URL` to `http://localhost:8000/api` (as in `.env.example`), and add `DEMO_PASSWORD` if you will seed the demo database.
- Demo seed `app/scripts/seed_demo.py` with `demo_data.py`: three radiologists (active, suspended, pending), 9 patients, 8 clinical records, one waiting, one rejected and one approved request, through the services so the activity log is filled. Uses the existing Head Radiologist; does nothing on a second run. README has the command.
- `docs/DEMO.md`: demo script for UC-01, 02, 04, 05, 06 and 07 with preparation and fallbacks.
**Verified:**
- Built app served by FastAPI (as on Render): pages and deep links load, `/api/*` unknown gives JSON 404, paths outside the build are not served, assets cached for a year and pages not cached, headers on pages, API and errors, CORS refuses another origin. Browser: 12 of 12 (fonts, sign-in, deep links, refresh, viewer image, upload preview, Assistant, sign-out; no CSP violations or script errors).
- Seed run with temporary names on the development database: accounts, statuses, permissions, patients, records, requests and log entries as intended; second run adds nothing; the three accounts sign in or are refused as designed. All removed afterwards.
- Access check of all 47 endpoints: 79 of 79 (401 signed out, 403 Head-only, 403 not the owner, 403 for each permission off, 200 when allowed).
- Every page signed out, as Radiologist and as Head, desktop and 390 px phone: 47 of 47 on the one-address build and 47 of 47 in development mode. Earlier today the full 11-size screen check and the GL-08 checks passed.
- No file over 200 lines, no new line over 100 characters, no test files, test dependencies, screenshots or test images in the repository.
**Noted:** in Git Bash on Windows, build with `MSYS_NO_PATHCONV=1` or `/api` is rewritten to a Windows path. Render (Linux) is not affected.
- **Demo database set up:** new Supabase project `mcdss-demo` (Seoul, `ap-northeast-2`). Its settings are in `C:\Users\Talal\mcdss-demo.env` on Talal's computer, outside the repository. Checked: connects through the Session pooler, private `chest-xrays` bucket. Migrations, Head Radiologist and `seed_demo` run: 1 Head, 3 radiologists (active, pending, suspended), 9 patients, 8 records, 3 requests. The development database is unchanged.
**Next:** step 6, the Render dry run (Talal creates the service; Claude Code gives the settings one step at a time). Then upload the demo chest X-rays and run `docs/DEMO.md` on the live site.
**Git:** committed and pushed (`9e7eeb3`, then this note).

### 2026-12-06 · Talal Ahmed Tarar · F16 final check

**Asked:** commit and push the unsaved-changes dialog, then do the final F16 check.
**Done:** no code changes. Final check of every screen on desktop and phone.
**Verified:** Playwright with touch, 59 pages and states (signed out, Radiologist, Head Radiologist: every page, form errors, empty search, patient tabs, record panel, upload with a file, viewer, dialogs, permissions panel, request review, phone menu, Assistant), each at 320, 360, 390, 430 and 768 px, sideways 667x375, 844x390 and 932x430, and 1024, 1280 and 1440 px: no sideways page scrolling, nothing outside the window, no script errors. Screenshots compared with m-sign-in, m-dashboard, m-patients, AD-01 and PT-08, with a very long patient name: they match. Test data and files removed; Sana's permissions back as before.
**Noted (as designed, not changed):** the patient tabs scroll sideways on a phone, so "History" is partly hidden until swiped (`.mc-tabs` in the design CSS). Very long names make table columns wrap, which the design's tables also do. A very small test image shows "0.0 MB"; real chest X-rays are at least 1024 x 1024.
**Next:** F17 (hardening, demo seed, deployment dry run), and the F15 example questions.
**Git:** committed and pushed.

### 2026-12-06 · Talal Ahmed Tarar · F16

**Asked:** confirm the push, list what is left, then start F16.
**Done:**
- GL-08 "Leave without saving?" on the page forms Talal chose: Add patient, Edit patient, Request update, Add and Edit clinical record, Upload chest X-ray, My profile details, Change password and Registration (`docs/DECISIONS.md`, Unsaved changes (F16)).
- `App.jsx` now uses React Router's data router (`createBrowserRouter`) so a navigation can be held; the route table in `AppRoutes.jsx` is unchanged. One guard in `components/layout/UnsavedChanges.jsx` shows GL-08 and the browser's own prompt on refresh or closing the tab.
- `hooks/useForm.js` gives `dirty` (values differ from the last saved ones); each form calls `useUnsavedChanges(dirty && !busy)`. The upload page counts a chosen, sending or failed file.
**Verified:** Playwright, 85 of 85, desktop and 390 px phone: for every form, nothing typed leaves without asking; typed back as before does not ask; GL-08 with the designed text; Stay keeps the page and values; Escape is Stay; browser Back asks; refresh shows the browser prompt; Leave without saving goes on; saving, sending a request and a finished upload move on without asking; a refused file does not ask; sign-out shows only GL-03; Cancel links ask; pages without a form never ask; after the router change, signed-out redirect, 404, `/` to the dashboard, Access denied and Back still work. Screenshots match the GL-08 board. Test data, storage files and log rows removed; Sana's permissions back as before.
**Noted:** for a few milliseconds after Leave without saving the old page is still mounted; only an automated test can act in that time.
**Next:** F16 final desktop and phone check of every screen (m-sign-in, m-dashboard, m-patients), then F17.
**Git:** committed and pushed (`52b8665`).

### 2026-12-06 · Talal · F13 Chest X-ray list and viewer

**Asked:** commit F12, then build F13.
**Decisions (Talal):** in `docs/DECISIONS.md`, "Chest X-ray list and viewer (F13), 6 Dec 2026": thumbnails are made by the backend on request (nothing stored), and the Head has no delete button on XR-12. Smaller choices made by Claude Code are listed there too.
**Done:**
- **Backend:**
  - `GET /patients/{id}/chest-xrays` (list, newest first, with file name, size and uploader), `GET .../{xray}` (details, logs "Viewed chest X-ray"), `GET .../{xray}/image` and `.../thumbnail` (480 px JPEG; 16-bit images scaled). All need "View chest X-rays" and the owner or Head (`xray_view_service.py`).
  - `POST .../{xray}/deletion-requests` (XR-16), with "Request chest X-ray deletions"; one waiting request per patient. Approval deletes the row and then the file; an X-ray already gone gives 409 (`change_request_send_service.py`, `change_request_review_service.py`).
  - Deleting a patient now also removes their stored files (`patient_service.py`). `xray_storage.py` gains `load`, `load_start` and `get_sizes`; `core/supabase.py` gains `fetch_supabase` (reply headers).
  - Requests carry `xray_display_id`. No migration and no new columns.
- **Frontend** (`features/chest-xrays/`):
  - XR-01 tab (`XraysTab`, `XrayCard`, thumbnails via `useImage`), XR-02 when empty, PT-08 "Latest chest X-ray" card.
  - XR-12 viewer page (`XrayViewerPage`, `XrayViewer`, `useZoom`, `XrayDetails`): zoom in and out, Fit with the percentage, full screen, XR-13 with Retry, Access denied (not their patient, or viewing off).
  - XR-16 dialog (`XrayDeletionDialog`, shared `RequiredReason` with PT-11); banners name the X-ray.
  - Head: AD-19 and AD-20 name the X-ray and say the patient stays.
- **Assistant guide:** viewing X-rays and X-ray deletion requests added; removed from "coming soon".
**Verified by Claude Code** (temporary API and frontend; generated PNG, JPEG and 16-bit images in a temporary folder, deleted afterwards):
- **API, 57 checks; 56 passed.** The one failure came from the test itself: to fake "X-ray already gone" it deleted a row by SQL, which left that file behind; every file with a row was removed. Checked: list, details, image is the stored file, private cache, thumbnail size, 16-bit thumbnail, viewing logged once; 401, 403 (another radiologist, viewing off) and Head 200 on all four routes; 404s; no public link; storage down gives 503; deletion requests (permission off 403, Head 403, empty reason 422, second request 409, reject, approve removes the row and only that file, decide twice 409, X-ray already gone 409), logs; patient delete removes files.
- **Playwright, 36 of 36 passed, plus 2 access-denied checks:** XR-02, PT-08 card, XR-01 cards and real thumbnails, XR-12 details and checks, Fit, zoom in and out (with scrolling), full screen and exit, XR-13 and Retry, another radiologist and viewing off get Access denied with the right reason, the image URL refused in another session, XR-16 (reason required, toast, banner, button disabled), AD-19, AD-20, approval toast, list updated, no delete button for the Head, phone at 390 px (overview, tab, viewer, zoom).
- **Compared with the designs** (xr01, xr12, PT-08): layout, text and spacing match; only the test images and data differ. Fixed during checks: the viewer page had no Access denied state, and the viewing-off case first showed the "another radiologist" reason.
- Supabase was unreachable for a few minutes during the checks; the runs were repeated once it was back.
- All test patients, X-rays, stored files, requests, log entries and permission changes were removed.
**Plan check:** all four F13 boxes ticked. F7's first box ticked (every logged action now checked). F6: viewing and X-ray deletion permissions checked.
**Review and fixes (Talal asked for a review, then "make all fixes", then a full re-test of F12 and F13):** listed in `docs/DECISIONS.md` under F13 ("Fixes after the F13 review"): views logged once per opening, iPhone full screen, background file removal with retries, shorter size wait and thumbnail memory, Access denied on the upload page, "Chest X-ray not found", and the X-ray named in the rejection banner and AD-21.
**Re-verified by Claude Code (F12 and F13 together):**
- **API, 95 of 95** after fixing my test script (expired 5-minute tokens, a malformed request, a wrong dashboard key, and permissions left on by a crashed run). Covers every upload refusal and access case, list, viewer, image, thumbnail and its memory, 401/403/404, storage down, views logged once (simultaneous and repeated), deletion requests end to end, background removal with a forced failure, and patient deletion removing files.
- **Playwright, 75 of 75** on the dev server: all F12 screens (XR-03 to XR-11, dragging, each rejection, Choose another, Remove file, slow upload with Cancel, dropped connection and Retry upload), XR-01, PT-08, XR-12 (zoom limits, Fit, full screen), the iPhone fallback, XR-13, Access denied cases, XR-16, AD-19 to AD-21, approval, and phone sizes. One "Viewed chest X-ray" per opening in development mode. Compared with xr01, xr02-upload-states, xr03 and xr12.
- All test data, files, requests, log entries and permission changes removed.
**Talal decided the two open points ("fix both first then commit and push"):**
- "Viewed patient" is logged only when the patient's own page opens (`GET /patients/{id}?view=true`, first load only).
- The clinical record form shows Access denied when the patient is not theirs or "Add clinical records" is off.
**Verified by Claude Code:** API 8 of 8 (no log without `view`, one log with it, one for two at once, 403 and 401 log nothing, a bad value gives 422, records still save). Playwright 14 of 14 in development mode: the patient page logs one view, and tabs, the upload page, the X-ray viewer, the add and edit record forms, Edit patient and the reload after a request log none; the viewer still logs one "Viewed chest X-ray"; the record form shows the right Access denied for permission off (add and edit) and for another radiologist, and the form with the permission on. Test data removed.
**Noticed, not changed:** an unknown clinical record ID shows the general "Something went wrong · Clinical record not found." with Try again (F11); a "not found" state like the X-ray one would be clearer.
**Git:** committed and pushed to main: `Add chest X-ray list and viewer` (with F12 `aefd06b`).
**Next:** F16 (unsaved-changes dialog and final check) and F17. Optionally the clinical record "not found" state.

### 2026-12-06 · Talal · F12 Chest X-ray upload and validation

**Asked:** commit and push F11, then build F12.
**Decisions (Talal):** in `docs/DECISIONS.md`, "Chest X-ray upload (F12), 6 Dec 2026":
- D2: PNG or JPEG, up to 10 MB, at least 1024 × 1024 px.
- Files go in a private Supabase Storage bucket.
- D19 is closed: the file name goes in the upload's log entry, and size and resolution are read from the file.
- Pillow and python-multipart are added; OpenCV is not.
Smaller choices made by Claude Code are listed under the same heading.
**Done:**
- **Backend:**
  - `POST /patients/{id}/chest-xrays` (multipart). It needs "Upload chest X-rays" and is for the radiologist who added the patient or the Head.
  - Checks in `xray_checks.py`: size, real file type against the name, a full decode, and resolution, each with the XR-06 to XR-09 message.
  - Files are stored with a random name in the private `chest-xrays` bucket (`xray_storage.py`), and the row is saved as `VALIDATED` (`xray_service.py`). A failure keeps neither the row nor the file.
  - The upload is logged as "XR-NNNNN · name · file name". The dashboards and History still show only the patient's name.
  - The shared Supabase helper is `core/supabase.py`; the email code service uses it too.
  - No migration and no new columns. `pyproject.toml` gains Pillow and python-multipart.
- **Frontend** (`features/chest-xrays/`):
  - XR-03 upload page, drop zone and dragging look; the browser checks the file as soon as it is chosen.
  - XR-04 progress with Cancel; XR-05 validating; XR-06 to XR-09 rejections with Choose another; XR-10 with Retry upload; XR-11 toast.
  - Upload chest X-ray appears in "Add to this patient" and in XR-02, only with the permission.
  - On phones, the button under a file moves below its details.
- **Assistant guide:** uploading moved out of "coming soon", with the limits and messages.
- `.env.example` says the Supabase keys are also needed for uploads.
**Verified by Claude Code** (temporary API and frontend; generated images in a temporary folder, deleted afterwards):
- **API, 35 of 35 passed** (two failed at first because of mistakes in the test script, then passed when checked again):
  - a DICOM file, a text file named .png, a PDF, a PNG named .jpg, a 12.0 MB file, a cut-off JPEG and PNG, an image of 12000 × 12000 px, 640 × 640 and 1024 × 900 are each refused with the right message;
  - an empty file and a request with no file are refused;
  - refused files keep no row and no file;
  - a PNG, a JPEG and exactly 1024 × 1024 are accepted;
  - the stored name is random, the bucket is private and there is no public link;
  - file names are cleaned;
  - 401 when signed out, 403 for another radiologist and with the permission off, 404 for an unknown patient; the Head may upload;
  - with storage down or a database failure, nothing is kept;
  - the log has the file name; counts, History and the Head dashboard are right.
- **Playwright, 30 of 30 passed:**
  - the entry points; XR-03 empty, dragging, a dropped file, Remove file;
  - each rejection in the browser; a cut-off PNG ends as XR-08;
  - Choose another opens the picker;
  - XR-04 on a slowed network, where Cancel saves nothing; XR-10 after a dropped connection, then Retry upload with XR-05 and the XR-11 toast;
  - the Chest X-rays tab opens, and History shows the upload;
  - at 390 px the page fits;
  - with the permission off, the buttons are hidden and the server refuses with "You do not have permission to do this.".
- **Compared with the designs** (xr03, xr02): XR-03 to XR-11 and the PT-08 "Add to this patient" card match. The phone file row was cramped when rejected and was fixed.
- All test patients, X-rays, stored files, log entries and permission changes were removed. No files are left in the bucket.
**Plan check:** all five F12 boxes ticked. F6 (upload permission) and F7 (upload logging) are checked for uploads.
**Open:** the Chest X-rays tab still shows XR-02 after an upload until F13 builds the list and viewer.
**Git:** committed `aefd06b Add chest X-ray upload and validation` (not pushed).
**Next:** F13.

### 2026-12-06 · Talal · F11 Clinical records

**Asked:** commit and push F10, then build F11.
**Decisions (Talal):** in `docs/DECISIONS.md`, "Clinical records (F11), 6 Dec 2026":
- D9: the five ERD columns are used and no columns are added. Vital signs and lab results are stored as JSON. Symptoms, the five vital signs and smoking status are required.
- D10: the proposed ranges.
- D21: "Edit record" in the CL-06 panel, controlled by the Add clinical records permission.
- Edits are logged.
- Change request IDs are now `REQ-NNNNN` (first built as `CR-` in F10), so `CR-NNNNN` is free for clinical records.
Smaller choices made by Claude Code are listed under the same heading.
**Done:**
- **Backend:**
  - `GET` and `POST /patients/{id}/clinical-records`, plus `GET` and `PUT .../{CR-id}`. Viewing needs "View clinical records" and adding or editing needs "Add clinical records". Both are for the radiologist who added the patient or for the Head. There is no delete route.
  - Schema `clinical_record.py` with the D10 checks and messages; service `clinical_record_service.py`; route `clinical_records.py`. No migration.
  - Adding and editing are logged as "CR-NNNNN · name", and the History tab shows both.
  - `format_request_id()` now gives `REQ-`.
- **Frontend** (`features/clinical-records/`):
  - CL-01 list, CL-02 empty state, CL-03 form (add and edit), CL-04 summary and field messages, CL-03 saving state, CL-05 toast, and the CL-06 panel with Edit record.
  - PT-08 Overview has the Latest clinical record card and "Add to this patient".
  - PT-16 has an Add clinical record button.
  - New `UnitField` and `TextAreaField` components.
- **Assistant guide:** clinical records moved out of "coming soon", with the ranges.
**Verified by Claude Code** (temporary API and frontend, test patients, cleaned up afterwards):
- **API, 49 of 49 passed:**
  - every field's check when adding and editing (out of range, too many decimals, empty, bad blood pressure format, systolic not higher, too long);
  - optional labs and history;
  - JSON storage in the ERD columns;
  - newest first;
  - an edit is kept when the record is read again, and an edit that changes nothing is not logged;
  - 401 when signed out, and 403 for another radiologist and for each permission turned off, on add, view and edit;
  - the Head may add, view and edit;
  - DELETE gives 405;
  - log entries, History and counts are right.
- **Playwright, 33 of 33 passed:**
  - the empty states on Overview, Clinical records and History;
  - 60 °C, 118-76 and an SpO₂ of 193 show CL-04 "Fix 3 values to save", and the count falls as values are fixed;
  - an empty form shows "Fix 7 values to save";
  - saving shows the CL-03 saving state (Cancel disabled), then the CL-05 toast, then the CL-01 row;
  - the CL-06 content;
  - Edit record, with 45.5 refused, then 37.2 saved and shown in the list and the panel;
  - the Overview card and "All clinical records";
  - History shows "Clinical record added" and "Clinical record edited";
  - the Head sees Add and Edit;
  - with the permissions off, the cards are hidden and the tab says "not enabled";
  - at 390 px, CL-01, CL-03, CL-06 and the Overview fit without sideways scrolling.
- **Compared with the designs** (cl01, cl02, cl03, cl06, pt08): they match. The vital-sign gap (20 px) and the CL-04 alert spacing were fixed after the first comparison. The CL-01 "cannot be edited" line is left out, as decided.
- All test patients, records, log entries and permission changes were removed, and Sana's permissions were restored.
**Plan check:** all four F11 boxes ticked. F6 and F7 are checked for clinical records.
**Git:** committed and pushed to main: `ba771a4 Add clinical records`.
**Next:** F12 chest X-ray upload.

### 2026-12-06 · Talal · F10 Patient change requests

**Asked:** commit and push the GL-13 loader, then build F10.
**Decisions (Talal):** all six are in `docs/DECISIONS.md`, "Change requests (F10), 6 Dec 2026":
- X-ray deletion requests (XR-16) are built with F13; a new F13 box says so.
- Who decided a request, and when, comes from the ActivityLog entry (closes the reviewer part of D19).
- PT-14 stays until dismissed, remembered per browser.
- The Approved and Rejected tabs reuse the table with the decision date, and open a read-only panel.
- If the Head deletes a patient with a waiting request, the request stays pending and can only be rejected; the Head's patient page shows a note with a Review request link.
- A request button whose permission is off is disabled, with a line under the header.
Smaller choices made by Claude Code are listed under the same heading: `CR-NNNNN` IDs at the end of the log entries, one waiting request per patient, "Change at least one detail.", a 403 for a Head's request, the PT-13 and PT-14 wording for deletions, and approving only the changed fields.
**Done:**
- **Backend:**
  - `POST /patients/{id}/update-requests` and `/deletion-requests`, which need their permissions, are only for the radiologist who added the patient, and refuse a second waiting request (409) or an update with no changes (422).
  - `GET /patients/{id}` now also returns the waiting request and the radiologist's latest rejected request, with who decided and when.
  - `GET /admin/change-requests?status=`, plus `/approve` and `/reject`, Head only. Approving applies the update or hard-deletes the patient. A decided request cannot be decided again (409), and a deleted patient's request can only be rejected (409).
  - Services `change_request_send_service.py` and `change_request_review_service.py`; reads are in `change_request_service.py`. Schemas are in `patient_request.py` and `change_request.py`. `format_request_id()` gives `CR-NNNNN`. No migration and no new columns.
  - Sending, approving and rejecting are logged, and each entry ends with the `CR-` ID.
- **Frontend:**
  - PT-08 has Request update and Request deletion for radiologists, with the PT-13 and PT-14 banners and the Head's note.
  - PT-10 is the Request update page: a changed field is tinted and shows "Changed from …".
  - PT-11 is the deletion request dialog. PT-12 is the toast.
  - AD-17 is the Change requests page with its three tabs and the AD-18 empty state. AD-19 is the detail panel, with its Changes table and "What will be removed". AD-20 and AD-21 are the dialogs, and AD-22 the toasts.
  - The dashboard's decision queue and the Head's patient note open the request's panel directly. The unused `HeadingPage` was removed.
- **Assistant guide:** patient change requests moved out of "coming soon" for both roles.
- **Age field:** the browser's up and down arrows were hidden in the age field (Add patient, Edit patient, Request update), as on the boards.
**Verified by Claude Code** (temporary API and frontend, test patients and requests):
- **API, 44 of 44 passed:**
  - with a permission off, 403;
  - signed out, 401;
  - another radiologist's patient, 403;
  - the Head sending a request, 403;
  - a radiologist editing or deleting directly, or approving or rejecting, 403;
  - unknown patient or request, 404;
  - empty reason, age out of range and no changes, 422;
  - a second waiting request, 409;
  - approving an update changes the age;
  - approving twice, 409;
  - rejecting shows on the patient with the decider's name;
  - a new request replaces PT-14;
  - approving a deletion removes the patient and keeps the request;
  - when the Head deletes a patient with a waiting request, approving is refused and rejecting works;
  - the activity log has 4 sent, 2 approved and 2 rejected entries, each ending with a `CR-` ID.
- **Browser, 39 of 39 passed:** every step of the plan's Playwright line (request an age change, approve, check the age; request a deletion, reject with a reason, see PT-14, Dismiss, reload; approve a deletion through AD-20 and see PT-09), plus the Approved and Rejected tabs, the sidebar count, and the permission-off line.
- **Phone (390px):** PT-08 with a banner, PT-10, AD-17 and AD-19 fit with no sideways scroll.
- **Compared with the boards:** PT-10, PT-13, PT-14, PT-11, AD-17, AD-19, AD-21 and the phone AD-19 match. The one difference found (the age field's arrows) was fixed and checked again.
- **Cleanup:** Dr Sana Malik's permissions were put back as they were. The test patients, requests and 69 log entries were deleted (0 patients and 0 requests left). Servers were stopped, and the scripts and screenshots were deleted.

**Not checked:** Edge; the Assistant's replies about change requests (Groq).
**Plan check:** all six F10 boxes ticked; the X-ray part moved to a new F13 box.
**Git:** committed and pushed to main: `Add patient change requests and Head approval`.
**Next:** the user reviews F10, then commit and push. Then F11 (clinical records).

### 2026-12-06 · Talal · F16 GL-13 patient loader

**Asked:** fix the progress log's push note, then build the GL-13 loader that was planned with F9.
**Done:**
- **Progress log:** the push note was fixed in its own commit and pushed: `Note F9 push in progress log`.
- **Loader:** `features/patients/PatientLoading.jsx` (GL-13: top bar, the animated mark, "Loading {name}", "Getting the patient record, X-rays and clinical records."). It is used by the patient page and Edit patient until the patient loads; after 10 seconds "Still loading" takes over, as on other pages.
- **Patient name:** `patientLink.js` makes every link to a patient carry the name: the list, the dashboard, the duplicate warning, after saving, and the edit page's links. An address typed or pasted shows the patient ID instead.
**Verified by Claude Code:** temporary API and frontend, with the patient request slowed down on purpose. 9 of 9 passed:
- from the list, the name shows in the loader and the top bar, with the progress bar and no back link or tabs; the page then opens;
- a typed address shows "Loading PT-…";
- it fits on a 390px phone;
- Edit patient uses it, "Still loading" appears after 10 seconds, and Cancel passes the name back;
- PT-09 still shows for an unknown ID.

Compared with `gl13-page-loading` at 1280px: it matches. The test patient and its 9 log entries were deleted, and the scripts and screenshots were removed.
**Decisions:** none from the user. The ID fallback is noted under "Patients (F9), 6 Dec 2026" in `docs/DECISIONS.md`.
**Plan check:** F16's GL-13 box is ticked. F16 still has the unsaved-changes dialog and the final check open.
**Git:** committed and pushed to main: `Add patient page loader`.
**Next:** commit this, then F10 (change requests).

### 2026-12-06 · Talal · F9 Patients

**Asked:** answer the F9 questions, then build F9. Afterwards the user asked for the Head Radiologist's direct patient edits and deletions to be logged.
**Done:**
- **Backend:** `api/routes/patients.py` (list, add, open, history; edit and delete for the Head only), `services/patient_service.py`, `services/patient_query_service.py`, `schemas/patient.py`. `core/display_ids.new_record_id()` makes the PT IDs. `record_activity()` now links patient work to the patient (`ActivityLog.patient_id`). No migration, no new packages, no schema change.
- **Frontend:** `features/patients/` (PT-01 to PT-09, PT-15 to PT-19), `components/layout/PatientHeader.jsx`, `api/patients.js`, `styles/patients.css`. Patient pages use the patient ID in the address (`/patients/PT-2026-00148`, edit at `/patients/PT-.../edit`). The dashboard's Add patient and recent patient links now open these pages. GL-05 can show inside a page (`PatientAccessDenied`).
- **Assistant guide:** patients moved from "coming soon" into what users can do now.
- **Head's edits and deletions logged (later the same day):** new actions "Edited patient" (with what changed, only if something changed) and "Deleted patient" (saved before the delete, so it stays). PT-17 and PT-18 keep the design's activity log wording. The History tab shows "Patient edited" under Record changes, and PT-16 now shows while "Patient added" is the only entry. Updated `CLAUDE.md`, `docs/CONVENTIONS.md`, `docs/DECISIONS.md`, `docs/PHASE-1-PLAN.md` and the Assistant guide.
**Verified by Claude Code:** with a temporary API and frontend on spare ports, on the shared database, using Sana Malik (A), Bilal Ahmed (B), Nadia Iqbal (no patients) and the Head, with sessions made by a script (no passwords used, no dashboard changes except one visit by A).
- **API, 57 of 57 passed:**
  - 401 when signed out, and for a suspended account; PT-05 messages; ages -1, 121, text, 4.5 and true are refused; names over 100 characters are refused.
  - Duplicate checks: ignores case and extra spaces; Save anyway works; another radiologist's patient does not count; the Head is checked against all patients.
  - List: paging (8 a page), search by name, full ID or ID digits, gender filter, the three sorts, and A sees only A's patients.
  - Access: B gets 403 on A's patient and its history; the Head can open it; unknown or malformed IDs get 404.
  - Activity log: adding and viewing are logged with the patient linked (B's refused view is not); the Head's edit was not logged then (changed later; see below).
  - Edit and delete: a radiologist gets 403; the Head's edit keeps the patient ID; the hard delete removes the clinical record, chest X-ray and diagnosis rows and keeps the log entries unlinked.
  - Permissions: with viewing off, the list and patient page get 403; with adding off, adding gets 403. Both were put back afterwards.
- **Browser (Chromium), 99 of 100 passed.** Checked PT-01, PT-02, PT-03, PT-04, PT-05, PT-06 with Save anyway, the PT-07 toast, PT-08 and all four tabs, PT-09, Access denied, PT-15 with its filter, PT-16, PT-17, the PT-19 toast and PT-18 with the delete. The Head's list shows "Added by", and B cannot find A's patient. The one failure was the test's own data: two history entries saved in one transaction had the same time.
  - **Sizes:** 8 pages at 320, 360, 390, 430, 768, 1024 and 1440 wide and at 667x375, 844x390 and 932x430, with no sideways scrolling.
  - **Screenshots compared by eye** with PT-01, PT-02 (states), PT-04, PT-08, PT-15, PT-17 and `m-patients`. They match, apart from the agreed changes. On phones the list's name column is narrower than on `m-patients`, so names wrap more. That comes from the shared table width, which was left as it is.
- **Logging change, rechecked:** API 13 of 13 passed:
  - one "Edited patient" entry, listing what changed and linked to the patient; an edit that changes nothing is not logged;
  - "Deleted patient" is kept after the delete, with an empty patient link;
  - both appear in the Activity log filter, list and CSV;
  - radiologists still get 403 on edit, delete and the log.
  
  Browser 12 of 12 passed: the PT-16, PT-17 and PT-18 wording, History showing "Patient edited" and its filter, the Activity log page, and PT-17 and PT-18 at 320x700, 390x844 and 844x390.
- **Not checked:** Edge, and the Assistant's patient answers against Groq.
- **Cleaned up:** all test patients and the log entries the checks made (93, then 24) were deleted; nothing else was changed. The scripts, sessions and screenshots were deleted, and nothing outside the repository was kept.
**Decisions:** the four F9 answers, the History tab source, the Head's buttons on PT-08, and logging the Head's direct edits and deletions (user; reverses the PT-17/PT-18 answer and the 29 Nov rule, so the other team member should know); smaller build choices are listed under "Patients (F9), 6 Dec 2026" in `docs/DECISIONS.md`.
**Plan check:** all six F9 boxes ticked; the "Claude Code verifies" lines are covered as above.
**Git:** committed and pushed to main: `Add patients and log Head edits and deletions`.
**Next:** the user reviews F9; then commit, and build F10 (change requests), which adds Request update and Request deletion to PT-08.

### 2026-12-03 · Muhammad Yahya (git user) · Head Radiologist account details

**Asked:** the user changed the `HEAD_*` values in `.env`, and asked for the Head account to use them.
**Done:** the existing Head row in the shared database was updated in place, so its ID, permissions, dashboards and activity log entries are kept. The name is now "MCDSS", and the email and password are the new ones from `.env`. The licence number (LN-005) did not change. This was a one-off script outside the repository. No code changed. The seed script still only adds a Head when there is none.
**Verified by Claude Code:** before the change, the new values passed the app's password and licence rules, and no other account used the email. Afterwards, the row was read back, and signing in through `auth_service.login` worked with the new details. The old email is refused. Changing the password ends the Head's earlier sessions. No screens or endpoints changed, so no Playwright or layout checks were needed. The wrap-up found only `PROGRESS.md` changed, with no test files, screenshots or secrets, and the temporary script was deleted.
**Decisions:** none.
**Plan check:** no boxes changed; nothing was built for a feature.
**Git:** committed and pushed to main: `Update progress log after Head account change`.
**Next:** the four F9 questions from today's `/start` reply (PT-17 and PT-18 text, where F9 stops, duplicate check scope, PT-01 subtitle), then build F9. The other team member needs the new `HEAD_*` values in their own `.env`.

### 2026-12-02 · Muhammad Yahya (git user) · Wrap-up

**Asked:** commit, wrap up and push all the work from 2 Dec.
**Done:** updated the status table (F1, F2, F3, F6, F8, F14 and F16).
- **Checked before committing:** no test files, screenshots, `.env` or secrets (Supabase, Groq or database values, or the test password) in the changes. The largest changed code file is 193 lines. Nothing is outside the scope.
- **Database:** at `0017`, run on the shared database.
**Verified by Claude Code:** each change was checked when it was built; see the entries below. The full screen-by-screen checks of every feature were not rerun, at the user's earlier request to keep testing short. The phone flows from 1 Dec are also still not checked.
**Still open:**
- the user has not yet confirmed the sample emails in Gmail;
- replace the Groq key;
- the Assistant's "How do I add a patient?" check against Groq;
- the F9 questions.
**Git:** committed and pushed to main: `Add email codes, licence rules and UI fixes`.
**Next:** F9 (patients), after the four questions in the 2 Dec `/start` reply. Everyone needs `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in `.env`, and must run `alembic upgrade head` (it is already at `0017` on the shared database).

### 2026-12-02 · Muhammad Yahya (git user) · Only one Head Radiologist

**Asked:** make sure there is only ever one Head Radiologist.
**Done:** migration `0017_AppUser_one_head_radiologist.py`, a partial unique index on `app_user.role` for `HEAD_RADIOLOGIST`, also declared in the `AppUser` model. **Run on the shared database**, which is at `0017`. No columns changed.
**Verified by Claude Code:** the index exists, and `alembic check` finds no difference between the models and the database. A second Head inserted directly in SQL, inside a transaction that was rolled back, was refused with `UniqueViolation`. The only Head is Muhammad Yahya Tamimy.
**Decisions:** "Only one Head Radiologist, 2 Dec 2026" in `docs/DECISIONS.md`. Never create a second Head, even in tests.
**Git:** committed and pushed to main: `Require words in reasons and refuse same password`.
**Next:** check the sample emails in Gmail, then commit everything from 2 Dec.

### 2026-12-02 · Muhammad Yahya (git user) · Welcome splash, test radiologists

**Asked:** show the loading screen for 5 to 7 seconds on every visit to the sign-in and register pages. Clear the radiologist records and add test records with meaningful names.
**Done:**
- **Splash:** `hooks/useWelcomeSplash.js` keeps the GL-01 splash on screen for 6 seconds, used by `SignInPage` and `RegisterPage`.
- **Shared database:** deleted alijutt, Ayan and zesty, with 33 permission links, 3 dashboards and all 9 activity log entries about them. Then added seven test radiologists through the app's services (no emails sent), so the log, permissions and pending count (2) are consistent.
  - **Approved:** Dr Sana Malik, Dr Bilal Ahmed and Dr Nadia Iqbal.
  - **Pending:** Dr Omar Farooq and Dr Hina Qureshi.
  - **Rejected:** Dr Usman Ghani.
  - **Suspended:** Dr Ayesha Siddiqui.
  - **Details:** licences LN-101 to LN-107, `firstname.lastname@example.com`, and one shared test password given to the user in chat, not in git.
**Verified by Claude Code:**
- **Splash, against the user's running dev servers (Chromium, 1280 and 390px):** after a page change, the form appears at 6.0 to 6.5 seconds. Opened directly, it appears at about 7 seconds, including loading the page. There is no sideways scrolling and no page errors. Signing in was not tested, so the seeded accounts' first-sign-in banner is untouched.
- **Database:** the accounts, statuses, phones, log entries (4 approved, 1 rejected, 1 suspended, 2 permission changes) and the pending count (2) were read back.
**Decisions:** "Welcome splash and test radiologists, 2 Dec 2026" in `docs/DECISIONS.md`.
**Git:** committed and pushed to main: `Require words in reasons and refuse same password`.
**Next:** check the sample emails in Gmail, then commit everything from 2 Dec.

### 2026-12-02 · Muhammad Yahya (git user) · Licence fix, test accounts removed, migration 0016

**Asked:** change Ayan's licence number to LN-006, and delete the temporary test accounts.
**Done:** in one transaction on the shared database:
- Ayan's licence number changed from LN-005 to LN-006. This was a direct data fix, so it is not in the activity log.
- The seven "Dr Temp …" accounts (`temp-check-…@example.com`, `LIC-…`) were deleted, with their own rows: 34 permission links, 1 admin dashboard, and 4 activity log entries made by the fake Head about "Dr Temp Rad". Nothing else pointed to them. The saved pending count was recalculated: 0, which matches.
- **Migration `0016` was then run.** `uq_app_user_license_number` now exists, and the database is at `0016`.
**Verified by Claude Code:** read the database afterwards. Three accounts are left: Muhammad Yahya Tamimy (Head, LN-005), alijutt (suspended, LN-002) and Ayan (LN-006). The constraint exists.
**Decisions:** recorded in "Banner, loading screen, suspended card, licence numbers and logo" in `docs/DECISIONS.md`.
**Git:** committed and pushed to main: `Require words in reasons and refuse same password`.
**Next:** check the sample emails in Gmail, then commit everything from 2 Dec.

### 2026-12-02 · Muhammad Yahya (git user) · Banner, loading screen, suspended card, licence, logo

**Asked:**
- show the approval banner only once;
- remove the version from the loading screen;
- redesign the suspended card;
- add the licence number format and make it unique;
- show the email logo inline instead of as an attachment.
**Done:** no new columns or packages.
- **Banner:** `show_approval_notice` comes from `POST /auth/login` (`dashboard_service.has_visited()`). `AuthContext` keeps it, `FirstUse` shows it once, and `Alert` now has an optional X.
- **Loading screen:** the version footer and its styles are removed.
- **Suspended card:** `SuspendedAlert` replaces the form, with a new style in `auth.css`.
- **Licence:** `LicenseNumber` and `getLicenseError()`, `account_service.check_can_register()` (email and licence), the model is now unique, and migration `0016` is written but **not run**.
- **Logo:** uploaded to the public Supabase bucket `email-assets`, and `email_templates.get_logo_url()` points to it.
**Verified by Claude Code:**
- **Real Supabase, with the user's secret key:** `generate_link` returned a 6-digit code without sending an email. A wrong code got 400, the right code was accepted, and reusing it got 400. The hosted logo answers 200 as a PNG.
- **Stand-in checks:** 39 of 41 checks passed on temporary tables (with the `0016` constraint added), with stand-ins for Supabase and Gmail, in Chromium.
  - **Licence:** normalising and the bad formats; 409 before a code is sent; 409 from the database constraint for two requests at once; the email error still separate; the placeholder, inline error and taken message on the form.
  - **Banner:** first sign-in only (API); in the browser at 1280 and 390px it shows once, not after leaving and returning, a refresh or another device; the X closes it; the Head never gets it.
  - **Loading screen:** shows no version.
  - **Suspended card:** at 1280 and 390px it shows the date, reason (line breaks kept) and contact; the accent bar is the `--error` colour; no sideways scrolling; Back to sign in works.
  - **Emails:** none of the 11 has an image attachment, and the hosted logo loads in the browser.
  - **The 2 failures** were in the check: "Sign in" also matched "Back to sign in". The screenshots show the card replacing the form.
- **Compared by eye:** the screenshots of the banner, the suspended card at both sizes, and the code email.
- **Real Gmail:** one sample code email was sent to the project's Gmail, to confirm the logo shows and there is no attachment. Not yet looked at.
- **Not checked:** Outlook and real phones.
**Decisions:** "Banner, loading screen, suspended card, licence numbers and logo, 2 Dec 2026" in `docs/DECISIONS.md`.
**Git:** committed and pushed to main: `Require words in reasons and refuse same password`.
**Next:** done in the entry above (LN-006, test accounts deleted, `0016` run).

### 2026-12-02 · Muhammad Yahya (git user) · Request permissions off, phone rule, emails

**Asked:** turn the request permissions off by default, accept only Pakistani mobile numbers, and make every email share one professional layout with a working logo. Answers: Q1 option A, Q2 OK, Q3 option A, Q4 keep "contact the Head Radiologist".
**Done:** no new tables, columns or packages.
- **Permissions:** `OFF_BY_DEFAULT` in `core/permissions.py`, used by `assign_default_permissions()`. **Migration `0015` was run on the shared database** and turned off 11 radiologist links. The Head's permissions are unchanged. F10 in the plan now says how the 403 and the "This action is not enabled for your account." note must work.
- **Phone:** `normalise_phone()` in `schemas/fields.py` and `getPhoneError()` in `validators.js`. Numbers are saved as `+923XXXXXXXXX`. One number saved before does not match, and is left as it is.
- **Emails:** `email_templates/base.html` and four content files, built by `email_templates.render()` and `plain_text()`. The backend now sends the code email itself.
  - `email_code_service` gets the code from Supabase's admin `generate_link`, and allows one code a minute for each email.
  - `send_email()` reports failures.
  - `SUPABASE_PUBLISHABLE_KEY` is replaced by `SUPABASE_SECRET_KEY`.
  - `docs/supabase/` was removed, because Supabase no longer sends any email.
**Verified by Claude Code:**
- **Stand-in checks:** all 45 checks passed, with stand-ins for Supabase and Gmail and the test API on temporary tables, in Chromium.
  - **The code email:** sent by the backend, with the secret key in `apikey` only. It has the code, name, expiry, security note, logo (CID, alt text, 40×40), preheader and plain text. A second code within a minute is refused (429), a wrong code gives 400, and the right code gives 201.
  - **Approval:** the three permissions are off and the other 8 are on. The Head's permissions are all on, the Head can turn one on, and a radiologist gets 403 on permissions.
  - **Phone:** 4 accepted formats saved correctly, and 6 refused (422). On the profile at 1280 and 390px, the inline error shows and the saved number reads `+923001234567`.
  - **All four emails:** each has the shared layout, sign-off, footer, preheader, plain text, no university text and no unfilled placeholders. Each was looked at at 600 and 375px, with no sideways scrolling and the logo loading. A rejection reason keeps its line break and is escaped.
- **Real Gmail:** one sample of each email was sent to the project's own Gmail, and Gmail accepted all four. How they look in Gmail has not been seen yet.
- **Not checked:** the real Supabase `generate_link`, because `.env` has no `SUPABASE_SECRET_KEY` yet; Outlook; real phones.
**Decisions:** "Permissions, phone numbers and emails, 2 Dec 2026" in `docs/DECISIONS.md`. The OTP section and D16 are updated.
**Git:** committed and pushed to main: `Require words in reasons and refuse same password`.
**Next:**
- The user adds `SUPABASE_SECRET_KEY` to `.env` and restarts the backend.
- Check one real registration, and check the four sample emails in Gmail.
- Then commit everything from 2 Dec.

### 2026-12-02 · Muhammad Yahya (git user) · One registration per email, not per device

**Asked:** after registering once from their laptop, the user could not register again. The rule should be one registration per email, not one per device.
**Done:** removed the per-browser lock completely.
- **Deleted:** `api/registration_cookie.py`, `useWaitingRequest.js`, the `REGISTRATION` token type, `GET /auth/registration`, `RegistrationRequestOut` and the `REQUEST_ALREADY_SENT` error. `tokens.py` and `RegistrationSent.jsx` are back as they were in the last commit.
- **Kept:** the email code step. `account_service.check_email_is_free()` checks the email before a code is sent and again before the account is created. The unique email in `app_user` still stops two registrations of the same email at the same moment.
- **The Assistant's guide:** now says "Each email can be registered only once".
- **Leftover cookie:** a browser that registered with the earlier code still has an unused `registration_request` cookie. It is ignored, and it expires on its own.
**Verified by Claude Code:** against a local stand-in for Supabase, with the test API on temporary tables, in Chromium. All 9 checks passed. Two emails registered from the same browser and both reached the Head's list. The same email again showed AU-10 before any code was sent. No cookie was set, the old status endpoint returns 404, and there were no page errors. The backend loads and the frontend builds.
**Decisions:** "Registration safeguards" in `docs/DECISIONS.md` now says one registration per email.
**Git:** committed and pushed to main: `Require words in reasons and refuse same password`.
**Next:** the user does the Supabase setup. Then check one real registration and commit everything from 2 Dec.

### 2026-12-02 · Muhammad Yahya (git user) · One registration per browser (removed later the same day)

**Asked:** a browser that has sent a registration must keep showing the waiting screen, and must not register again until the Head Radiologist decides. It must work on localhost. Add an email code (OTP) through Supabase, with no new tables. No SRDS changes and no third-party sign-in.
**Done (browser lock):** no new tables, columns, packages or screens.
- **Backend:** `api/registration_cookie.py` sets the cookie, and `TokenType.REGISTRATION` lasts 90 days. `account_service.register()` refuses a second waiting request (409 `REQUEST_ALREADY_SENT`). `GET /auth/registration` returns the waiting request, or 204 and clears the cookie.
- **Frontend:** `useWaitingRequest.js`, and `RegisterPage` shows AU-11 while a request waits. AU-11 shows "Not recorded" when an older request has no sent time.
**Verified by Claude Code:** a test API on temporary copies of the tables, with the frontend and API on different localhost ports like the local setup. Playwright used Chromium. All 19 checks passed:
- **The lock:** AU-11 after registering, after reopening Register, and from the sign-in link. It shows the saved name, email and time.
- **The cookie:** it is httpOnly, SameSite Strict, path `/auth`, and lasts 90 days.
- **The API:** it refuses a second request (409), and no account is created. The status endpoint works, and a missing or forged cookie gives 204. AU-04 still shows on sign-in.
- **After a decision:** approval clears the cookie and the form comes back. On a phone (390px), rejection does the same, and the page has no sideways scrolling.
- **Limit confirmed:** another browser still sees the form.
- **Not checked:** other browsers, real phones, and an expired 90-day cookie.
- **Compared by eye:** AU-11 at desktop and phone size, against the design, which is unchanged.
**Decisions:** "Registration safeguards, 2 Dec 2026" in `docs/DECISIONS.md`.
**Git:** committed and pushed to main: `Restore designed Assistant example questions`. The Assistant changes below are not committed either.

**Email code (OTP), the same day.** The user agreed to the flow, the AU-13 style and the template.
- **Done:** no new tables, columns or packages.
  - **Backend:** `services/email_code_service.py` calls Supabase Auth's `/auth/v1/otp` and `/auth/v1/verify`. `POST /auth/register/code` sends the code, and `POST /auth/register` now needs it. There are two new settings, `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (renamed from the anon key, because Supabase now calls it the publishable key and is phasing out anon keys in early 2027; it is sent only in the `apikey` header), also in `.env.example`.
  - **Frontend:** `EmailCodeStep.jsx`, opened from `RegisterPage`.
  - **The email:** `docs/supabase/email-code-template.html` (moved from the backend on the user's request, because only Supabase uses it).
  - **The Assistant's guide:** now covers the code step and the browser lock.
- **Verified by Claude Code:** against a local stand-in for Supabase (one code a minute per email, 10-minute expiry), with the test API on temporary tables. All 28 checks passed:
  - **API:** 202 when a code is sent, and no account exists before the code is confirmed. A second code within a minute gives 429. Register without a code, or with a badly formed one, gives 422. A wrong code gives 400 with a field message and creates no account. The right code gives 201 and the request appears in the Head's list. A code for another email fails. A taken email gets 409 before any code is sent. A Supabase failure gives 503.
  - **Browser:** the message when no code can be sent. On desktop: the code screen, the resend countdown, the empty and wrong code errors, the right code leading to AU-11, the Head's list, and the browser lock. "Change your details" keeps the values. A second send shows the wait message, and a taken email shows AU-10. On a phone (390px): the code screen without sideways scrolling, then AU-11. No page errors.
  - **Compared by eye:** the code screen at 1280 and 390px, against the AU-13 design. The email was looked at at 700 and 390px, with a sample code.
  - **Not checked:** the real Supabase service, its emails and its error codes. `.env` has no Supabase values yet, so registration does not work until the setup below is done.
**Moved:** the code email template is now `docs/supabase/email-code-template.html` (user chose option A), because only Supabase uses it. `CONVENTIONS.md` lists the new folder.
**Next:** the user sets up Supabase (custom SMTP, the Magic Link template, code length 6 and expiry 600 seconds) and adds `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` to `.env`. Then Claude Code checks one real registration from start to finish.

### 2026-12-02 · Muhammad Yahya (git user) · Assistant replies: tone, length and speed

**Asked:** make the Assistant friendly and natural, keep replies short with points only when needed, make it faster, and check it with real Groq replies, on a phone too.
**Done:** no new packages, settings, tables or screens.
- `llm/prompt.py`: new rules for tone, small talk, length (under 60 words, at most 5 steps or points), follow-ups and features that are not available yet. The weather and general knowledge are named as off-topic.
- `llm/guide.py`: a "Can do now" line for each role, so the Assistant never lists features that are not built.
- `services/assistant_service.py`: an empty help reply gets a friendly line instead of CH-06. The permissions are read once, and the "Use the Assistant" check moved here from `routes/chat.py`.
**Verified by Claude Code:** used real Groq replies from the key in `.env`, as the user asked. The app ran on temporary copies of the tables, and no emails were sent.
- **Before:**
  - **Thanks:** "Thanks, that helped!" gave an empty reply, so users saw "The assistant is not responding".
  - **Wrong answers:** "What can I do?" listed features that are not built, and a follow-up ("What are the rules?") was refused as off-topic.
  - **Length:** replies ran up to 83 words.
- **After:** 21 sample questions for both roles all got the right kind of reply. They covered small talk, thanks, steps, follow-ups, "why can't I", features that are not built, diagnosis, off-topic and an attempt to override the rules. The longest reply was 49 words. The greeting and the tricky cases were checked again after the last prompt change.
- **Speed (same method before and after):** the API's time per message went from 3.1–3.4s to 1.7–2.0s. Groq takes 0.6–1.1s, and the rest is round trips to Supabase in Tokyo. In the browser, a reply appeared after 2.1–3.4s, on a test server that handles one database request at a time.
- **In the browser (real app, Chromium):** 18 checks passed: 6 questions on a phone (390px) as a radiologist, and 3 on desktop as the Head. With the permission off, the API returned 403 `ACCESS_DENIED` and the button was hidden. Signed-out users got 401. There were no page errors. Looked at the phone and desktop screenshots.
- **Not checked:** other browsers, real phones, several users at once. The full F15 layout checks were not rerun; no frontend code changed.
- **Groq limits:** the account allows 8,000 tokens a minute and 1,000 requests a day, shared by everyone. Each message uses about 1,500 tokens, so about 5 messages a minute in total. One check hit the limit (429).
**Cleanup:** stopped the test servers. Deleted the scripts, build and screenshots.
**Decisions:** "Assistant replies, 2 Dec 2026" in `docs/DECISIONS.md`.
**Plan check:** F15 still has one box open. Real replies are now checked, but the designed example questions come back with F9 to F13.
**Git:** committed and pushed to main: `Require words in reasons and refuse same password`.
**Next:** commit once the user agrees. Replace the Groq key, because it was pasted in the chat.

**Follow-up, the same day: questions about patients, records and X-rays.** The user asked for the Assistant to explain how these features work, without exposing any patient data.
- **Before:** the Assistant made things up. It said X-rays are uploaded as DICOM (D2 is open), listed "diagnosis and treatment plan" as clinical record fields, and refused "What happens after I upload an X-ray?" as a diagnosis question.
- **Changes:** `guide.py` now has a "Coming soon" section, which replaces "Not available yet", with the decided facts about patients, change requests, clinical records and X-rays. `prompt.py` treats general questions about these as help. It must start with "… is coming soon", give no steps or buttons, and never name X-ray formats or limits.
- **Checked with real Groq replies:** 12 questions before the last two changes. The clinical record fields, who can see patients, what happens after an upload, deleting through the Head Radiologist, and "why can't I add a patient" were all right. A message with a patient's name and age was still refused, and so was a diagnosis question.
- **Still wrong at that point:** "How do I add a patient?" got numbered steps without "coming soon", and the X-ray formats question named JPEG, PNG and DICOM. Both rules were tightened afterwards. The formats fix was checked once: it now says the formats are not decided yet. The steps fix is **not checked**.
- **Groq's daily limit stopped the checks:** the account allows 200,000 tokens a day, and today's testing used 198,365. The prompt is now 7,844 characters, about 1,870 tokens a message, which is about 107 messages a day for the whole team.
- **Next:** when the daily tokens have freed up, check "How do I add a patient?" and the other patient and X-ray questions again, then commit. Decide whether to shorten the prompt or move to Groq's Developer plan.

### 2026-12-02 · Muhammad Yahya (git user) · Checks missed on 1 Dec

**Asked:** run the checks left over from the last wrap-up, without coding. Then stop testing and move on.
**Done:** no code or design changes. Only this file changed.
**Verified by Claude Code:** used a test API on port 8011, with temporary copies of the tables, a fake mail server and a local stand-in for Groq. Playwright used Chromium and Edge. The shared tables had the same counts before and after.
- **Other desktop screens, before and after (`3d64072` against the current code):** 34 screens at 1024, 1280 and 1440px, including the dialogs and drawers, with the same API replies for both builds. All are the same, apart from these expected differences:
  - **Bottom space:** about 84px of plain background at the bottom of the pages that scroll. This is the agreed space for the Assistant button.
  - **Activity log at 1280x800:** the page now scrolls, so the text in the table moves 1 to 2px to the side.
  - **Rendering noise:** up to 590 faint pixels on a few pages.
- **Layout:** 382 of 396 checks passed. They covered 23 profile, Assistant and error states at the 3 desktop and 8 mobile sizes, and the Assistant button on 9 pages. The 14 failures were faults in the checks, not the app:
  - **Hidden text:** 3 flagged the screen-reader-only "(done)" text on the password rules, which is meant to be hidden.
  - **Assistant button:** 11 flagged the button sitting over a control before the page is scrolled. At the bottom of every page it covers nothing, as agreed.
- **Compared with the designs by eye:** AC-01, CH-03, CH-04, CH-06, CH-07 and GL-06, plus "Still loading", the offline banner on a sideways phone, and the splash on a phone. They match, apart from the agreed changes. The API replies for these layout checks were recorded once and then replayed.
- **Flows, real test API:**
  - **Desktop:** all 47 checks passed. They cover registration, the pending message, approval in the UI, the approved email (names, link, logo, plain text, no university text), and signing in from its link. They also cover the reset email and link, a used link, the old password and other sessions, name and phone, a wrong and a correct current password, profile changes not being logged, and sign-out. For the Assistant: the reply, what is sent to the AI, the diagnosis refusal, a patient ID that is never sent, CH-06, the chat kept between pages and cleared after sign-out, and Head turning the Assistant off (button hidden, API 403). Also GL-05, GL-11, the offline banner, "Back online", GL-06 and Try again. The only console error came from the forced 500.
  - **Edge:** 46 of 47 checks passed in the earlier run. The one failure was in the check: it reopened the used reset link in the same tab. The desktop run with the corrected check passed.
- **Not checked:**
  - **Phone flows:** stopped at the user's request, after faults in the checks.
  - **Real services and devices:** real Groq replies, real inboxes, real phones, Safari and Firefox.
**Problems during the run:** this computer's internet connection dropped once. The test API then started again with empty temporary tables, as designed, and nothing shared was touched. The run was repeated.
**Cleanup:** stopped the test servers. Deleted the scripts, builds, emails and screenshots.
**Decisions:** stop testing here and move on (user).
**Plan check:** no boxes changed.
**Git:** committed and pushed to main: `Require words in reasons and refuse same password`.
**Next:** the user chooses what to work on next. F9 is waiting for the four questions in the 2 Dec `/start` reply (PT-18 and PT-17 text, where F9 stops, the duplicate check, the PT-01 subtitle).

### 2026-12-01 · Muhammad Yahya (git user) · Wrap-up (checks not finished)

**Asked:** run `/wrap-up`. While the checks were running, the user asked to commit and push now and look at the checks later.
**Done:** removed "F14" from a comment in `schemas/fields.py`, because planning names are not allowed in the code. No other code changed.
**Verified by Claude Code:** the run on the final code was stopped before it finished.
- **API:** all 16 checks passed, using temporary copies of the migrated tables (`0014`), a local stand-in for Groq and a fake mail server. They cover 401, 403 and 422, the suspended sign-in reply, the profile, the Assistant, and server errors. The comment was changed while this run was in progress.
- **Layout:** no failures before the run was stopped. It had taken the desktop screenshots for 17 of the 22 states. These were not compared with the PNGs, and the layout checks do not count as complete.
- **Project rules:** the largest new or changed code file is 192 lines. Nothing is outside the scope. There are no X-ray images, test files, test setup or screenshots. The only new image is the email logo. The Groq key is not in any file or commit.
**Not checked on the final code (do these next):**
- The remaining layout checks, including the Assistant button on 7 pages.
- The flows on desktop, phone and in Edge, with the password reset and approved emails.
- The other desktop screens before and after this session (compare with `3d64072`). This has not been done at all.
- Earlier results still count for the code they checked: the F14 and F15 checks passed before F16 and the emails were added, and the F16 checks passed before the emails were added. Details are in the 2026-11-30 entries.
- Real Groq replies, real inboxes, real phones, Safari and Firefox.
**Cleanup:** stopped the run. The test servers are off, the temporary tables are gone, and the scripts, builds and screenshots were deleted.
**Decisions:** commit and push now, and look at the remaining checks later.
**Plan check:** no boxes changed. F15 has one box open (real replies and the designed examples). F16 has three (the GL-13 patient loader, the unsaved-changes dialog and the final check). F6's last two boxes and F7's first box stay open.
**Git:** committed and pushed to main: `Add profile, Assistant, error pages and emails`. This also pushed `9de3fef`.
**Next:** finish the checks above when the user is ready, and replace the Groq key. Start F9 after the PT-18 answer.

### 2026-11-30 · Muhammad Yahya (git user) · Email templates

**Asked:** use the 3 HTML templates from the `email templates` folder, then delete that folder.
**Done:**
- The templates and logo are in `backend/app/email_templates/`, with only the changes in `docs/DECISIONS.md`. `services/email_templates.py` fills them in. `email_service.py` sends HTML and plain text, with the logo attached. No new packages or settings.
- The reset email now includes the name. The approved email includes who approved it and when. The rejected email includes when the request was sent and reviewed, so `registration_service.reject()` also returns the sent date.
- Deleted the `email templates` folder, as asked. It held only the 3 files.
**Verified by Claude Code:** used the real API, temporary copies of the migrated tables, and a fake mail server. No real email was sent.
- **Emails:** all 17 checks passed. They cover each email's content and links, a reset link that works only once, HTML and placeholders typed into names and reasons, missing dates, the attached logo, the plain text version, an unknown email, 401 and 409, and a Gmail failure.
- **Layout:** all 12 checks passed in Chromium (4 emails at 700, 390 and 320px). Compared the 3 emails with the original templates by eye at 700px. They match, except for the agreed changes and the filled-in details. Also looked at them at 390px.
- **Not checked:** real inboxes and email apps, such as Gmail, Outlook and Apple Mail. These can show emails differently from a browser. The full F1 to F16 checks were not rerun.
**Cleanup:** deleted the scripts and screenshots. The test API stopped by itself.
**Decisions:** "Email templates" in `docs/DECISIONS.md` (30 Nov 2026).
**Plan check:** no boxes changed.
**Git:** committed and pushed to main: `Add profile, Assistant, error pages and emails`.
**Next:** commit and push once the user agrees. Then start F9 after the PT-18 answer.

### 2026-11-30 · Muhammad Yahya (git user) · F14, F15 and part of F16

**Asked:** build F14 and F15, then continue with F16 without repeating every test. Add 3 HTML emails, but they arrived cut off.
**Done:** no new tables, migrations, columns or packages.
- **F14:** `GET /users/me` also returns the phone, status, approval date and last active time. `PATCH /users/me` saves the name and phone. My profile has the Account, "Your details" and Change password cards.
- **F15:** `POST /assistant/messages` (`routes/chat.py`, `assistant_service.py`, `core/rate_limit.py`, `app/llm/`), and the chat in `features/assistant/`. The chat is kept in the open page while the user moves between pages. Added `GROQ_API_KEY` to `.env.example`.
- **F16:** GL-06 and GL-11, the offline banner with "Back online", and "Still loading" after 10 seconds. `useLoad` passes first-load server errors to `ErrorBoundary`. GL-05 and the splash screen now use shared components.
- **Fixed:** when the API crashed, its 500 reply had no CORS headers, so the browser reported a lost connection. `ServerErrorMiddleware` fixes this.
**Verified by Claude Code:**
- **F14 and F15 API:** all 35 checks passed, using Supabase's PostgreSQL and temporary copies of the migrated tables. They cover 401, 403 and 422, fields that cannot be changed, no logging, what is sent to the AI, live permissions, refusals, 11 kinds of bad AI reply, no connection or key, the rate limit, and saving no chats. A local server stood in for Groq, with a made-up key.
- **F14 and F15 browser:** all 330 checks passed. Layout: 220 checks at the 3 desktop and 8 mobile sizes, covering 13 states and the Assistant button on 7 pages. Flows: 110 checks on desktop, phone and in Edge. There were no page errors.
- **F16:** all 5 API checks and 130 browser checks passed at the same sizes, using Chromium. The browser checks used a faked API and real 10-second waits. A browser also read a real API crash as a 500. They include a short chat check on the final build, GL-05 and the splash screen. The only page messages were the expected ones from forced errors.
- **Compared by eye:** AC-01, CH-01 to CH-07, GL-05, GL-06, GL-07, GL-11 and GL-13. They match, except for the approved changes and sample values. Looked at a selection of mobile states; the rest only had the automatic checks. GL-01's PNG was taken during its animation, so its final state could not be compared.
- **Not checked:** real Groq replies, so how well it answers and refuses is not known. Also real emails, real phones, Safari, Firefox, several users at once, a before-and-after comparison of the other screens, and the full F1 to F8 checks. The F14 and F15 checks ran before F16 was added. After that, only the short chat check and the profile page's loading were checked again.
**Cleanup:** the test servers stopped by themselves. Deleted the scripts, builds and screenshots. The user's Groq key is only in the ignored `.env`, and was not used.
**Decisions:** the F16 answers, and the F14 to F16 details, are in `docs/DECISIONS.md`.
**Plan check:** F14 is done. F15 has one box open: real replies and the designed examples. F16 has three open: the GL-13 patient loader, the unsaved-changes dialog and the final check.
**Git:** committed and pushed to main: `Add profile, Assistant, error pages and emails`.
**Next:** replace the Groq key. Commit once the user agrees, then start F9 after the PT-18 answer.

### 2026-11-30 · Muhammad Yahya (git user) · F14 to F16 answers

**Asked:** answered the F14 to F16 questions, and asked how the Assistant's memory will work before it is built.
**Done:** recorded the answers in `docs/DECISIONS.md`, updated the plan, and replaced the open questions with the ones that are left. Explained the memory design to the user, then recorded their answers to the follow-up questions (1A, 2A, 3B and 4A). No code was changed.
**Verified by Claude Code:** nothing to run. Read Groq's official documents and how the app reads permissions:
- `openai/gpt-oss-120b` supports strict JSON replies, low reasoning effort, and leaving its reasoning out of the reply.
- Nothing in Groq's API reference says the chat API remembers earlier messages. It describes `messages` as "the conversation so far", so MCDSS must send the recent chat each time.
- The limits page covers the Developer plan: 8,000 tokens a minute and 200,000 a day, shared by the whole account. The Free plan's limits are not listed there.
- None of the pages read has a list of supported countries or mentions Pakistan. Part of the services agreement was only read as a summary, and Groq's terms of use were not read.
**Decisions:** "F14 to F16 answers, 30 Nov 2026" in `docs/DECISIONS.md`.
**Plan check:** no boxes ticked. The plan now has the new build order and the F14 and F15 changes.
**Git:** committed and pushed to main with the password icon fix: `Hide Edge's extra password button`.
**Next:** get the go-ahead, then build F14, followed by F15.

### 2026-11-30 · Muhammad Yahya (git user) · Password icon fix, F14 and F15 planning

**Asked:** remove the second, black show-password icon. Say whether the suspended message was corrected. Plan F14 and F15 before F9 to F13.
**Done:**
- **Password icon:** Microsoft Edge adds its own show-password button. `components.css` now hides it in every password field, so only the app's teal one is left. Confirm password and the My profile fields have no button, as designed.
- **Suspended message:** already corrected in `2653062`. No change needed.
- **F14 and F15:** listed the questions under "Open questions" and updated the D1 recommendation. No F14 or F15 code was written.
**Verified by Claude Code:** used a faked API, so no real accounts, database or emails were used.
- **Password icon:** compared the builds before and after the fix in real Edge 158 at desktop and phone size, and in Chromium at desktop size. Covered all 8 password fields on sign-in, register, reset password and My profile. All 48 pixel checks were as expected: the black icon was in all 16 Edge screenshots before and none after, and never in Chromium. Looked at the 16 Edge desktop screenshots by eye. The app's own button still shows and hides the password.
- **Suspended message:** in Edge, at desktop and phone size, the heading, date and time, reason and contact line are each on their own line, and the page fits the screen. The API's reply was read in the code, but not tested again.
- **Failed check:** 16 of the 74 browser checks failed because Edge does not let scripts read this button's style, in either build. They could not show whether the fix works, so the pixel checks replaced them. The other 58 passed, with no page errors.
- **Not checked:** real phones, other browsers, the other mobile sizes, and the other screens. The new rule only affects Edge's own button.
**Cleanup:** deleted the scripts, builds and screenshots. The test server stopped by itself, and the user's servers were not touched.
**Decisions:** none yet.
**Plan check:** no change.
**Git:** committed and pushed to main: `Hide Edge's extra password button`.
**Next:** commit the fix once the user agrees. Get the F14 and F15 answers and a go-ahead, then build F14 first.

### 2026-11-30 · Muhammad Yahya (git user) · F8 wrap-up

**Asked:** run `/wrap-up` on this session's work.
**Done:** checked F8 again, including the gaps left by the first checks. Nothing failed, so no code changed after `c3086d1`. Updated this file only.
**Verified by Claude Code:** used the same method as the F8 entry below, but copied the temporary tables from the real migrated ones (migration `0014`, with all 13 foreign keys). The shared tables were only read. No emails were sent.
- **API:** all 22 checks passed. They cover 401, 403 (missing dashboard permission, wrong role, suspended sign-in), invalid sign-in details (422), every number against the database for both roles, only their own patients, each view permission, the start of the week, hard deletes and approving a registration.
- **Layout:** all 176 checks passed: 16 states at the 3 desktop and 8 mobile sizes. New on mobile: each view permission off, all of them off, RD-02 without Add patient, a failed load, and the Review panel (also with very long text).
- **Flows:** all 33 checks passed: 16 on desktop, the same 16 on a phone, and signed-out users. They include the numbers on screen against the API. There were no page errors or console warnings.
- **Compared by eye:** RD-01, RD-02, AD-01 and AD-02 beside their PNGs, and RD-01 on a phone beside `m-dashboard`. They match, except for the differences listed in the F8 entry. AD-02's PNG also shows sidebar counts with nothing pending; the app correctly shows none. Also looked at AD-01 on a phone, and at 6 of the states without a PNG at 390px and 667x375. The other states and sizes only had the automatic checks.
- **Project rules:** the largest new file is 89 lines. Nothing is outside the scope, and there are no X-ray images, test files, test setup or screenshots.
- **Not checked:** as in the F8 entry, except that the tables now come from the migrations.
**Cleanup:** the test servers stopped by themselves, and the scripts and test build were deleted. The shared tables have no test accounts, patients, records, X-rays or change requests. The screenshots were deleted after reporting.
**Decisions:** none. The new questions are under "Open questions".
**Plan check:** no change. All 3 F8 boxes stay ticked, using temporary records. F6's last two boxes and F7's first box stay open until F9 to F15.
**Git:** F8 (`c3086d1`) and this entry (`Update progress log after dashboard checks`) are committed and pushed to main.
**Next:** get the PT-18 answer, then propose the F9 plan.

### 2026-11-30 · Muhammad Yahya (git user) · F8

**Asked:** build both dashboards in full, with options 1A, 2A, 3A and 4A.
**Done:**
- **Backend:** `GET /dashboard` returns separate content for each role, built in `api/admin_dashboard.py` and `api/clinician_dashboard.py` with a matching service for each. `change_request_service.py` reads change requests, `schemas/change_request.py` has the format of `details`, and `core/display_ids.py` makes the `PT` and `XR` IDs. No migrations, tables, columns or packages.
- **Frontend:** RD-01, RD-02, AD-01 and AD-02 in `features/dashboard/`. The sidebar also counts change requests. Review opens the AD-05 panel, and the open request is now in the Registrations page's address. Added `Badge` and `formatCount`. `/patients/<id>` shows only a heading until F9.
- **Fixed during the checks:** the Head's numbers now use one query (7 statements in total instead of 10), because the sidebar loads them on every page. Small links have larger tap areas on touch screens, and very long names in the top bar no longer make the page scroll sideways.
**Verified by Claude Code:** used the real app with Supabase's PostgreSQL, but every table was a temporary one that only the test connection could see. The shared tables were only read: to count the existing records and copy the permission list. No emails were sent. Playwright used Chromium, with the clock set to 27 Nov 2026 to match the designs. The final results:
- **API:** all 44 checks passed. They cover 401; 403 for a missing dashboard permission, a suspended sign-in and a radiologist using admin lists; each role's data; only their own patients; counts against the database; each view permission; week boundaries; hard deletes; a full queue; and the AD-03 and AD-09 lists, which share changed code. Over the internet to Supabase, one load took about 1.5s for the Head and 2.2s for a radiologist.
- **Layout:** all 96 checks passed: 8 states at the 3 desktop and 8 mobile sizes, including empty cards and very long text, plus a check for the university text. Compared RD-01, RD-02, AD-01 and AD-02 with their PNGs, and RD-01 on a phone with `m-dashboard`, by eye. They match, except for sample values, the Assistant button (F15) and the phone table, which scrolls inside its card. Also looked at a selection of the other states, but not every size.
- **Flows:** all 30 checks passed: links, the Review panel, approving a registration and the new counts, a failed load and Try again, each view permission, Add patient turned off, admin pages as a radiologist, the phone menu and signed-out users. There were no page errors or console warnings.
- **Other desktop screens, before and after:** 40 of 45 screenshots were identical, and 5 differed by 1 to 3 faint pixels. Comparing the old build with itself also gave a 2-pixel difference in one screenshot, so this is rendering noise. Sidebar counts were hidden because the new one is expected. The old build was given the pending count in its old place in the API response.
- **Not checked:** real patients, records, X-rays and change requests, because their features are not built. Also real phones, Safari, Firefox and simultaneous requests (the test API handled one at a time). The full F1 to F7 checks were not rerun. The temporary tables came from the models, not the migrations.
**Cleanup:** stopped only the two test servers; the temporary tables disappeared with the connection. An earlier session's test server is still running on port 8010 and was left alone. The shared activity log gained two permission changes (30 Nov, 00:39) before this test server existed. They could be from port 8000 or 8010, and were left alone. Deleted the scripts and test builds. `npm init` created a `package.json` in the repository root by mistake; it was removed straight away. The screenshots were deleted after reporting.
**Decisions:** display IDs, `ChangeRequest.details`, empty cards and view permissions (`docs/DECISIONS.md`, 30 Nov 2026). Smaller details are under "Dashboards (F8)" there.
**Plan check:** all 3 F8 boxes are ticked, using temporary records. Check each count and list again with F9 to F13. F6's last two boxes and F7's first box stay open.
**Git:** committed and pushed to main: `Add radiologist and Head dashboards`.
**Next:** start F9 (patients) after the user's go-ahead. F9 must create the display IDs and write log details as `ID · patient name`. Ask about the PT-18 text (D19) first.

### 2026-11-30 · Muhammad Yahya (git user) · F8 planning

**Asked:** start the session. Then answered the first two F8 questions.
**Done:** recorded the answers and listed the remaining F8 questions under "Open questions". No code was changed.
**Verified by Claude Code:** nothing to run. Read the F8 screens, the screens that show IDs and change requests, the existing code and tables, and figures 3.1, 5.3, 5.4, 5.4.1, 5.4.3, 5.4.5, 5.6 and 5.7. Figure 5.6 has no change request states. Did not check the database.
**Decisions:** build all of F8 now; "this week" means Monday to today in Pakistan time (`docs/DECISIONS.md`).
**Plan check:** no F8 criteria met yet.
**Git:** committed and pushed to main: `Add radiologist and Head dashboards`.
**Next:** get answers to the F8 questions and a clear go-ahead, then build F8.

### 2026-11-29 · Muhammad Yahya (git user) · Web and mobile

**Asked:** make every screen built so far work in mobile browsers without changing the web design. Then update the design files and rules, so every current and future screen works on both.
**Done:**
- **Phone menu:** phones had no way to change page or sign out. `MobileMenu` opens the sidebar's links from the top bar. `Dialog` can now close when the user taps outside it (only the menu uses this), and returns the focus when it closes.
- **Tables:** only the table scrolls sideways, inside `.mc-table-scroll`. The toolbar and pager stay in place, as in `m-patients`.
- **`responsive.css`:** long text wraps, tall dialogs scroll, pages allow for the browser's address bar, field text is 16px on touch screens, and small tap areas are larger. `index.html` asks the browser to resize the page when the on-screen keyboard opens.
- **Docs:** a new "Web and mobile" section in `design-guidelines.md`, with matching updates in every other project `.md` file except the diagrams index, which is not affected. There is no `design.md`; the design rules are in `design-guidelines.md`. The design boards are unchanged.
**Verified by Claude Code:** Playwright with Chromium and a faked API, so no real accounts, database or emails were used.
- **Mobile:** all 401 checks of 45 screens and states passed, with very long values. They covered the sizes in `CONVENTIONS.md` with touch, plus a 920px window. Before the changes, only 27 of 308 checks had no problems, but that check was stricter: it also expected larger tap areas and a menu on tablets, and did not allow tables to scroll. So the two numbers cannot be compared directly. Selected screenshots were also checked by eye. The phone sign-in layout matched `m-sign-in` side by side, except for the 16px field text. Tables and the top bar follow `m-patients`; the Patients and Dashboard content is not built yet.
- **Desktop:** with normal data, all 132 screenshots (1024, 1280 and 1440px wide) matched the last commit exactly. With very long values, some screens look different because text now wraps and tables scroll on their own.
- **Flows:** all 32 checks passed (menu, focus, turning the phone, sign-out, table scrolling, and dialogs on phone and desktop). There were no page errors or console warnings, and the frontend builds.
- **Not checked:** real phones, Safari, Firefox, and a real on-screen keyboard or address bar. The full F1 to F7 checks with the real API were not run again; the backend did not change.
**Cleanup:** deleted the scripts and screenshots. The user's servers were not used or stopped.
**Decisions:** "Web and mobile" in `docs/DECISIONS.md`.
**Plan check:** mobile is now part of every feature. The F16 box stays open for the final check of all screens.
**Git:** committed and pushed to main: `Make all screens work on mobile`.
**Next:** start F8 (dashboards) only after their go-ahead. The email templates and the rejected message's layout are still undecided.

### 2026-11-29 · Muhammad Yahya (git user) · Larger suspended alert

**Asked:** make the suspended message a large coloured alert, with the title, date and time, and reason on separate lines. Keep migrations `0013` and `0014`. Commit and push everything.
**Done:**
- `SuspendedAlert` replaces the small message: a red header, "Date and time", "Reason for suspension", then who to contact. Removed the labelled details that the earlier version added to `Alert`.
- Suspensions now save the UTC date and time, not just the date, in `status_reason`. The API sends `suspended_at` in place of `suspended_on`. No database or diagram changes. No account was suspended with only a date, so nothing had to be converted.
- Both migrations are unchanged.
**Verified by Claude Code:** all 16 checks passed (real API and Supabase, temporary accounts, Playwright with Chromium, separate test servers, no emails sent), with no page errors, console warnings or server errors. The Head suspended a radiologist, who saw the alert both while signed in and when signing in, and could sign in again after being reactivated. The checks also cover the Head's page and dialog, line breaks, a 500-character reason on desktop and phone (with a changed API reply), the unchanged rejected and wrong-password messages, and the fixed layout, including the recovery pages. Looked at the desktop and phone screenshots, and the build works. **Not checked:** the full F1 to F7 checks were not rerun after this change.
**Cleanup:** deleted the temporary accounts, log entries, scripts and screenshots, and stopped only the test server. The user's accounts and servers were not changed.
**Decisions:** the suspended alert and keeping both migrations are in `docs/DECISIONS.md`.
**Plan check:** no change.
**Git:** committed and pushed to main: `Add radiologist management and activity log`.
**Next:** start F8 (dashboards) only after the user's go-ahead. The email templates and the rejected message's layout are still undecided.

### 2026-11-29 · Muhammad Yahya (git user) · Fixed layout and suspended message

**Asked:** keep the sidebar and the branding side fixed, and make the suspended message easier to read. Also asked whether migrations `0013` and `0014` are both needed.
**Done:**
- The sidebar stays in place while the page scrolls (`screens.css`). The branding side keeps the window's height on the sign-in, register and recovery pages (`auth.css`). Phones keep their own layout.
- The suspended message shows "Suspended on" and "Reason" on their own lines. The API sends them separately in `suspension`, and `Alert` can show labelled details.
- Migrations: advised keeping both `0013` and `0014`. The user has not decided, so neither was changed.
**Verified by Claude Code:** all 22 checks passed (real API and Supabase, temporary accounts, Playwright with Chromium, separate test servers, no emails sent), with no page errors, console warnings or server errors. They cover scrolling, short windows, the sign-out dialog, typing and errors at three window sizes, phones, and long reasons with line breaks. The short-reason screenshot used a changed API reply. Looked at the screenshots, and the build works. **Not checked:** the recovery pages were not opened (they use the same layout), and the earlier API, browser and screen checks were not rerun.
**Cleanup:** deleted the temporary accounts, scripts and screenshots. The user's accounts and servers were not changed.
**Decisions:** the fixed layout and the new suspended message are in `docs/DECISIONS.md`.
**Plan check:** no change.
**Git:** committed and pushed to main: `Add radiologist management and activity log`.
**Next:** the user decides about the migrations and the commit. Ask before pushing. Start F8 only after the user's go-ahead.

### 2026-11-29 · Muhammad Yahya (git user) · F5, F6 and F7

**Asked:** commit and push F4, then build F5, F6 and F7, and ask about anything unclear.
**Done:**
- Committed and pushed F4 and the migration names (`7ebdb5a`), after searching the staged files for private values and finding none.
- **Backend:** the radiologist list, details, suspend, reactivate and permissions (`radiologist_service.py`, `access_service.py`); the activity log with filters, pages and CSV export (`activity_log_service.py`); permission checks for routes (`require_permission`); "Last active"; and Pakistan time (`core/local_time.py`).
- **Frontend:** AD-09 to AD-16, AD-23, AD-24, AD-28 and AD-29 in `features/admin/radiologists/` and `features/admin/activity-log/`. The approve, reject, suspend and reactivate dialogs now share `ConfirmDialog`. Permissions are reloaded on each page, and the sidebar hides Patients when needed. Rejected badges are now grey.
- **Database:** ran migration `0014` on the shared Supabase database. It added 10 permissions for the Head Radiologist's role and allowed them for the existing Head. No tables changed.
- Figures followed: 3.5, 5.3, 5.4, 5.4.1, 5.4.3 and 5.4.4 (activity log only), with the approved changes in `docs/DECISIONS.md`.
**Verified by Claude Code:** (real Supabase, temporary accounts, and separate test servers on ports 8010 and 5199 that saved emails to a file)
- **F5 to F7 API:** all 96 checks passed. They cover 401 and 403, search and filters, suspending and reactivating, ending sessions, repeated and simultaneous changes, separate permissions that apply straight away, what is and is not logged, whole-day dates in Pakistan time, pages, and a safe CSV. The first run's access token expired after 5 minutes, so the script was changed to renew it. The setup script was checked in memory.
- **F1 to F4 API again:** all 69 and 59 checks passed. Only frontend code changed after the API checks.
- **Browser flows (Playwright, Chromium, final code):** all 154 checks passed (65 for F1 to F3, 39 for F4 and 50 for F5 to F7), with no page errors, console warnings or server errors.
- **Screens:** 69 comparisons with the HTML boards, with the API replies faked. 50 match exactly, 18 differ by 1 to 18 pixels, and AC-04 differs by 156 as before. For F5 to F7, 12 of 19 match exactly, all at desktop size. AD-09 and AD-23 were compared as full pages, AD-14 as its panel, and the rest as matching parts. The comparisons leave out the change request count and the Assistant button. AD-23 used the same record text in both. On AD-11, only single lines of the activity and permissions lists were compared. Suspended and rejected details pages have no design.
- **Bugs found and fixed:**
  - On a slow connection, the new permission check's late reply could replace the idle timeout dialog. A browser check caught this. The cause was confirmed with a 4-second delay. After the fix, the timeout and sign-out were checked with 1.5 and 4-second delays.
  - A long email could spill out of the Account card. Long emails and reasons now wrap, checked with very long examples.
- **Build:** works.
- **Not checked:** undoing migration `0014` on the database, browsers other than Chromium, and opening the CSV in Excel. The patient actions and their permissions do not exist yet.
- **Cleanup:** deleted the temporary records, scripts and screenshots, and stopped only the test servers. The user's servers were not stopped. Apart from migration `0014`, nothing was done to the user's accounts. Their activity log entry is unchanged.
**Decisions:** "Last active", the Permissions card, separate permissions and the Head Radiologist's permissions are in `docs/DECISIONS.md`. So are the details the user has not confirmed.
**Plan check:** all F5 criteria are ticked. Two F6 criteria and one F7 criterion stay open until the features they cover are built.
**Git:** committed and pushed to main: `Add radiologist management and activity log`.
**Next:** commit when the user agrees, and ask before pushing. Start F8 (dashboards) only after the user's go-ahead. The email templates are still undecided.

### 2026-11-29 · Muhammad Yahya (git user) · Migration names and settings

**Asked:** put `FRONTEND_ORIGIN` and `VITE_API_URL` back in `.env.example`, name the migration files after the class diagram, and say which Supabase email services need to be turned on.
**Done:**
- Added both settings back to `.env.example` with their default local addresses. Claude Code had misunderstood the earlier answer and left them out.
- Renamed 12 of the 13 migration files. Those that create tables use the class names in figure 5.3, and `0003_permissions.py` uses the link's name. `0013` starts with `AccessControl`, because it adds rows to that table. `0012_protect_alembic_version_table.py` keeps its name, because it protects Alembic's own table, which is not in the diagram. Only the file names changed.
- Email answer: none. The backend sends all three emails (password reset, approval and rejection) through Gmail, and Supabase is used only as the database. The text is in `backend/app/services/email_service.py`.
- Recorded the naming rule in `CLAUDE.md`, `docs/CONVENTIONS.md` and `docs/DECISIONS.md`.
**Verified by Claude Code:** the contents of the renamed files and the SQL from all the migrations are unchanged (ignoring the random IDs in `0013`). Supabase is at `0013`, the latest migration, and Alembic finds no differences from the models. Nothing was run or changed on the database. The app code did not change, so the API and browser checks were not rerun.
**Decisions:** the migration names.
**Plan check:** no change.
**Git:** committed and pushed to main: `Add registration approval and rejection`.
**Next:** F5, F6 and F7 (the user gave the go-ahead). The emails stay as plain text until the user decides on templates.

### 2026-11-29 · Muhammad Yahya (git user) · F4

**Asked:** leave the two settings out of `.env.example`, commit and push F0 to F3, and start F4.
**Done:**
- Committed and pushed F0 to F3 (`48bb961`), after searching the staged files for private values and finding none.
- **Backend:** approve and reject (`registration_service.py`), activity log entries for both (`activity_service.py`), default permissions, the saved pending count (`dashboard_service.py`), `GET /dashboard`, and approval and rejection emails. Registration now saves the sent time. `status_reason.py` reads and writes the dates kept in that field.
- **Frontend:** the Registrations page (AD-03 to AD-08) in `features/admin/registrations/`, the count in the sidebar and the Pending tab, and shared dialog, drawer, tabs, badge, empty state and reason field components. Messages now disappear after 5 seconds, as designed.
- **Database:** ran migration `0013` on the shared Supabase database. It adds 11 permission rows and changes no tables. Corrected the saved pending count from 0 to 1 with the app's own code.
- Figures followed: 3.5, 5.3, 5.4 and 5.4.3, with the approved changes in `docs/DECISIONS.md`.
**Verified by Claude Code:** (real Supabase, temporary accounts, and a stand-in that saved emails to a file)
- **F4 API:** all 59 checks passed. They cover 401 and 403, required reasons, default permissions, emails, log entries, repeated and wrong decisions, decisions and registrations at the same moment, the pending count, and a forced failure that changed nothing.
- **F4 flows (Playwright):** all 39 checks passed on the final code: register, approve and sign in; reject, see the reason and then be approved; failed saves; a request decided elsewhere; double clicks; Escape; load errors; and empty tabs.
- **F1 to F3 again:** all 69 API and 65 browser checks passed. They ran before the final AD-05 spacing fix, which changed only the drawer. One browser check was updated for the new Registrations heading.
- **No errors:** there were no page errors, console warnings or server errors in these runs.
- **Screens:** F4 was compared with the HTML boards at desktop size only, with the API replies faked. AD-04, AD-06 and AD-07 match exactly. AD-03 differs by 22 pixels, AD-05 by 3, and each AD-08 message by 4. Found and fixed a 2 px spacing error on AD-05. The comparisons leave out the licence number, the change request count and the Assistant button. The page behind the AD-05 panel was not compared, because its board leaves out the tabs and some columns. The Approved and Rejected tabs have no design. The 43 earlier comparisons gave 35 exact matches. The other 8 differ by the same amounts as before.
- **Build:** works.
- **Not checked:** real approval and rejection emails, undoing migration `0013` on the database (only its SQL was checked), and browsers other than Chromium.
- **Cleanup:** deleted the temporary records, log entries, scripts and screenshots, and stopped only the temporary servers. The user's pending account and Head Radiologist account were not changed. No decision was made on the pending account.
**Decisions:** the sent date, licence number, approving rejected requests, and logging account decisions (D20, option B) are in `docs/DECISIONS.md`. So are the details the user has not confirmed.
**Plan check:** all F4 criteria are ticked, so F4 is done. F8 adds the pending count to the dashboard.
**Git:** committed and pushed to main: `Add registration approval and rejection`.
**Next:** commit when the user agrees, and ask before pushing. Start F5 (radiologists, suspend, reactivate) only after the user's go-ahead.

### 2026-11-29 · Muhammad Yahya (git user) · F0 to F3: full retest

**Asked:** the user has tested the app themselves and asked for everything to be retested.
**Done:**
- Found the real Gmail address and app password in `.env.example`, which Git commits. Blanked them there; the same values are still in `.env`. They were never committed, staged or pushed. A search for the main private values (database, JWT, Gmail, and the Head Radiologist's email and password) found none in the files Git could commit or in its history. None of the `.env` values of six or more characters, apart from the public addresses, are in the built frontend.
- `FRONTEND_ORIGIN` and `VITE_API_URL` are no longer in `.env.example`. They were added back later (see "Migration names and settings"). The code has defaults for both.
- No code changes.
**Verified by Claude Code:** the test scripts were restored from this session's log. The database checks were rewritten.
- **Database (real Supabase):** all 14 checks passed: tables, migrations, security settings, delete rules, encryption, the Head Radiologist, clinician dashboards and hard delete (undone afterwards). The public roles were checked for reading only, so the user's own records were not at risk.
- **API:** all 69 checks passed, with no server errors. `/health` returns 200. The password in `.env` matches the Head Radiologist's saved password. Their sign-in was not tried this time, but it worked in the earlier check.
- **Browser flows:** all 65 checks passed on the final code, with no page errors, console warnings or server errors.
- **Screens:** in the full run, 34 of 43 comparisons matched exactly. Seven differed by 1 to 15 pixels and AC-04 by 156, mainly its padlocks, all the same as before. GL-01 differed by 543 pixels because its animation was at a different moment. Of five repeat runs, four matched exactly and one differed by 711 pixels. The limits in the F1, F2 and F3 entry still apply.
- **Build:** works.
- **Not checked:** real email (it was not sent again; Gmail accepted one in the entry below), and browsers other than Chromium.
- **Cleanup:** deleted the temporary records, scripts and screenshots, and stopped only the temporary servers. The pending radiologist account that already existed and the Head Radiologist were not changed.
**Decisions:** none new.
**Plan check:** no change. F0 to F3 are done.
**Git:** committed and pushed to main: `Add sign-in, registration and password reset`.
**Next:** F4 (the user gave the go-ahead). Before each commit, check that `.env.example` has no real values.

### 2026-11-29 · Muhammad Yahya (git user) · F3: real email check

**Asked:** test Gmail, now that its values are in `.env`. Do not commit.
**Done:** sent one real reset email to the project's own Gmail address. No code changes.
**Verified by Claude Code:** all 11 checks passed with the real API, Supabase and Gmail. Gmail accepted the email. Its link was valid and set a new password, and could not be used again. The old password stopped working and the new one signed in. A temporary script kept a copy of the link as it was sent, so the inbox was not opened. **Not checked:** whether the email arrived, or went to spam. The link was used through the API; the browser flow was checked earlier with a stand-in for Gmail. The temporary account and script were deleted, and no private values were shown.
**Decisions:** none new.
**Plan check:** all 4 F3 criteria are ticked, so F3 is done.
**Git:** committed and pushed to main: `Add sign-in, registration and password reset`.
**Next:** the user checks the inbox. Commit when the user says so, and ask before pushing. Start F4 only after the user's go-ahead.

### 2026-11-29 · Muhammad Yahya (git user) · F1, F2 and F3

**Asked:** build F1, F2 and F3, check everything, and ask about anything unclear.
**Done:**
- **Backend:** sign-in, refresh, sign-out, registration, password reset and change password; role checks; `GET /users/me`; and the Head's list of registrations (API only). Main files: `api/routes/`, `services/` and `core/tokens.py`. No database changes.
- **Frontend:** AU-01 to AU-17, GL-01, GL-03, GL-04, GL-05 and GL-12, the sidebar and top bar, dashboard headings (RD-01 and AD-01), and the change password card (AC-03 to AC-05). F8 adds the rest of the dashboards and F14 the rest of My profile.
- **Setup:** added PyJWT, and `JWT_SECRET`, `VITE_API_URL` and the Gmail values to `.env.example`. Generated a `JWT_SECRET` in this computer's `.env` without showing it. Vite now reads the root `.env`.
- Figures followed: 3.2, 3.3, 5.3, 5.4, 5.4.1, 5.4.2 and 5.6.
**Verified by Claude Code:**
- **API (real Supabase, temporary accounts):** all 69 checks passed (first reported as 68, a counting mistake). They cover every account status, 401 and 403 cases, invalid, expired and wrong-type tokens, suspending a signed-in user, every password rule, duplicate emails, single-use and expired reset links, signing out other devices, and no log entries. The real Head Radiologist can sign in.
- **Flows (Playwright, real API):** all 65 checks passed, including returning to the requested page, two tabs, and the 28- and 30-minute limits (by moving the browser's clock), with no page errors, console warnings or server errors. Afterwards, only the GL-05 icon and one line of AU-14 text changed. The flows were not rerun, but both screens were compared again.
- **Screens:** 43 comparisons with the HTML boards, with the API replies faked. Full pages were compared where a full board exists; otherwise, only the matching parts. 35 match exactly and 7 differ by 1 to 15 pixels. AC-04 differs by 156 pixels, mainly its padlocks. Only AU-01, AU-12, AU-13 and GL-05 were also compared at phone size. The comparisons allow for the approved changes: the licence number, the strength colours and text, the AU-06 reason and no COMSATS text. They also leave out the sidebar counts, which are not built yet. The new screens were not compared with the PNGs pixel by pixel, because text is drawn differently on this computer.
- **Bugs found and fixed:** a successful password reset showed an error; moving between pages could delay the session refresh; the idle timer did not run on Access denied; and (in development only) the session-ended message was missing when the app was reopened after 30 minutes.
- **Other problems:** one database connection error while resetting the temporary accounts. The cause is unknown, and the retry worked. Trying to start a second Vite server broke the user's dev server for a short time. It was fixed without stopping it.
- **Not checked:** sending a real email (a temporary stand-in saved the emails instead), and browsers other than Chromium.
- **Cleanup:** deleted the temporary records (the checked tables are back to their earlier counts), scripts and screenshots.
**Decisions:** Gmail SMTP (D3), the suspended message and the strength meter are in "Answers from 29 Nov 2026" in `docs/DECISIONS.md`. Details the user has not confirmed are in the next section of that file.
**Plan check:** all F1 and F2 criteria are ticked (the Head's registrations screen is F4). F3 has 3 of 4; resetting by a real email is still open.
**Git:** committed and pushed to main: `Add sign-in, registration and password reset`.
**Next:** add the Gmail values to `.env`, check a real reset email and finish F3. Commit when the user agrees, and ask before pushing. Start F4 only after the user's go-ahead.

### 2026-11-29 · Muhammad Yahya (git user) · F0 finished: database created

**Asked:** run the migrations, now that `.env` is ready.
**Done:**
- Checked `.env` without showing its values, and checked that the `public` schema had no tables.
- Ran migrations `0001` to `0012` on Supabase and added the Head Radiologist. The team shares this database, so neither step needs to be repeated. From now on, never edit these migrations; add a new one.
**Verified by Claude Code (on Supabase):**
- **Tables:** the 11 tables match the models, the delete rules are correct and the connection is encrypted.
- **Security:** Row Level Security is on for all 12 tables (including `alembic_version`), with no policies. In every table, the database roles Supabase's public API uses (`anon` and `authenticated`) saw no rows and deleted none. Inserting was tried on `access_control` only and refused. Updates and real requests to Supabase's API were not tried.
- **Head Radiologist:** the details match `.env`, and the password is stored as a bcrypt hash. The account is approved and has the `ACCESS_DASHBOARD` permission and both dashboards. Running the script again changes nothing.
- **Hard delete:** removes the patient's records, X-rays and diagnoses, but keeps their log entries and requests. Checked in a transaction that was undone, so no temporary records were saved.
- **API:** `/health` returns 200. The first request took 5.4 s, including connecting to Supabase, and the second took 0.8 s. The 503 case was checked earlier. There are no protected endpoints yet, so there are no 401 or 403 cases to check.
- **Screens:** none changed. The AU-01 result is in the entry below.
**Decisions:** none new.
**Plan check:** all 6 F0 criteria are ticked, so F0 is done.
**Git:** committed and pushed to main: `Add sign-in, registration and password reset`.
**Next:** commit when the user agrees, and ask before pushing. Start F1 (sign in, sign out, sessions, role routing) only after the user's go-ahead.

### 2026-11-29 · Muhammad Yahya (git user) · F0: separate migrations, no university text

**Asked:** put each migration in its own clearly named file, with no "Phase 1", and remove the COMSATS text from every screen.
**Done:**
- Replaced `0001_create_phase_1_tables.py` with one migration for each of the 11 tables, plus `0012_protect_alembic_version_table.py`. The old migration had not been pushed or run from this project (no `.env` yet).
- Removed "Phase 1", "F0" and "F1" from the code comments.
- Removed the university text from `AuthLayout` and `auth.css`, keeping the rest of the layout in place. The splash screen is not built yet, so its rule is in the docs.
- Added both rules to `CLAUDE.md`, `docs/CONVENTIONS.md`, `docs/DECISIONS.md` and `docs/SCREENS.md`, and updated the F0 migration criterion in the plan.
**Verified by Claude Code:**
- **Migrations:** the generated SQL matches the models and turns on Row Level Security for every table. Each table is created after the tables it uses, and undoing drops them in reverse order. Not run on Supabase.
- **Screens (Playwright):** with that text hidden in the boards, AU-01 had no pixel differences in the first run. The phone layout differed by 8 pixels in the first run, which could not be reproduced, and by none in the next three. The text is not on the page or in the build, and the build works.
**Decisions:** both rules are in "Answers from 29 Nov 2026" in `docs/DECISIONS.md`.
**Plan check:** still 3 of 6 F0 criteria ticked.
**Git:** committed and pushed to main: `Set up backend, frontend and database migrations`. Combined with the F0 entry below, so the old migration file is not in the pushed history.
**Next:** finish F0 once `.env` is filled in: run the migrations and seed script, then check the tables, the Head Radiologist and `/health`. Then wait for the go-ahead for F1.

### 2026-11-29 · Muhammad Yahya (git user) · F0

**Asked:** start F0 (example env file, folder structure and the rest of the setup), and record and commit the progress.
**Done:**
- Backend (`backend/`): settings from the root `.env`, SSL database connection, error format, `GET /health`, models for the 11 Phase 1 tables, the first Alembic migration (with Row Level Security on) and the Head Radiologist seed script.
- Frontend (`frontend/`): Vite and React, routes, `Logo`, `AuthLayout` and the AU-01 layout. Signing in, the show-password button, and the register and forgot-password pages come with F1 to F3.
- CSS (`frontend/src/styles/`): the Phase 1 classes, with stacked overrides merged and 8th-semester and board-only classes left out.
- `.env.example`, `README.md` and the folder structure. Figures followed: 5.2, 5.3 and 5.4.
- Corrected the older "Not pushed" notes for `acdfe04`.
**Verified by Claude Code:**
- **Screens (Playwright):** AU-01 and `m-sign-in` match their HTML boards with no pixel differences. Both differ slightly from the PNGs, by the same amount as the boards do, because text is drawn differently on this computer. AU-01 loaded with no console or network errors, and submitting the form does not reload the page.
- **CSS:** all 57 boards look the same with the old and new CSS, at 1280 and 390 px wide (114 comparisons, no pixel differences). Hover and focus states were not compared. Found and fixed a missing splash progress bar and a 2 px spacing error on AU-01.
- **Backend:** the migration's SQL matches the models, and turns on Row Level Security for every table. On a temporary in-memory database (not Supabase), the seed adds the Head Radiologist only once, and a hard delete removes a patient's records, X-rays and diagnoses but keeps their log entries and requests. `/health` returns 503 when the database cannot be reached, and CORS allows only the frontend. There are no protected endpoints yet, so there are no 401 or 403 cases to check.
- **README:** the install and frontend build work in a clean copy. The migration and seed commands stop with an error naming `database_url` when it is blank.
- **Not checked (no `.env` yet):** connecting to Supabase, creating the tables, the Head Radiologist in Supabase, and `/health` returning 200.
**Decisions:** the user gave the go-ahead for F0. The setup details Claude Code chose are in `docs/DECISIONS.md`, not separately confirmed.
**Plan check:** F0 has 3 of 6 criteria ticked (layout and README, CSS, no test files). Still open: Supabase connected, migration run, Head Radiologist added.
**Git:** committed and pushed to main: `Set up backend, frontend and database migrations`. Combined with the entry above.
**Next:** once `.env` is filled in, run the migration and seed script, check the tables, the Head Radiologist and `/health`, and finish F0. Then wait for the go-ahead for F1.

### 2026-11-29 · Muhammad Yahya (git user) · Clinical records can be edited

**Asked:** why SFR-004 and SFR-005 were a problem. The user then said that clinical records can be edited.
**Done:**
- Replaced the "cannot be edited" rule in `docs/DECISIONS.md` and F11 of `docs/PHASE-1-PLAN.md`. The rule was in the first docs commit (`2c38953`) and the CL-01 text. SFR-005 stays as it is.
- Claude Code had wrongly asked for `updateClinicalData()` to be removed from figure 5.3. Recorded that it needs to go back, in `docs/DECISIONS.md` and the diagrams README.
- Added D21: how editing looks and which permission controls it, to ask at F11.
**Verified by Claude Code:** searched the docs, the clinical record designs and AD-14 for the old rule. There is no code to check.
**Decisions:** clinical records can be edited after saving (user). D21 is open.
**Plan check:** no criteria ticked; all F0 criteria are open.
**Git:** committed and pushed to main (`acdfe04`: `Update docs and diagrams to SRDS V2`).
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
**Git:** committed and pushed to main (`acdfe04`: `Update docs and diagrams to SRDS V2`).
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
**Git:** committed and pushed to main (`acdfe04`: `Update docs and diagrams to SRDS V2`).
**Next:** review this entry, commit the docs, then start F0 when the user gives the go-ahead.

### 2026-11-29 · Muhammad Yahya (git user) · Required SRDS diagram changes

**Asked:** list only the SRDS diagram changes that are required. The first list was far too long, and the user rejected it.
**Done:**
- Gave the user a shorter list.
- Recorded the `ActivityLog` table (D5) and `isAllowed` as confirmed in `docs/DECISIONS.md`, `docs/PHASE-1-PLAN.md` and `docs/CONVENTIONS.md`. The other changes on the list are not recorded until the user accepts them.
**Verified by Claude Code:** checked the list against the SRDS diagrams. There is no code to check.
**Decisions:** D5 (`ActivityLog`) and `isAllowed` are confirmed. D20 is open.
**Plan check:** no criteria ticked; all F0 criteria are open.
**Git:** committed and pushed to main (`acdfe04`: `Update docs and diagrams to SRDS V2`).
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
**Git:** committed and pushed to main (`acdfe04`: `Update docs and diagrams to SRDS V2`).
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
**Git:** committed and pushed to main (`acdfe04`: `Update docs and diagrams to SRDS V2`).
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
**Git:** committed and pushed to main (`acdfe04`: `Update docs and diagrams to SRDS V2`).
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
