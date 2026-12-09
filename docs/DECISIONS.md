# MCDSS decisions

This file records what the team has decided, and what is still open. Where a decision differs from the SRDS, the decision wins (see `CLAUDE.md` section 2).

**Rule for Claude Code:** never choose an open decision yourself. When a task depends on one, ask the user, show the options and the recommendation below, then record the answer here (date and who decided) and move it to "Decided".

## Open decisions (ask before building anything that depends on them)

"SRDS impact" says whether an option needs the SRDS to change. The team wants as few SRDS changes as possible, so options with no impact are preferred where they work.

| ID | Question | Options | Recommendation | SRDS impact | Needed by |
| --- | --- | --- | --- | --- | --- |
| D7 | Who builds what? | Proposal split, or another | Yahya: auth, patients, clinical records, Assistant, dashboard UI. Talal: admin portal, approvals, permissions, X-ray upload and validation. | None | Planning |

## Decided

### Name and email rules, checks on leaving a field, 9 Dec 2026
Decided by Talal Ahmed Tarar.
- **Names** (registration full name, My profile full name, and the patient name on Add patient, Edit patient and Request update): letters, spaces, full stops, hyphens and apostrophes only, starting with a letter, with at least 2 letters. Letters from any script are allowed. Checked in the form and by the API (`check_person_name()` in `backend/app/schemas/fields.py`).
- **Emails** (every form): letters, digits and `. _ % + -` before the @, with no dot at either end or twice in a row, then a domain with an ending of 2 or more letters. Same message as before.
- **When fields are checked:** a filled-in field is checked when the user leaves it, and every field when the form is sent. Empty fields are only flagged on Send. The messages stay the designed ones.
- **Reasons and clinical notes** (every reason box, and Presenting symptoms, Other results and Medical history on the clinical record): may contain numbers, but need at least 2 letters. Message: "Write this in words, not only numbers or symbols." (`check_words()` in `backend/app/schemas/fields.py`).
- **Change password:** a new password that is the same as the current one is refused with "Choose a new password that is different from your current one." Reset password (forgot password) does not check this, because the user may not remember the old one.
- **A file named .png or .jpg that is not an image** (found in the 9 Dec walkthrough): shown as damaged (XR-08, "The file could not be opened as an image…") instead of "This is a .png file. Chest X-rays must be PNG or JPEG.", which contradicted the name. Other non-images (such as .txt) keep the XR-06 message.
- **Add patient without "Add patients"** (found in the 9 Dec walkthrough): opened from a link, the page shows Access denied with "Adding patients is not enabled for your account.", as the upload page does. The API already refused.
- **Left as they are:** leading zeros in numbers ("0098" is saved as 98) and the licence number LN-000.
- **Live site emails:** Render's free plan blocks outgoing email, so registration codes and password emails fail on https://mcdss.onrender.com (they work on localhost). Not fixed: the internal evaluation (10 Dec) runs the whole walkthrough on localhost.

### Deployment and demo data (F17), 6 Dec 2026
Decided by Talal Ahmed Tarar.
- **Deployment:** one Render web service (Python, no Docker). FastAPI also serves the built React app from the same address, so the browser sees one site: the sign-in cookie works and Render provides HTTPS. The free tier sleeps after 15 minutes without use, so the app is opened before the viva (or the team pays to keep it awake).
- **Demo database:** a new, separate Supabase project for the deployed demo, with its own storage bucket. The shared development database is not used for the demo.
- **Demo data:** a seed script in `backend/app/scripts`, like `seed_head_radiologist`, adds the radiologists (one pending, one suspended), patients, clinical records and change requests through the services, so the activity log is filled as well. It uses the one existing Head Radiologist. Chest X-rays are then uploaded through the app; images never go in the repository.

### Unsaved changes (F16), 6 Dec 2026
Decided by Talal Ahmed Tarar.
- **Which forms ask GL-08 "Leave without saving?":** the page forms: Add patient, Edit patient, Request update, Add and Edit clinical record, Upload chest X-ray (a file chosen and not yet sent, being sent, or failed), My profile details, Change password, and Registration (also on its email code step). Not the dialogs or drawers with a reason box, where Cancel is already deliberate, and not Sign in or Forgot password.
- **How:** the app uses React Router's data router (`createBrowserRouter`) so a navigation can be held; the route table is unchanged. One guard for the whole app shows GL-08 for sidebar links, Cancel links, the back button and any other move to another page. Stay keeps the user on the page; Leave without saving goes on.
- **Refreshing or closing the tab:** the browser's own "Leave site?" prompt, only while a form has unsaved changes. Browsers allow nothing else there.
- **Smaller choices (Claude Code, following the above):** a form counts as changed when a value differs from the last saved one, so typing a value back as it was clears it. While a form is saving it does not ask, so a successful save can move on. Signing out and a session ending do not ask: GL-03 already asks and GL-12 already warns that unsaved changes are lost.

### Chest X-ray list and viewer (F13), 6 Dec 2026
Decided by Talal Ahmed Tarar.
- **Thumbnails (XR-01, PT-08):** the backend makes a small JPEG preview from the stored image when it is asked for one, and the browser keeps it. Nothing extra is stored.
- **The Head Radiologist and X-ray deletion:** no delete button for the Head on XR-12. X-rays are removed only when the Head approves a radiologist's deletion request (XR-16) on the Change requests page.
- **Smaller choices (Claude Code, following the above):**
  - An X-ray deletion request counts as the patient's one waiting request, so it uses the PT-13 and PT-14 banners ("You asked to delete chest X-ray XR-NNNNN").
  - Opening the viewer is logged as "Viewed chest X-ray" ("XR-NNNNN · patient name"). Loading the image or a thumbnail is not logged.
  - Deleting a patient, or approving an X-ray deletion, also removes the stored files, after the database change is saved.
  - Approving a request for an X-ray that is already gone is refused ("XRAY_DELETED"); the Head can still reject it.
  - Lines not on the boards, in the same style: "Viewing chest X-rays is not enabled for your account." (tab and viewer with "View chest X-rays" off), "Request deletion is not enabled for your account." (under the button), and on AD-19/AD-20 "Chest X-ray XR-NNNNN. The patient and their other records stay."
  - Zoom steps by 25%, from 5% to 400% of the real size; the percentage is of the real size, as on the board ("Fit · 38%").
