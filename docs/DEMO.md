# MCDSS demo script

A walk-through for the evaluation, covering UC-01, UC-02, UC-04, UC-05, UC-06 and UC-07. It runs on localhost (http://localhost:5173) with the demo database. The live site (https://mcdss.onrender.com) cannot send emails on Render's free plan, so the evaluation uses localhost (`docs/DECISIONS.md`, 9 Dec 2026). Each step says what to do and what the examiners should see. It takes about 15 minutes.

## Before the evaluation

1. **Demo database.** In a new Supabase project, run the migrations, `python -m app.scripts.seed_head_radiologist`, then `python -m app.scripts.seed_demo` (both from `backend/`, with that project's values in `.env`). The seed adds:
   - **Dr Sana Malik** (`sana.malik@example.com`), active. All her permissions are on, including change and deletion requests. She has 7 patients and 8 clinical records. Tariq Mehmood has a waiting update request. Fatima Noor's update request was rejected with a note. Usman Ghani's deletion was approved, so he is gone.
   - **Dr Hamza Qureshi** (`hamza.qureshi@example.com`), suspended, with 2 patients.
   - **Dr Mehwish Riaz** (`mehwish.riaz@example.com`), waiting for approval.
   - Their password is `DEMO_PASSWORD` from `.env`. The Head Radiologist uses `HEAD_EMAIL` and `HEAD_PASSWORD`. Never write either password in the repository.
2. **Localhost on the demo database.** In the presenting computer's `.env`, set `DATABASE_URL`, `SUPABASE_URL` and `SUPABASE_SECRET_KEY` to the demo project's values. Keep a copy of the old `.env` to switch back afterwards.
3. **Chest X-rays.** On localhost, sign in as Dr Sana Malik and upload one PNG or JPEG chest X-ray (at least 1024 × 1024 px, up to 10 MB) for Ayesha Khan, Muhammad Imran and Saima Bibi, through Upload chest X-ray. Use anonymised images from a public dataset. Keep them outside the repository and never commit them.
4. **Wake the database and start the app.** A free Supabase project is paused after about a week without use. The day before the evaluation, open the demo project in the Supabase dashboard and select Restore if it is paused. Start the API and the frontend as in `README.md`, and sign in once before starting.
5. **Live site only.** Render does not redeploy by itself. After a push, open the `mcdss` service in Render and select Manual Deploy, then Deploy latest commit. Its free tier sleeps after 15 minutes.
6. **Email.** For UC-02, use a real inbox that the presenter can open on the projector or a phone.
7. Have two browser windows ready: one normal, one private (for a second user).

## UC-01 Login

1. Open http://localhost:5173. The splash shows, then the sign-in page (AU-01).
2. Sign in as Dr Sana Malik with a wrong password. "Email or password is incorrect" shows (AU-03).
3. Sign in with the right password. Her dashboard shows the four number cards, Recently added patients, My change requests (Tariq Mehmood pending, Fatima Noor rejected) and Recent chest X-rays.
4. Sign in as `hamza.qureshi@example.com`. The page says the account is suspended, with the reason and the date (AU-06).
5. Sign in as `mehwish.riaz@example.com`. The page says the request has not been reviewed yet.

## UC-02 Register

1. On the sign-in page, select Register for access.
2. Enter a name, the real inbox from step 6 above, a licence number such as LN-321 and a password. The password checklist ticks as the rules are met (AU-09).
3. Select Send registration request. A 6-digit code arrives by email. Enter it. "Registration sent" shows (AU-11).
4. Try to sign in with the new account. It is waiting for approval.

## UC-04 Manage radiologists (Head Radiologist)

1. In the private window, sign in as the Head Radiologist. The sidebar shows Administration with counts. The dashboard shows Waiting for your decision.
2. **Registrations:** open the new registration from UC-02, review it and select Approve registration. The applicant receives an approval email. Open Dr Mehwish Riaz's request and select Reject, giving a reason. Her row moves to the Rejected tab.
3. **Radiologists:** open Dr Sana Malik. Her account details, permissions and recent activity show.
4. **Permissions:** select Edit permissions, turn off Upload chest X-rays and save. In the other window, Dr Sana Malik opens a patient: Upload chest X-ray is gone, and opening its address says uploading is not enabled. Turn it back on.
5. **Suspend and reactivate:** open Dr Hamza Qureshi and select Reactivate account. He can now sign in. Optionally suspend him again with a reason.
6. **Activity log:** open Activity log. Every decision above is listed. Filter by person or action, and select Export CSV.

## UC-05 Manage patients

1. As Dr Sana Malik, open Patients. Search for "Ayesha", filter by gender and sort.
2. Select Add patient. Save with the fields empty: each field shows its message (PT-05). Add "Ayesha Khan", 46, Female: the duplicate warning offers Open existing patient or Save anyway (PT-06). Select Open existing patient. The form has unsaved values, so "Leave without saving?" asks first (GL-08); select Leave without saving.
3. Type a new patient's name, then select Dashboard. "Leave without saving?" asks first (GL-08). Select Stay, finish and save. The new patient opens with a patient ID such as PT-2026-xxxxx.
4. Open Tariq Mehmood. The yellow banner shows the waiting update request. Open Fatima Noor. The red banner shows the Head Radiologist's note; select Dismiss.
5. Open Abdul Rehman and select Request update. Change the age, give a reason and send. Then as the Head Radiologist, open Change requests, review it and select Approve change. The patient's age changes, and the patient's History tab shows "Record changed". The Activity log lists both the request and the approval.
6. As the Head Radiologist, open any patient and select Edit patient, or Delete patient (it asks first, then removes the patient with all records and X-rays).
7. Show that radiologists see only their own patients: Dr Sana Malik's list has none of Dr Hamza Qureshi's patients.

## UC-06 Enter clinical data

1. As Dr Sana Malik, open Saima Bibi, then Clinical records. Select Add clinical record.
2. Enter a temperature of 50. The field says the allowed range (30.0 to 45.0), and the record is not saved (CL-04). Fix it and save. The record appears with an ID such as CR-xxxxx.
3. Select View on a record. The panel shows all vitals, lab results and history. Select Edit record, change the heart rate and save.
4. The Overview tab shows the latest clinical record. The History tab lists the additions and edits.

## UC-07 Manage chest X-ray

1. As Dr Sana Malik, open Muhammad Imran and select Upload chest X-ray.
2. Choose a file that is too small (under 1024 × 1024) or not an image. The page says what was found and what is allowed (XR-06 to XR-09). Select Choose another.
3. Choose a valid chest X-ray. The checks pass. Select Upload chest X-ray. The progress bar runs, then the X-ray opens in the list with an ID such as XR-xxxxx.
4. Select the X-ray card. The viewer opens: Zoom in, Zoom out, Fit and Full screen, with the image details and validation checks.
5. Select Request deletion and give a reason. As the Head Radiologist, approve it in Change requests. Only that X-ray is removed.

## If something goes wrong

- **The site does not open:** check that both the API and the frontend are running (`README.md`). On the live site, Render may be waking up: wait a minute and refresh.
- **Pages are slow:** the demo database is in Seoul, so each page takes 1 to 3 seconds to load. Wait for the progress bar to finish.
- **No email arrives:** check spam, or use the already-approved accounts and show UC-02 up to the code step.
- **Signed out:** sessions end after 30 minutes without activity. Sign in again.
