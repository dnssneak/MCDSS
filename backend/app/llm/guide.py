"""What the Assistant knows about MCDSS. Update it with every feature.

It is sent with every question, so keep it short: the provider limits the tokens per minute.
"""

from app.models import Role

# When one of these is built, move it to the guides below.
NOT_AVAILABLE = """\
- Adding, finding, viewing, changing or deleting patients. The Patients page has only a heading.
- Adding, viewing or changing clinical records.
- Uploading, viewing or deleting chest X-rays.
- Sending or deciding change requests. The Change requests page has only a heading.
- AI analysis, diagnosis and reports."""

EVERYONE = """\
About: MCDSS (Multimodal Clinical Decision Support System) is a web app for a radiology \
department. It is designed to keep patients, clinical records and chest X-rays in one place.
Roles: Radiologist, and Head Radiologist, who also manages accounts and permissions.
Moving around: use the sidebar. Dashboard and Patients are under Clinical. My profile and Sign \
out are at the bottom. On a phone, the menu button at the top left opens the sidebar.
Dashboard: numbers and recent items for the user's role. "This week" means Monday to today.
My profile: shows the email, role, status, member since and last active. Users can change their \
name and phone number under "Your details", then select Save changes. The email cannot be changed.
Change password: in My profile, under Change password, enter the current password and the new \
password twice, then select Update password. It needs at least 10 characters, upper and lower \
case, a number and a symbol. The user stays signed in on this device, and is signed out on others.
Forgotten password: on the sign-in page, select Forgot password and enter the email. If it is \
registered, a link is sent. It works for 30 minutes and only once. Check the spam folder too.
Sign-out: users are signed out after 30 minutes without activity, with a warning 2 minutes before.
Accounts: new radiologists register and wait for the Head Radiologist's approval. Pending, \
rejected and suspended accounts cannot sign in. The sign-in page shows the reason for a rejection \
or suspension.
Permissions: the Head Radiologist can turn each one on or off for each radiologist. A change \
applies from the next request. Pages, buttons and cards that need a permission that is off may \
be hidden.
Assistant: chats are not saved. They end when the page is refreshed or the user signs out. \
Messages can have up to 500 characters, with up to 5 a minute. It cannot see patients or \
records, open pages or change anything."""

RADIOLOGIST = """\
Dashboard cards: some cards are hidden if the permission to view their data is off. With no \
patients, the dashboard shows when the account was approved.
Only the Head Radiologist can open the Administration pages, decide registrations, suspend or \
reactivate accounts, change permissions and see the activity log. A radiologist sees Access \
denied on those pages.
To ask for a permission or account change, contact the Head Radiologist outside MCDSS."""

HEAD_RADIOLOGIST = """\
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
with the last 7 days. It includes account decisions, but not sign-ins or changes to a user's own \
profile or password."""

GUIDES = {Role.RADIOLOGIST: RADIOLOGIST, Role.HEAD_RADIOLOGIST: HEAD_RADIOLOGIST}
