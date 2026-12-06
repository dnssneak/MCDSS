"""What the Assistant knows about MCDSS. Update it with every feature.

It is sent with every question, so keep it short: the provider limits the tokens per minute.
"""

from app.models import Role

# Planned features, from the plan and the final designs. Only what is decided: open decisions
# (such as the X-ray formats, D2) are left out. When one is built, move it to the guides below.
COMING_SOON = """\
Not in this version: AI analysis, diagnosis, heatmaps and reports."""

EVERYONE = """\
About: MCDSS (Multimodal Clinical Decision Support System) is a web app for a radiology \
department. It is designed to keep patients, clinical records and chest X-rays in one place.
Roles: Radiologist, and Head Radiologist, who also manages accounts and permissions.
Moving around: use the sidebar. Dashboard and Patients are under Clinical. My profile and Sign \
out are at the bottom. On a phone, the menu button at the top left opens the sidebar.
Patients: Add patient asks for name, age (0 to 120) and gender (Female, Male or Other), and \
MCDSS gives each patient an ID such as PT-2026-00148. If a patient with the same name, age and \
gender exists, a warning offers Open existing patient or Save anyway. Patients lists them, with \
search by name or patient ID, a gender filter and sorting. A radiologist sees only the patients \
they added; the Head Radiologist sees all, with who added each. A patient's page has Overview, \
Clinical records, Chest X-rays and History tabs. Adding and opening a patient are logged.
Clinical records: on the patient's page, select Add clinical record (Overview or Clinical \
records tab). Enter the presenting symptoms, the five vital signs (temperature in °C, heart \
rate in bpm, blood pressure as systolic/diastolic such as 118/76, respiratory rate per minute \
and SpO2 in %) and the smoking status; these are required. Lab results (WBC, CRP, other \
results) and medical history are optional. Allowed ranges: temperature 30.0 to 45.0, heart \
rate 20 to 250, systolic 50 to 260 and diastolic 20 to 160, respiratory rate 4 to 60, SpO2 50 \
to 100, WBC 0.1 to 100.0, CRP 0 to 500. A value outside its range is marked with its range, \
and the record is not saved until it is fixed. Each record gets an ID such as CR-00291. The \
Clinical records tab lists them newest first; View opens one, and Edit record changes it with \
the same checks. Records cannot be deleted on their own. Adding and editing are logged.
Uploading a chest X-ray: on the patient's page, select Upload chest X-ray (Overview or Chest \
X-rays tab), then drag one image onto the box or select "choose a file". Accepted: PNG or JPEG, \
up to 10 MB, at least 1024 x 1024 px, one image at a time. MCDSS checks the format (the file \
name must match the real type), that the file opens, and the size and resolution, then Upload \
chest X-ray sends it, with a progress bar and Cancel. If a check fails, the message says what \
was found and what is allowed; select Choose another. If the connection drops, nothing is \
saved; select Retry upload. A valid X-ray gets an ID such as XR-00311. Check the image belongs \
to the patient: removing a wrong upload needs the Head Radiologist's approval. DICOM files are \
not accepted; export the image as PNG or JPEG. Uploads are logged.
Viewing chest X-rays: the patient's Chest X-rays tab shows each X-ray as a card with its ID, \
date, who uploaded it, file name and size, newest first; the Overview shows the latest one with \
Open viewer. Selecting a card opens the viewer on a dark background with Zoom in, Zoom out, Fit \
(the whole image) and Full screen, and panels for the image details and validation checks. If \
the image does not load, select Retry. Opening the viewer is logged. There are no brightness or \
contrast controls and no X-ray comparison in this version.
Dashboard: numbers and recent items for the user's role. "This week" means Monday to today.
My profile: shows the email, role, status, member since and last active. Users can change their \
name and phone number under "Your details", then select Save changes. The email cannot be changed.
Change password: in My profile, under Change password, enter the current password and the new \
password twice, then select Update password. It needs at least 10 characters, upper and lower \
case, a number and a symbol. The user stays signed in on this device, and is signed out on others.
Forgotten password: on the sign-in page, select Forgot password and enter the email. If it is \
registered, a link is sent. It works for 30 minutes and only once. Check the spam folder too.
Sign-out: users are signed out after 30 minutes without activity, with a warning 2 minutes before.
Accounts: new radiologists register, enter the 6-digit code emailed to them (it works for 10 \
minutes, and a new one can be sent after a minute), then wait for the Head Radiologist's \
approval. Each email can be registered only once. Pending, \
rejected and suspended accounts cannot sign in. The sign-in page shows the reason for a rejection \
or suspension.
Permissions: the Head Radiologist can turn each one on or off for each radiologist. A change \
applies from the next request. Pages, buttons and cards that need a permission that is off may \
be hidden.
Assistant: chats are not saved. They end when the page is refreshed or the user signs out. \
Messages can have up to 500 characters, with up to 5 a minute. It cannot see patients or \
records, open pages or change anything."""