- **Fixes after the F13 review (Talal asked for "all fixes", 6 Dec 2026):**
  - A view ("Viewed patient", "Viewed chest X-ray") is logged once when the same user opens the same record again within 10 seconds. React's development mode loads each page twice, which logged every view twice. A database lock stops two simultaneous requests both logging.
  - Full screen: where the browser has no Fullscreen API (Safari on iPhone), the viewer fills the window instead, above the Assistant button; Exit full screen or Escape closes it.
  - Stored files are removed in the background after the database change, with two more tries (after 2 s and 20 s) if storage cannot be reached, so the Head does not wait and a short outage leaves no file behind.
  - The list waits at most 5 seconds for file sizes, which are extra detail. Thumbnails are kept in the server's memory (the 200 most recent), as stored files never change; access is still checked on every request.
  - The upload page opened from a link shows Access denied when the patient is not theirs or "Upload chest X-rays" is off ("Uploading chest X-rays is not enabled for your account.").
  - **"Viewed patient" (decided by Talal Ahmed Tarar, 6 Dec 2026):** only opening the patient's own page (PT-08) is logged. `GET /patients/{id}` logs a view only with `?view=true`, which that page sends on its first load. The upload page, record form, Edit patient, Request update and the X-ray viewer load the patient without logging, and so does reloading the patient page after sending a request.
  - **Clinical record form (decided by Talal Ahmed Tarar, 6 Dec 2026):** opened from a link, it shows Access denied when the patient is not theirs or "Add clinical records" is off ("Adding clinical records is not enabled for your account."), as the upload page does. Adding and editing both need that permission, as in the API.
  - An unknown or deleted X-ray shows "Chest X-ray not found", built like PT-09. The rejection banner names the X-ray ("Deletion of chest X-ray XR-NNNNN rejected"), and AD-21 says "The chest X-ray stays as it is." for X-ray requests.

### Chest X-ray upload (F12), 6 Dec 2026
Decided by Talal Ahmed Tarar.
- **D2, formats and limits:** PNG or JPEG only, up to 10 MB, at least 1024 × 1024 px, as on the boards. DICOM is refused (XR-06), so pydicom is not used.
- **Storage:** a private Supabase Storage bucket, reached only by the backend with `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. Each file gets a random name, kept in `image_path`. An X-ray uploaded on one computer opens on the other.
- **D19, file details:** no new columns. The original file name is kept in the "Chest X-ray uploaded" log entry ("XR-NNNNN · patient name · file name"), as F10 does with the `REQ-` ID. Size and resolution are read from the stored file.
- **Libraries:** Pillow (real file type, full decode, resolution) and python-multipart (file uploads in FastAPI). OpenCV is not added, because Pillow covers every check.
- **Smaller choices (Claude Code, following the above):**
  - The browser runs the XR-03 checks as soon as a file is chosen, so a bad file is refused before it is sent. The server runs every check again and is the one that counts.
  - Messages not on the boards, in the same style: "This is a .pdf file. Chest X-rays must be PNG or JPEG." (any other file type), and "The file is a PNG image but its name ends in .jpg. Rename it to .png and retry." (the name and the real type disagree). An empty file counts as an unsupported format. An image over 100 million pixels is refused as damaged, so a small file cannot fill the server's memory.
  - If several files are dropped, the first is used.
  - The file name is cleaned before it is shown or logged: folders and control characters are dropped, and "·" becomes "-".
  - Any failure that is not a check (connection lost, storage down, permission refused) shows XR-10 with its reason, and nothing is kept. A row the database could not save has its file removed.
  - The first upload makes the private `chest-xrays` bucket. The registration email code service now uses the same Supabase helper (`core/supabase.py`).
  - After saving, the patient page opens on the Chest X-rays tab. Until F13 builds the list, that tab still shows XR-02.

### Clinical records (F11), 6 Dec 2026
Decided by Talal Ahmed Tarar.
- **D9, fields and storage:** CL-03 is built as designed and stored in the ERD's five columns, with no new columns. `vital_signs` holds JSON with temperature, heart rate, blood pressure, respiratory rate and SpO₂. `lab_results` holds JSON with WBC, CRP and other results. `smoking_status` holds one of Never smoked, Former smoker, Current smoker or Unknown. Symptoms, all five vital signs and smoking status are required. Lab results ("if available") and medical history are optional.
- **D10, allowed ranges:** temperature 30.0 to 45.0 °C (one decimal); heart rate 20 to 250 bpm; blood pressure written as systolic/diastolic, systolic 50 to 260 and diastolic 20 to 160 mmHg, with systolic higher; respiratory rate 4 to 60 /min; SpO₂ 50 to 100 % (whole numbers for these four); WBC 0.1 to 100.0 ×10⁹/L (one decimal); CRP 0 to 500 mg/L (up to one decimal). Text fields take up to 2000 characters. Each message gives the range and unit, as CL-04 does, for example "Enter a heart rate between 20 and 250 bpm."
- **D21, editing:** an "Edit record" button in the CL-06 panel opens the CL-03 form, titled "Edit clinical record", with the saved values and the same checks. The "Add clinical records" permission controls it, so AD-14 does not change. The toast says "Clinical record updated".
- **Editing is logged:** "Edited clinical record" is added to the activity log, and the History tab shows it as "Clinical record edited". This adds one action to the logging rule (see "Team decisions, 29 Nov 2026").
- **Smaller choices (Claude Code, following the above):**
  - Each record gets a `CR-NNNNN` ID made like the patient ID. The log entries read "CR-NNNNN · patient name". An edit that changes nothing is not logged.
  - The edit form's button reads "Save changes" and its toast "Clinical record updated", with the same "For {name}, {CR ID}" line as CL-05.
  - After saving, the patient page opens on the Clinical records tab.
  - With "View clinical records" off, the Clinical records tab says it is not enabled and the Overview leaves out the Latest clinical record card. With "Add clinical records" off, the Add buttons and the "Add to this patient" card are hidden. Upload chest X-ray joins that card with F12.
  - PT-16 (no history yet) and CL-02 get the Add clinical record button for users who may add records.

### Change requests (F10), 6 Dec 2026
Decided by Talal Ahmed Tarar.
- **X-ray deletion requests (XR-16):** built with F12 and F13, not in F10. F10 covers patient update and deletion requests only.
- **Who decided a request, and when (part of D19):** taken from the `ActivityLog` entry for the approval or rejection. That entry carries the request's ID in its `details`. No new columns and no diagram change.
- **PT-14 (request rejected):** shows the latest rejected request for that patient to the radiologist who sent it, until they select Dismiss or send a new request. Dismissing is remembered in that browser only (local storage), so there is no database change. On another computer it shows once more.
- **Approved and Rejected tabs (AD-17):** the same table as Pending, with "Approved" or "Rejected" and the decision date in place of "Sent", and a View button. The detail panel (AD-19) opens read-only, with who decided, when and the Head's note, and a Close button, as on the Registrations page.
- **A pending request when the Head Radiologist opens the patient:** the Head can still edit or delete directly. The patient page shows the Head a note naming the radiologist and the requested change, with a Review request link. If the Head deletes the patient anyway, the request stays pending; its panel says the patient was deleted, and only Reject works.
- **Request permission off:** the Request update or Request deletion button stays in the header but is disabled, and a short line under the header says which one is not enabled for the account. This also works on a phone.
- **Smaller choices (Claude Code, following the above):**
  - Each request gets a `REQ-NNNNN` ID made like the patient ID (the 30 Nov rule). The log entries for sending, approving and rejecting a request end with it, for example "PT-2026-00145 · Tariq Mehmood · REQ-12345", so the reviewer is found without showing a long UUID on AD-23. (First built as `CR-NNNNN`, which the clinical record designs already use; changed to `REQ-` by Talal on 6 Dec 2026, before any real request existed.)
  - Only one pending request per patient. A second one is refused with "A request for this patient is already waiting for the Head Radiologist."
  - A Request update with nothing changed is refused with "Change at least one detail."
  - The Head Radiologist edits directly, so the API refuses a change request from the Head (403).
  - For a deletion request, PT-13 says "Deletion awaiting approval. You asked to delete this patient on {date}." and PT-14 says "Deletion rejected by …", in the same layout as the update versions.
  - Approving an update applies only the fields the request changed. The panel's "Current" column shows the patient's values now.

### Patients (F9), 6 Dec 2026
Decided by the person running the session (Talal), answering the four F9 questions from the 3 Dec `/start` reply.

- **PT-17 and PT-18 text (part of D19):** first answered "leave the activity log wording out". Later the same day the user changed this: the Head Radiologist's direct edits and deletions **are logged**, and PT-17 and PT-18 keep the design's wording. A deletion leaves no other trace, and a deletion through a change request is already logged, so both ways are now recorded. This replaces the 29 Nov rule that left them out. The other team member should know about this change. Logged as "Edited patient" (`PT-2026-00148 · Ayesha Khan · age 46 to 51`, only when something changed) and "Deleted patient" (`PT-2026-00148 · Ayesha Khan`, saved before the patient is removed, so it stays with an empty patient link). No database or diagram change: `ActivityLog` is in figures 5.3 and 5.4, and the action is a text column.
- **Where F9 stops:** build all four patient tabs with their empty states. Leave "Request update" and "Request deletion" out of the patient page until F10, which follows straight after.
- **Duplicate check (PT-06):** same name, age and gender, ignoring case and extra spaces. A Radiologist's new patient is checked against their own patients only; the Head Radiologist's against all patients.
- **PT-01 subtitle:** keep the design's "Patients you added or examined. N in total." A Radiologist's list holds the patients they can open, which are the ones they added.
- **History tab (PT-15):** built from the patient's `ActivityLog` entries for "Patient added", "Patient edited" (the Head's edits), "Clinical record added", "Chest X-ray uploaded" and (from F10) approved changes, with who did each. Views are left out. Figure 5.4.5's `getDiagnosisTimeline()` is not used, because `DiagnosisHistory` holds only diagnoses. PT-16 shows while "Patient added" is the only entry. No new columns. Patient work now fills `ActivityLog.patient_id` (ERD: LOGGED FOR).
- **Head Radiologist on PT-08:** "Edit patient" (pencil, opens PT-17) and "Delete patient" (bin, red text, opens PT-18), where the radiologist's request buttons are.
- **Smaller choices Claude Code made while building (change them if the team disagrees):**
  - Patient pages use the patient ID in the address, for example `/patients/PT-2026-00148`, so PT-09 can name the ID.
  - Another radiologist's patient shows GL-05 inside the page, with the text "This patient was added by another radiologist. Only they and the Head Radiologist can open it." and "Back to patients".
  - The list shows 8 patients a page, as on PT-01.
  - Until F11 and F12, the Overview, Clinical records and Chest X-rays tabs show the CL-02 and XR-02 empty states without their add and upload buttons, and the "Add to this patient" card is left out.
  - With only the gender filter set and no match, PT-03 says "No patients match this filter" with "Clear filter".
  - After a deletion the Head sees the toast "{name} deleted" on the Patients page.
  - **GL-13 (patient page loading):** shows on the patient page and Edit patient until the patient loads, then "Still loading" after 10 seconds as on other pages. Links inside MCDSS pass the patient's name along, so it shows at once; an address typed or pasted shows the patient ID instead ("Loading PT-2026-00148"), because the name is not known yet.
  - If viewing patients is off but adding is on, the Patients page shows the heading, Add patient and "This action is not enabled for your account."

### Team decisions, 29 Nov 2026
Decided by the team on 29 Nov 2026. These replace any earlier decision they conflict with.

**1. Testing (K1): Claude Code verifies everything itself, and no test files go in the project.**
- After each task, Claude Code opens every screen and flow it built with Playwright, takes screenshots, and compares them with the PNGs in `docs/design/screens/` (layout, text, spacing, states). It also checks the backend endpoints, including access-denied cases. It fixes and rechecks anything that fails or does not match, then reports the results honestly.
- The user does not test in the browser and is never given test steps.
- The project has no test folders, test files, fixtures, test scripts in `package.json` or test runner setup. Temporary scripts and generated X-ray images stay outside the repository and are deleted afterwards. Nothing related to testing is ever committed.

**2. `DiagnosisHistory` is only for diagnoses, and the activity log is only about patient work.**
- `DiagnosisHistory` stores the diagnoses a radiologist makes for a patient, and nothing else. It is not the activity log.
- The activity log records only:
  - adding a patient
  - viewing a patient
  - adding a clinical record, and editing one (user, 6 Dec 2026)
  - uploading a chest X-ray
  - viewing a chest X-ray
  - sending a change request for a patient or X-ray
  - the Head Radiologist's decisions on those requests
  - the Head Radiologist's account decisions: approving or rejecting a registration, suspending or reactivating an account, and changing permissions (user, 29 Nov 2026, D20 option B, replaces the earlier rule)
  - the Head Radiologist's direct edits and deletions of patients (user, 6 Dec 2026)
- Sign-in, sign-out, sending a registration, and users changing their own profile or password are not logged. Leave out the "Signed in" entries and filter shown on AD-11 and AD-23.
- The log is stored in the `ActivityLog` table (D5, confirmed by the user on 29 Nov 2026, and now in SRDS V2 figures 5.3 and 5.4). Its entries must remain after a hard delete.
- **SRDS V2:** the `recordActivity()` calls are gone from 5.4.1 (login) and 5.4.2 (register), as they should be. The call is also gone from 5.4.3 (manage radiologists), where it is needed again (see "Changes the SRDS does need"), and `DiagnosisHistory` no longer has `activityType` or `activityTimestamp`.

### Answers from 30 Nov 2026
Decided by the person running the session (git user Muhammad Yahya).
- **F8 scope:** build both dashboards in full now, before F9 to F13. Check the lists with temporary records. The larger `GET /dashboard` response is approved.
- **"This week" on the dashboards:** Monday to today, in Pakistan time.
- **Display IDs (part of D19):** the number in `PT-YYYY-NNNNN` and `XR-NNNNN` is the last 5 digits of the record's UUID. The patient's year comes from `createdAt`, in Pakistan time. When a record is saved, those 5 characters are random digits, and new ones are picked if the ID is already in use. There are no new columns or migrations. IDs are not in order, and a deleted record's ID could be used again. F8 only shows the IDs; F9 and F12 create them. F11 can use the same method for `CR-...` IDs.
- **`ChangeRequest.details`:** JSON text with the patient's name and ID, the old and new value of each changed field (updates), and the X-ray's UUID (X-ray deletions). The name is kept because `patient_id` is empty after a hard delete. The format is `ChangeRequestDetails` in `schemas/change_request.py`. Types: `UPDATE_PATIENT`, `DELETE_PATIENT`, `DELETE_CHEST_XRAY`. Statuses: `PENDING`, `APPROVED`, `REJECTED`.
- **One empty dashboard card:** keep the card and show a short message, such as "No chest X-rays yet". RD-02 and AD-02 stay as designed.
- **A view permission is off:** the API leaves out that data, the dashboard hides its cards, and the others fill the space. View patients controls My patients and Recently added patients. View clinical records controls Clinical records this week. View chest X-rays controls both X-ray cards. Radiologists always see their own change requests. Names still appear in X-ray and change request rows when View patients is off. RD-02 needs View patients to be on.

### Registration safeguards, 2 Dec 2026
Decided by the person running the session (git user Muhammad Yahya).
- **No SRDS changes** for these safeguards, and **no third-party sign-in** (Google, GitHub and so on). Single sign-on with a hospital's own identity system can be mentioned as future work.
- **One registration per email, not per device** (user, 2 Dec 2026, replaces the per-browser lock built earlier that day): each email can be registered only once, and the same device can register other emails. The email must be unique in `app_user`, and a taken email shows AU-10 before any code is sent. The per-browser lock and its cookie were removed.
- **Email check by one-time code (OTP):** the user registers, then proves the email with a code. Only then does the request reach the Head Radiologist's list. Supabase Auth makes and checks the code, so nothing about it is stored in MCDSS's tables.
  - **Agreed with the user:** a 6-digit code that works for 10 minutes, with "Send the code again" after 60 seconds. The code screen uses the AU-13 style, because there is no design for it.
  - **MCDSS sends the code email (user, 2 Dec 2026, Q3 option A, replaces Supabase sending it):** Supabase's admin `generate_link` returns the code without emailing it. The backend then sends it through Gmail, in the shared layout with the attached logo.
  - **How it works:**
    - `POST /auth/register/code` checks that the email is not taken and allows one code a minute for each email. It gets the code from Supabase and emails it.
    - `POST /auth/register` takes the same details plus the code. Supabase checks the code, and only then is the pending account created.
    - Errors: `WRONG_CODE` (400, shown under the field), `CODE_SENT_RECENTLY` (429), `EMAIL_CODE_UNAVAILABLE` (503).
  - **Setup:**
    - `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in `.env`. The secret key stays on the server only, and is sent only in the `apikey` header. An older `service_role` key also works.
    - In Supabase, the email code length set to 6 and its expiry to 600 seconds.
    - Custom SMTP and the Supabase email templates are no longer needed.
  - **Side effect:** Supabase lists each email that asks for a code under Authentication > Users. These are Supabase's own records, not MCDSS tables.
  - **Details Claude Code chose:** "Change your details" keeps the form's values. The Supabase client uses Python's standard library, so there is no new package.