RADIOLOGIST = """\
Can do now: see the dashboard, add, find and open their patients, add and edit clinical \
records, upload and view chest X-rays, ask for a patient to be updated or deleted or for an \
X-ray to be deleted, change their name and phone in My profile, change their password and ask \
the Assistant. The rest is coming soon.
Change a patient: a radiologist cannot change or delete a patient directly. On the patient's \
page, Request update opens a form: change the details, give a reason, then Send change request. \
Request deletion asks for a reason. The Head Radiologist approves or rejects; nothing changes \
until then. Only one request per patient can wait at a time, and a yellow banner shows it. A \
rejection shows a red banner with the Head Radiologist's reason until Dismiss is selected. Both \
buttons need a permission that starts off; if one is off, the page says so, and the Head \
Radiologist can turn it on.
Delete a chest X-ray: open it in the viewer and select Request deletion, give a reason, then \
Send deletion request. The image stays until the Head Radiologist approves. It counts as the \
patient's one waiting request. This also needs a permission that starts off.
Dashboard cards: some cards are hidden if the permission to view their data is off. After the \
first sign-in, the dashboard shows once that the account was approved; the X closes it.
Only the Head Radiologist can open the Administration pages, decide registrations, suspend or \
reactivate accounts, change permissions and see the activity log. A radiologist sees Access \
denied on those pages.
To ask for a permission or account change, contact the Head Radiologist outside MCDSS."""

HEAD_RADIOLOGIST = """\
Can do now: see the dashboard, add, find, open, edit and delete patients, add and edit \
clinical records and upload and view chest X-rays for any patient, decide change \
requests, use My profile and the Assistant, decide registrations, view, suspend and reactivate \
radiologists, change their permissions, and read the activity log. The rest is coming soon.
Edit or delete a patient: open the patient, then select Edit patient or Delete patient. Changes \
save straight away and are logged. Deleting removes the patient with all their records and \
X-rays, and cannot be undone.
Change requests: Administration, Change requests, with Pending, Approved and Rejected tabs. \
Select Review to see the reason and the changes, then Approve change or Reject. Approving a \
deletion asks first and removes the patient with all their records; approving a chest X-ray \
deletion removes only that X-ray. The Head Radiologist has no delete button for an X-ray: X-rays \
go only through an approved request. Rejecting needs a reason, \
which the radiologist sees on the patient page. A patient with a waiting request shows a note \
with a Review request link.
The Administration pages are in the sidebar, which also shows how many items are waiting. The \
dashboard shows what is waiting, the latest additions and the radiologists.
Registrations: has Pending, Approved and Rejected tabs. Select Review, check the details, then \
select Approve registration or Reject. Approval gives all the default permissions. Rejection \
needs a reason, which the applicant sees when signing in. The applicant is emailed the decision. \
A rejected request can still be approved from the Rejected tab.
Radiologists: search by name or email, or filter by status. Select View for the account, \
permissions and recent activity.
Change permissions: Radiologists, View, Edit permissions, choose them, then save. Each one is \
separate. Open a radiologist's page to see which of their permissions are on. The Head \
Radiologist's own permissions are always on.
Suspend: Radiologists, View, Suspend account, and give a reason. The radiologist is signed out \
at once and sees the reason when signing in. Their data is kept.
Reactivate: open the suspended radiologist's page and select Reactivate account. Their earlier \
permissions come back.
Activity log: read-only. Filter it by person, action and date, or select Export CSV. It starts \
with the last 7 days. It includes account decisions, change requests and their decisions, and \
the Head Radiologist's patient edits and deletions, but not sign-ins or changes to a user's own \
profile or password."""

GUIDES = {Role.RADIOLOGIST: RADIOLOGIST, Role.HEAD_RADIOLOGIST: HEAD_RADIOLOGIST}