### Only one Head Radiologist, 2 Dec 2026
Decided by the person running the session (git user Muhammad Yahya): **MCDSS has exactly one Head Radiologist. Never create a second one**, not even for tests, seed data or checks. Use radiologist accounts, or the existing Head, instead.
- **Database:** migration `0017` adds the partial unique index `uq_app_user_one_head` (at most one row with the `HEAD_RADIOLOGIST` role). Any second Head is refused, whatever creates it. This was checked with a rolled-back insert.
- **App:** registration only ever creates radiologists, and `seed_head_radiologist` does nothing if a Head exists.
- **Tests:** checks that need a Head use temporary tables with their own single Head, or the real one.

### Welcome splash and test radiologists, 2 Dec 2026
Decided by the person running the session (git user Muhammad Yahya).
- **Welcome splash:** the GL-01 splash shows for 6 seconds (the user asked for 5 to 7) every time the sign-in or register page opens. That includes moving between them and arriving after signing out. Signed-in users who open the sign-in page go straight to their dashboard. The code is `hooks/useWelcomeSplash.js` (`WELCOME_SPLASH_MS`).
- **Test radiologists:** the earlier radiologist accounts (alijutt, Ayan, zesty) and the whole activity log about them were cleared. Seven test radiologists with `@example.com` addresses and licences LN-101 to LN-107 were added through the app's services:
  - **Approved:** Sana Malik, Bilal Ahmed (every permission on) and Nadia Iqbal (X-ray uploads, the Assistant and the request permissions off).
  - **Pending:** Omar Farooq and Hina Qureshi.
  - **Rejected:** Usman Ghani.
  - **Suspended:** Ayesha Siddiqui.

  They share one test password, which the team keeps outside git. The Head Radiologist account is unchanged.

### Banner, loading screen, suspended card, licence numbers and logo, 2 Dec 2026
Decided by the person running the session (git user Muhammad Yahya), with the approach Claude Code chose where the user left it open.
- **"Your account is approved" (RD-02) shows only once:** on the first dashboard view after a radiologist's first sign-in, with an X to close it. It never comes back: not on later sign-ins, other devices, refreshes or later visits.
  - **Approach (Claude Code's choice):** no new column. `ClinicianDashboard.lastAccessed` is empty only before the first sign-in, so `POST /auth/login` returns `show_approval_notice` before it records the visit. Refreshed sessions never have it.
  - **No migration needed:** every existing approved radiologist had already signed in (checked 2 Dec).
  - This differs from RD-02, which shows the banner whenever there are no patients.
- **Loading screen (GL-01):** the "Version 1.0" footer is removed. No other screen shows a version. FastAPI's developer-only `/docs` page still shows "0.1.0".
- **Suspended sign-in (AU-06, replaces the 29 Nov "large red alert"):** a card that replaces the sign-in form, in the same style as the other sign-in screens.
  - **Layout:** the heading "Account suspended", one line of text, and the standard details box (date and reason) with a 3px left bar in the `--error` token.
  - **Action:** "Contact the Head Radiologist to restore access.", and one secondary button, "Back to sign in".
  - **Style:** no new colours, no filled header and no large icon. The app has a light theme only.
- **Licence numbers:** `LN-` and 3 digits (placeholder `LN-XXX`), trimmed and in capitals before checking and saving.
  - **Where it is checked:** `LicenseNumber` in `schemas/fields.py`, with the frontend twin `getLicenseError()`.
  - **Unique:** the API checks before sending a code, and maps the database's unique error to the same 409 `LICENSE_EXISTS`, "This licence number is already registered.", shown under the field.
  - **Migration `0016`:** adds `uq_app_user_license_number`. It was run on 2 Dec 2026, after the user changed Ayan's licence number from the duplicate LN-005 to LN-006.
  - **Test accounts:** the seven "Dr Temp …" test accounts with old `LIC-…` numbers were deleted on the user's request, with their own rows.
  - **Profile:** My profile cannot change the licence number, so no profile check is needed.
- **Email logo:** the official 128px PNG is hosted in a public Supabase Storage bucket, `email-assets` (`/storage/v1/object/public/email-assets/mcdss-logo.png`, created 2 Dec). Every email links to it over HTTPS (40×40, alt text, `display:block`), so no email carries an attachment. If `SUPABASE_URL` is empty, the logo is attached inline instead, with a matching Content-ID and no file name.

### Permissions, phone numbers and emails, 2 Dec 2026
Decided by the person running the session (git user Muhammad Yahya).
- **Request permissions off by default (Q1, option A):** patients have no accounts, so these are radiologists' permissions.
  - **Which ones:** "Request patient updates", "Request patient deletions" and "Request chest X-ray deletions" (`OFF_BY_DEFAULT` in `core/permissions.py`).
  - **When they apply:** approving a radiologist links them as off. The Head Radiologist turns them on for each radiologist on AD-14.
  - **Existing radiologists:** migration `0015` turned them off (run on the shared database on 2 Dec 2026; 11 links changed).
  - **The Head Radiologist:** their own permissions stay on.
  - **When F10 and F12 build these actions:** the API refuses them with 403 when the permission is off. The page hides or disables the button and says "This action is not enabled for your account."
- **Phone numbers (Q2, replaces the D16 rule):** only Pakistani mobile numbers: `03XXXXXXXXX`, or `923XXXXXXXXX` with or without `+`. Nothing else is allowed: no spaces, dashes or other lengths.
  - **Saved as:** `+923XXXXXXXXX`.
  - **Where it is checked:** `normalise_phone()` in `schemas/fields.py` is the one backend rule, with `getPhoneError()` as its frontend twin. Only My profile takes a phone number.
  - **Numbers saved before:** these stay as they are, and must be corrected the next time the profile is saved.
  - **Detail Claude Code chose:** numbers must be mobiles (`03…`, `923…`), to match the saved `+923…` format.
- **Emails:** one shared layout (`email_templates/base.html`) and a content file for each email, all sent by the backend through Gmail with the logo attached inline (CID).
  - **What every email has:** the same greeting ("Dear <name>,"), sign-off ("Regards, MCDSS"), hidden preheader and footer, plus a plain text version built the same way.
  - **The four emails:**
    - the registration code;
    - password reset;
    - registration approved;
    - registration rejected.
    There are no welcome or notification emails.
  - **Footer contact (Q4):** "contact the Head Radiologist", with no support address.

### Assistant replies, 2 Dec 2026
Decided by the person running the session (git user Muhammad Yahya). These replace the earlier "Be brief" wording.
- **Tone:** friendly and natural, like a helpful colleague. Greetings, "How are you?", "Who are you?", thanks and goodbyes get a short, normal reply, then an offer to help.
- **Length:** answer only what was asked, in one or two short sentences, under 60 words. Steps only for "how do I" questions: at most 5, one action each. Lists have at most 5 points. If more detail could help, the Assistant offers it instead of giving it.
- **Speed:** the reply should come faster. The prompt now asks for shorter replies, and the permissions are read once per message instead of twice (Claude Code's choice).
- **Real Groq replies:** the user asked for the checks to use real Groq replies.
- **How Claude Code applied this (not confirmed separately):**
  - **Can do now:** each role's guide in `backend/app/llm/guide.py` has a "Can do now" line. Update it with every feature, like "Not available yet".
  - **Empty help reply:** shows "Happy to help! What would you like to know about MCDSS?" instead of CH-06. Groq sometimes answers thanks with nothing.
  - **Permission check:** "Use the Assistant" is checked in `assistant_service.reply_to()`, with the same query that builds the prompt. It still returns 403 `ACCESS_DENIED`.
  - **Refusals:** the fixed refusal texts are unchanged.
- **Patients, clinical records and chest X-rays (user, 2 Dec 2026):** the Assistant still never asks for or shows patient data. It does answer general questions about how these features work. Until they are built, it says they are "coming soon" and explains how they will work, without steps or buttons. The guide's "Coming soon" section (`backend/app/llm/guide.py`) holds only decided facts from the plan and the designs. It leaves out open decisions, such as the X-ray formats and limits (D2), and tells the Assistant never to name them. Move each part into the role guides when its feature is built.

### F14 to F16 answers, 30 Nov 2026
Decided by the person running the session (git user Muhammad Yahya). Where the details differ from a design, these answers win.
- **Order:** build F14, F15 and the parts of F16 that do not need F9 to F13, without changing how existing features work. Those F16 parts are the 404 and server error pages, the offline banner, and the "taking longer" message. The unsaved-changes dialog and the final check come after F9 to F13.
- **Server error page (F16):** GL-06 replaces the page when the server fails (status 500 or above) on the first load of a page's main data, including the first list on a list page. If the page has already loaded, or a filter, search or another tab fails, the small message stays, so users keep their place.
- **Still loading (F16):** shown after 10 seconds on the first load (the SRDS says 5 to 10 seconds).
- **Failed saves (F16):** keep the current messages in the form or dialog. Its own button is the retry. There is no error toast, because the GL-10 toast has no Retry button.
- **Email templates:** use the team's 3 HTML templates (password reset, approved and rejected), sent by our backend through Gmail. Nothing goes into Supabase. Changes to the templates:
  - **Rejected text:** "You cannot sign in to MCDSS." replaces "Your account has not been created." The last line ends with "please contact the Head Radiologist. They can still approve your request.", because a rejected email cannot register again.
  - **Contact address:** left out. The emails only say to contact the Head Radiologist.
  - **University name:** removed from the footer, as on the screens.
- **Name (D16):** users change their own name in My profile. This changes AC-01: Full name goes above Phone in the Contact card, which is renamed "Your details". One Save button covers both, and the toast says "Your details were saved." The name is removed from the Account card, and so is the "Ask the Head Radiologist" sentence. The name is required, up to 100 characters, as on the registration form. The new name also appears as the person's name on old activity log entries, but names already written in an entry's details do not change. Profile changes are not logged, so the old name is not kept.
- **Phone (D16):** stored in `AppUser.phone`. It can be empty. The format rule was replaced on 2 Dec 2026 (see "Permissions, phone numbers and emails").
- **Last sign-in (part of D19):** My profile shows "Last active" instead, which is the last sign-in or dashboard visit (`ClinicianDashboard.lastAccessed`).
- **Assistant provider (D1):** Groq, using `openai/gpt-oss-120b` as recommended, behind a small adapter so it can be swapped. The API key is only in the server's `.env`.
- **What the Assistant does:** it helps radiologists and the Head Radiologist understand, find and use MCDSS, including someone new to it. It can explain why a user cannot do something, such as a permission the Head Radiologist has turned off.
- **What the Assistant never does:** it never asks for details about patients, chest X-rays or anything else related to a patient, and never answers messages that contain them. General questions about using the app are allowed. The text below the chat box stays as designed, with no added warning about patient details.
- **Example questions (Talal, 9 Dec 2026, replaces the earlier stand-ins):** the designed CH-03 and CH-05 text is back, now that patients, clinical records and chest X-rays are built.
  - **Intro:** "Ask me how to do something in MCDSS, such as adding a patient or uploading a chest X-ray."
  - **Radiologist examples:** "How do I upload a chest X-ray?", "Which image files are accepted?" and "How do I request a change to a patient?"
  - **Head Radiologist examples:** the first two, then "How do I review a change request?", because the Head Radiologist does not send change requests.
  - **Diagnosis refusal:** "I can't comment on images or diagnoses. I can help you use MCDSS, for example how to view a chest X-ray or add a clinical record."
- **Other refusals (not in the design):** "I can't help with messages that include patient details. Remove them and ask how to use MCDSS." and "I can only help you use MCDSS."
- **Language:** English only.
- **Memory:** explained to the user, who chose to keep the recent chat in the browser page. Each question is sent to the AI with:
  - **The app guide:** a short guide for the user's role, kept in the backend and updated with each feature. It says which features are not available yet. There is no RAG or AI training.
  - **The user's access:** their role, and which of their permissions are on or off, read from the database for every question. MCDSS does not add names, emails or patient records. It cannot say why a permission is off, because no reason is stored.
  - **The recent chat:** the last 3 help questions and answers, kept only in the open page. It stays when the user changes page, and is cleared when they refresh or sign out. Refused messages are not sent again as part of it.
- **Checks:** up to 500 characters, and 5 messages a minute for each user (counted in the API's memory, so a restart resets it). Going over the limit shows CH-06. If the question or recent chat has a `PT-`, `XR-` or `CR-` ID, nothing is sent to Groq and the user sees the patient details refusal. Otherwise, Groq returns a reply and its type: help, patient details, diagnosis or off-topic. Only help replies are shown as written; the others get the fixed refusals. Patient details without an ID cannot be reliably detected, so they can reach Groq.

### Answers from 29 Nov 2026
Decided by the person running the session (git user Muhammad Yahya). These replace any earlier decision they conflict with.
- **Stack:** Python and FastAPI backend; React frontend styled with plain CSS; hosted Supabase database (Supabase runs PostgreSQL, as in the SRDS). No local PostgreSQL, Docker, ESLint or Prettier.
- **Plain CSS, no Tailwind** (team, 29 Nov 2026, replaces the earlier Tailwind answer): the frontend uses plain CSS files built on the design tokens and `mc-*` classes. No Tailwind, CSS frameworks, CSS-in-JS, Sass or UI component libraries. No Docker or containers anywhere in the project.
- **Precedence:** these answers also replace conflicting text in `CLAUDE.md`, `docs/CONVENTIONS.md` and `docs/PHASE-1-PLAN.md`, including the plan's *impl* columns.
- **First Head Radiologist (D4):** Claude Code adds a dummy Head Radiologist to the database during setup, for development and the demo.
- **Work with the current diagrams:** no diagram edits now, no tables that are not needed for the ERD, and no implementation columns. Suggest a change only if the app would lose functionality without it.
- **Ask at the right time:** ask about a feature (X-ray formats, the Assistant provider and so on) when building it, not before.
- **ERD first:** where the plan and the ERD differ, follow the ERD, and check the diagrams at every stage. For example, `ClinicianDashboard` and `AdminDashboard` get tables.
- **Deletion (D6):** hard delete.
- **Duplicate patients:** keep "Save anyway".
- **Licence number (D11):** keep `licenseNumber` in the diagrams and add the field to the registration form.
- **Permissions:** the Head Radiologist can allow or deny each permission for each radiologist. This is stored as `isAllowed` on the link between AppUser and AccessControl, not on AccessControl, where it would affect every linked user. The user confirmed `isAllowed` again on 29 Nov 2026. Both `isAllowed` and the `ActivityLog` table are now in SRDS V2 (figures 5.3 and 5.4).
- **Assistant:** on by default for every radiologist. The Head Radiologist can turn it off for one radiologist.
- **Account recovery (D3):** users reset their own password by email, without the Head Radiologist. Users cannot change their email address. **Emails are sent through Gmail SMTP** with an app password in `.env`.
- **Session (D8):** the choice was left to Claude Code, which follows the designs: sign out after 30 idle minutes, with a warning 2 minutes before (GL-04, GL-12).

- **Suspended sign-in message (AU-06):** a large red alert with the heading "Your account has been suspended", then the date and time, the reason, and who to contact, each on its own line (user, 29 Nov 2026, replaces the earlier versions). The UTC date and time are saved in `status_reason` before the reason, as `<date and time>: reason`, so there is no new column. The API sends them separately in `suspension`. This differs from AU-06.
- **Password strength (3 of 4 rules met):** 3 green bars and "Good. Add a symbol to make it strong." (naming whichever rule is missing) on Register, Set new password and My profile. Register differs from AU-08 here.
- **Registration requests (F4):**
  - The "Sent" date is saved in `status_reason` while a request is pending, as a UTC date and time. Approval clears it, and rejection replaces it with the reason. There is no new column. Requests sent before this change have no date.
  - The AD-05 panel also shows the licence number.
  - The Head Radiologist can approve a rejected request later, for example after a mistake.
- **Fixed layout:** the sidebar stays in place while the page scrolls, so My profile and Sign out are always visible. In a short window, the menu scrolls by itself. The branding side of the sign-in, register and recovery pages stays the same height as the window, so it does not change when the form gets longer. Phones keep their own layout.
- **Permission migrations:** keep both `0013` (radiologists) and `0014` (the Head Radiologist).
- **Last active (F5):** the last sign-in or dashboard visit, saved in `ClinicianDashboard.lastAccessed`.
- **Permissions card (F5):** shows all 10 permissions with their AD-14 names, not the 5 lines on AD-11.
- **Separate permissions (F6):** turning one permission on or off does not change the others.
- **The Head Radiologist's permissions (F6):** the Head has all of them in the database. They are always on and cannot be edited. The same `checkPermission()` is used for everyone.
- **Migrations:** each table has its own migration file, named after its class in the class diagram (figure 5.3), for example `0006_Patient.py` (user, 29 Nov 2026).
- **Names in the code:** no internal planning names such as "Phase 1", because the supervisor and examiners will not know them.
- **No university text:** "COMSATS University Islamabad, Wah Campus" is not shown on any screen, even where the designs have it (the sign-in, register and recovery pages and the GL-01 splash). The design files stay as they are.

### How Claude Code plans to apply these answers
These details follow from the answers above, but the user has not confirmed them separately.
- **Permissions:** `isAllowed` sets allow or deny for each linked permission. A missing link means denied. Every user also has an `ACCESS_DASHBOARD` permission for the check in figure 5.4.1, which meets the ERD minimum of one. Only `APPROVED` accounts can sign in. Method signatures stay as drawn; `updatePermissions(userId)` supplies the user.
- **Tables:** one `app_user` table for the "is a" hierarchy, the ERD entities, and link tables only for the ERD's many-to-many relationships (in Phase 1, only PERMISSIONS). V2 draws MONITORS as one-to-many, so `diagnosis_history` has an optional `dashboard_id` instead of a link table. Foreign keys represent the ERD's relationships. The weak entities use `(patient_id, xray_id)`, `(patient_id, record_id)` and `(patient_id, history_id)` as keys.
- **Diagnoses:** each diagnosis belongs to a patient, and the patient's radiologist comes from MANAGES, so there is no user column. Hard-deleting a patient also deletes that patient's diagnoses.
- **Patient History tab:** in Phase 1, it shows clinical records and X-ray uploads from their own tables.
- **Checks on shared services:** use clearly named temporary records in Supabase, and afterwards delete only what was created. Replace the LLM and email sender with temporary stand-ins outside the repository.
- **F0 setup:** the user told Claude Code to start F0 on 29 Nov 2026. The details it chose:
  - **Packages:** psycopg 3, pydantic-settings, Uvicorn and Hatchling, besides the stack above. `npm` and `pip` use the official registries.
  - **Row Level Security:** on for every table, with no policies, so Supabase's public API roles cannot read or change the data. This adds no tables or columns. Only the backend connects to the database, always with SSL.
  - **Clinical record text fields** can be empty in the database until D9 decides which are required.
  - **Head Radiologist seed:** adds the user, their `ACCESS_DASHBOARD` permission and both dashboards. It does nothing if a Head Radiologist already exists. The AD-14 permissions are added with F4 and F6.
- **Sessions:** the access token lasts 5 minutes and stays in the page's memory. The refresh token lasts 31 minutes, in a cookie that page scripts cannot read. Active users refresh at most once a minute, and the browser enforces the 30-minute limit. The browser saves only the time of the last activity.
- **No token storage:** every token contains a fingerprint of the current password hash. Changing the password ends all older sessions and makes every reset link sent before it stop working. Without token storage, the server cannot cancel a token when a user signs out. Signing out clears it from the browser, but a copied token works until it expires, and a copied refresh token can keep getting new ones until the password changes or the account is suspended. Suspending an account stops its tokens at once.
- **Sign-in:** the account status is shown only when the password is correct. Figure 5.4.1's permission check uses `ACCESS_DASHBOARD`, which radiologists get when they are approved (F4).
- **Registration:** adds the radiologist's clinician dashboard (one each in the ERD). A rejected radiologist cannot register again with the same email (UC-02).
- **Password reset:** works for any registered account, whatever its status, but only approved accounts can sign in.
- **Registrations (F4):** the Approved tab shows the approval date and the Rejected tab shows the reason, because neither tab is designed. Approved requests are view-only. Suspended accounts are not listed. If a decision cannot be saved, the dialog uses the AD-16 wording, and everything stays as it was. Reasons can be up to 500 characters. A decision is final once saved, except that a rejected request can be approved. The email is sent afterwards, so the AD-08 message does not confirm that it was delivered.
- **Default permissions:** migration `0013` adds 11 radiologist permissions: the 10 on AD-14, and `ACCESS_DASHBOARD`. Approval allows all of them. Migration `0014` adds the same 11 for the Head Radiologist's role and allows them for every existing Head. The setup script does this for a new Head, so run all the migrations before it.
- **Pending count:** saved in `AdminDashboard.pendingRegistrations`, and updated together with every registration and decision. `GET /dashboard` returns it to the Head Radiologist only.
- **Local time:** log date filters and CSV times use Pakistan time (UTC+5). Suspension times are saved in UTC. The pages use the browser's time zone.
- **Radiologists (F5):** the list leaves out pending accounts and Heads. Rejected accounts are view-only. A suspended account's permissions can be changed. "Approved by" and "Suspended by" come from the activity log, so older decisions show only the date. The Account card also shows the reason for a suspension or rejection. Rejected accounts have a grey badge (AD-09), including on the Registrations page.
- **After reactivation:** an access token that was not used during the suspension can work again until it expires (up to 5 minutes), and so can an unused refresh token (up to 31 minutes).
- **Permissions (F6):** `core/permissions.py` holds the names and groups. The app reloads the user's permissions each time they open a page. `ACCESS_DASHBOARD` cannot be edited, because suspending the account already stops sign-in. The sidebar hides Patients when both viewing and adding patients are off. F9 checks the page itself.
- **Activity log (F7):** starts with the last 7 days and shows 25 entries per page. The people filter lists active and suspended accounts, including the Head. Permission changes list each change, such as "Use the Assistant: off", and saving without changes is not logged. The log does not include suspension or rejection reasons. The CSV includes every matching entry, and stops Excel from running names or records as formulas.
- **Dashboards (F8):**
  - **`GET /dashboard`:** returns `admin` for the Head Radiologist or `clinician` for a radiologist, never both. The sidebar also uses it, for both pending counts.
  - **Lists:** each shows up to the number of rows in its design. The decision queue shows registrations first, then change requests, newest first in each group. "Open" counts all of them. Review on a registration opens its AD-05 panel, using `?request=<user ID>` in the address.
  - **Added by radiologists:** comes from `ActivityLog`, so entries remain after a hard delete, and includes the Head's own additions. Patient, clinical record and X-ray entries must use `ID · patient name` as their details (AD-23).
  - **Added this week:** counts the patients and X-rays that still exist, including the Head's. Active radiologists leaves out Heads.
  - **Radiologists card:** active and suspended accounts, with the most patients first, as on AD-01.
  - **Other text:** My change requests always shows when the request was sent. Rejected requests have a red badge. Cards with nothing to count say "None this week" or "Nothing waiting". Without Add patients, the button is hidden and RD-02 says so.
  - **Top bar:** a very long user name ends with "…".
- **F14 and F15 details:** "Member since" is the approval date. A missing date shows "Not recorded". The Assistant's guide is in `backend/app/llm/guide.py`. Update it, and its "Not available yet" list, with every feature. If the AI's own reply has a patient, X-ray or record ID, the user sees the patient details refusal instead. A wrong or missing AI reply shows CH-06. The Assistant button is not on the full-page errors. Pages have extra space at the bottom, so the button never covers the last control.
- **Email details:** the templates and logo are in `backend/app/email_templates/`. The logo (the official 128px PNG) is attached to each email, so it needs no public address. Every value is escaped, and each email has a plain text version. Subjects match the template titles. Dates use Pakistan time. "Submitted on" is read before the reason replaces it, and shows "Not recorded" for old requests without a date.
- **F16 details:** GL-06 also appears if a page crashes. Signed-out pages keep their own error messages. Any wrong address shows GL-11. The offline banner is on signed-in pages. Its Retry button calls `GET /health`, and any reply means the connection works. Unexpected API errors now return JSON with code `SERVER_ERROR` and CORS headers. Before this, the browser reported them as a lost connection. The GL-13 loader with a patient's name comes with F9. The GL-09 skeleton is not built, because the design guidelines use the thin progress bar instead.
- **Pages not built yet:** Patients, a patient's page and Change requests show only their headings. Until F9, Add patient opens the Patients page.
- **Web and mobile** (Muhammad Yahya, 2026-11-29): every screen, built now or later, must work in both desktop and mobile browsers. Making it fit must not change the desktop design. Rules: "Web and mobile" in `docs/design/design-guidelines.md`. Each feature checks its own screens; this no longer waits for F16.
- **Small design choices:** GL-05 uses the design's own shield, because Lucide's has a different shape. The padlock is the same on every page, so it differs slightly from AC-01.
- **Package:** PyJWT.
- **Setup:** Python 3.12; SQLAlchemy and Alembic with Supabase; JWT and bcrypt in FastAPI instead of Supabase Auth; plain CSS with the design tokens.

### Earlier decisions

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
- The Head Radiologist edits and deletes patients directly. Deletion is a hard delete, which also deletes the patient's clinical records, chest X-rays and diagnoses. These direct edits and deletions are logged, as PT-17 and PT-18 say (user, 6 Dec 2026, replaces "not logged").
- Deleting a chest X-ray also needs Head Radiologist approval (XR-16).
- Clinical records can be edited after saving (user, 29 Nov 2026, replaces the earlier "cannot be edited" rule). This follows SFR-005 ("enter and update"). Leave out the CL-01 text "Clinical records cannot be edited after saving. Add a new record to note a change." They still have no delete option of their own, but are deleted with their patient. How editing looks is in D21.
- No "My change requests" page; the radiologist dashboard card and patient-page banners cover it.

### Accounts and sessions
- The registration form has a licence number field (29 Nov 2026, replaces the earlier "no licence numbers" decision).
- Password rules: at least 10 characters, upper and lower case, a number, a symbol. Shown as one small card, one rule per line, ticked when met, plus a strength meter.
- Forgot password always shows a neutral message ("If this email is registered, a link was sent").
- Change password lives in My profile. The user can edit their phone number. Email cannot be changed. Users can also change their own name, and the phone number is stored (30 Nov 2026).
- Session expiry: 30 idle minutes, with a warning 2 minutes before.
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
- **Who uploaded an X-ray or added a clinical record:** normally the patient's radiologist (MANAGES). If someone else did it, such as the Head Radiologist, the `ActivityLog` entry shows who.
- **Head Radiologist doing clinical work:** the class diagram already has HeadRadiologist is-a Radiologist.
- **Editing clinical records:** SFR-005 ("enter and update") already covers it. Only the class diagram needs a fix (item 6 below).
- **Password recovery:** covered by `recoverAccount()`.
- **UC-03 moved to the 8th semester:** a schedule choice, not a requirement change.
- **Licence number on the registration form:** `licenseNumber` is already in the class diagram and ERD, and covers "professional details" in SFR-001 and UC-02.
- **Head Radiologist to Radiologist generalization:** figure 3.1 already shows it.

### Changes the SRDS does need
Status after SRDS V2 (29 Nov 2026):
1. **Patient and X-ray change requests.** *Partly done in V2:* `ChangeRequest` is in figures 5.3 and 5.4 (submitted by a Radiologist, concerns a Patient) and in sequence diagram 5.4.5. X-ray requests and the reviewer can use the V2 tables without a diagram change (recommendation in D19, not confirmed). *Still missing:* the UC-04, UC-05 and UC-07 text (V2's text is the same as V1).
2. **Assistant chatbot.** *Still missing in V2:* one new SFR, one use case "Use Assistant" with an LLM system actor, and the external LLM API box on the deployment diagram (5.2).
3. **No activity logging for login or registration.** *Done in V2:* `recordActivity()` is removed from 5.4.1 and 5.4.2. It was also removed from 5.4.3, but it is needed there (item 7).
4. **Activity log table.** *Done in V2:* `ActivityLog` is in figures 5.3 and 5.4.
5. **Allow/deny.** *Done in V2:* `isAllowed` is on the AppUser–AccessControl link in figures 5.3 and 5.4.
6. **Editing clinical records.** Put `updateClinicalData(): Boolean` back in `ClinicalRecord` in figure 5.3. Claude Code wrongly asked for it to be removed in V2.
7. **Logging account decisions.** In figure 5.4.3, add `recordActivity()` back for approving, rejecting and changing access, this time pointing to `ActivityLog`.
8. **Approving a rejected request.** UC-04 text: step 4 covers only pending requests.

V2 also adds `phone` to AppUser and `statusReason` to Radiologist. This list is for when the team updates the SRDS. Nothing new is added to it without the team's approval.

### Recommended but optional
- UC-05: one sentence that a radiologist sees only the patients they added, and the Head Radiologist sees all.
