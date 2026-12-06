# MCDSS code conventions

How code is organised, written and checked. `CLAUDE.md` has the short version; this file has the detail. The tools follow the 29 Nov 2026 answers in `docs/DECISIONS.md`, which also lists the details still to be confirmed.

## 1. Repository layout

One repository with the frontend and backend side by side. It contains no test files, fixtures, test scripts or test runner setup (section 3).

```
mcdss/
├── CLAUDE.md                 rules for Claude Code
├── PROGRESS.md               progress log, updated every prompt
├── README.md                 how to install and run
├── .env.example              every variable, no real secrets
├── docs/                     plan, decisions, SRDS, design (this folder)
├── frontend/
└── backend/
```

### Frontend (React + Vite, JavaScript, plain CSS)

```
frontend/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx              mounts the app
    ├── App.jsx               providers + router
    ├── routes/               route table and guards (RequireAuth, RequireHead)
    ├── api/                  one file per backend resource: auth.js, patients.js, xrays.js ...
    │   └── client.js         fetch wrapper: base URL, token, refresh, error shape
    ├── auth/                 auth context, session timer, useAuth hook
    ├── components/
    │   ├── ui/               design-system pieces: Button, Input, Badge, Modal, Toast, Table, EmptyState ...
    │   └── layout/           AppShell, Sidebar, MobileMenu, PageLayout (top bar), OfflineBanner, ConnectionProvider, AuthLayout, PatientHeader
    ├── features/             one folder per area, holding its pages and pieces
    │   ├── auth/             SignInPage, RegisterPage, ForgotPasswordPage ...
    │   ├── dashboard/
    │   ├── admin/            registrations/, radiologists/, change-requests/, activity-log/
    │   ├── patients/
    │   ├── clinical-records/
    │   ├── xrays/
    │   ├── profile/
    │   ├── assistant/
    │   └── errors/           NotFound, AccessDenied, ServerError
    ├── hooks/                shared hooks (useDebounce, useUnsavedChanges ...)
    ├── lib/                  pure helpers: formatDate, validators, password rules
    ├── assets/logo/          logo SVGs from docs/design/assets/logo (no X-ray images, ever)
    └── styles/               plain CSS, no Tailwind: app.css loads tokens, components, screens, auth, xray, loading, assistant and responsive (last)
```

- Empty folders hold a `.gitkeep` so that Git keeps them. Delete it when you add the first file.
- Name screen components after the design: `SignInPage` (AU-01), `PatientDetailPage` (PT-08). Put the screen code in a comment at the top of the file.

### Backend (FastAPI, Python)

```
backend/
├── pyproject.toml
├── alembic.ini
├── alembic/versions/         one file per table or change, e.g. 0006_Patient.py
└── app/
    ├── main.py               creates the app, mounts routers, CORS
    ├── core/                 config.py (settings from .env), security.py (bcrypt, password rules), tokens.py (JWT), permissions.py (names and groups), local_time.py (Pakistan time), display_ids.py (PT and XR IDs), rate_limit.py, errors.py
    ├── db/                   session.py, base.py
    ├── models/               SQLAlchemy models, following the ERD: app_user.py, patient.py ...
    ├── schemas/              Pydantic request/response models, one file per resource
    ├── api/
    │   ├── deps.py           current_user, require_role, require_permission
    │   ├── session_cookie.py starts and ends sessions
    │   ├── radiologist_detail.py collects the data for AD-11
    │   ├── admin_dashboard.py    collects the data for AD-01
    │   ├── clinician_dashboard.py collects the data for RD-01
    │   └── routes/           auth.py, admin_*.py, patients.py, clinical_records.py, xrays.py, chat.py
    ├── email_templates/      HTML emails and their logo, filled in by services/email_templates.py
    ├── services/             business rules: account_service.py, patient_service.py, xray_validation.py, activity_service.py, assistant_service.py, email_service.py
    ├── llm/                  the Assistant: groq.py (provider adapter), guide.py (what it knows; update with every feature), prompt.py
    └── scripts/              seed_head_radiologist.py (D4), demo data
```

- Routes stay thin: parse input, call a service, return a schema. Rules (ownership, status checks, approvals) live in services.
- The activity log records only these actions: adding or viewing a patient, adding or editing a clinical record, uploading or viewing a chest X-ray, sending a change request for a patient or X-ray, the Head Radiologist's decisions on those requests, and the Head Radiologist's account decisions (approving or rejecting a registration, suspending or reactivating an account, changing permissions), and the Head Radiologist's direct edits and deletions of patients. Do not log sign-in, sign-out, sending a registration, or users changing their own profile or password.
- `DiagnosisHistory` holds only diagnoses, so never store the activity log there. The log has its own `activity_log` table (D5), which is `ActivityLog` in SRDS V2 (figures 5.3 and 5.4).

## 2. Writing code

- **Small files.** Aim for 100 to 200 lines; split anything that passes about 250. One React component per file. One router per resource.
- **Minimal.** Build what the plan asks for, nothing more. No speculative options, wrappers or generic helpers used once. No dead code, commented-out code or leftover `console.log`/`print`.
- **Migrations:** one file per table or change, numbered in order. A migration that creates a table is named after its class in figure 5.3, spelled the same way (`0006_Patient.py`; the PERMISSIONS link uses its name on the diagram, `0003_permissions.py`). Any other migration starts with the class it changes, if there is one, then says what it does (`0013_AccessControl_radiologist_permissions.py`). A migration that creates a table also turns on its Row Level Security. Once a migration has run on the shared database or been pushed, never edit it; add a new one.
- **No internal planning names** in file names, code, comments or anything users see: no "Phase 1", "F0" or "7th semester".
- **Names** say what things are: `approveRegistration`, `PatientChangeRequest`, `validate_resolution`. SRDS names for domain objects.
- **Comments** explain why. Each file starts with one or two lines saying what it is for and which UC/SFR/screen it serves. Cite the source of a rule: `# Decision: radiologists cannot edit patients directly (DECISIONS.md)`.
- **Errors.** The API returns `{ "detail": "...", "code": "..." }` with the right HTTP status, plus extra values when the screen needs them separately (such as `suspension`). The UI shows the exact messages from the designs.
- **Security.** Hash passwords with bcrypt. Short-lived access token plus refresh token. Check role, ownership and permission on every protected route. Validate every input with Pydantic. Store uploads privately with random names; the storage location is decided at F12. Never log passwords, tokens or file contents.
- **Text and dates** follow `docs/design/design-guidelines.md`: sentence case, `27 Nov 2026`, `14:05`, no emoji, no exclamation marks.
- **Formatting:** keep the style consistent. ESLint, Prettier and ruff are not used.

## 3. Testing

Claude Code checks everything itself after each task. The user does not test in the browser and is never given test steps.

| Area | How Claude Code checks it | What to cover |
| --- | --- | --- |
| Screens | Playwright screenshots compared with the PNGs in `docs/design/screens/` | Layout, text, spacing and every state built |
| Mobile | Playwright with touch at 320, 360, 390, 430 and 768px wide, and phones held sideways (667x375, 844x390 and 932x430) | Every screen, dialog, panel, menu and state, including errors, empty states and very long text. No sideways page scrolling, nothing cut off or overlapping, every action can be reached, and only tables scroll sideways. Look at the screenshots too |
| Desktop unchanged | Screenshots at 1024, 1280 and 1440px wide, before and after a layout or shared style change | A change for mobile must not change the desktop design |
| User flows | Playwright with the real frontend and backend | Forms, validation messages, route guards and every flow built |
| Backend endpoints | Requests to the running API | Success, validation errors, 401 not signed in, 403 wrong role, not the owner or permission off |
| Backend rules | Requests to the API, or temporary scripts outside the repository | Account statuses, ownership, approvals, password rules and each X-ray validation rule |

- If a check fails or a screen does not match, fix it and run the check again before reporting.
- **No test files go in the project folder:** no `tests/` or `e2e/` folders, `*.test.jsx` files, fixtures, test scripts in `package.json`, or test runner setup (including test dependencies). Nothing related to testing is ever committed.
- Install Playwright, write temporary scripts and save screenshots in a temporary folder outside the repository. Delete the scripts after checking, and the screenshots after reporting.
- When X-ray images are needed, generate them in that temporary folder (valid PNG/JPEG, too small, too large, corrupt, wrong type disguised by extension, blank, colour photo). Delete them after checking and never commit them.
- Supabase is shared. Use clearly named temporary records, and afterwards delete only the records and uploads you created.
- Do not call the real LLM or send real email during checks. Use temporary stand-ins outside the repository, and say what was not checked with the real service.
- Report honestly: what was checked, what passed and what failed, with screenshots where useful.

## 4. Git and GitHub

The two team members work one at a time on the same GitHub repository.

1. **Start:** `git status`, then `git pull` (ask first if there are local changes). Read `PROGRESS.md`.
2. **Work:** build, verify (section 3), update `PROGRESS.md` after every prompt.
3. **Finish:** when the user is satisfied, commit the code, `PROGRESS.md` and any changed `docs/` together. Never include test files.
4. **Hand over:** ask the user before pushing. After the push, the other member pulls and continues from `PROGRESS.md`.

Commit messages:
- One line, imperative, under about 60 characters: `Add patient search and paging`, `Fix suspended user session check`, `Add chest X-ray size validation`.
- A short body only when the reason is not obvious.
- No "Co-Authored-By", no "Generated with Claude Code", no AI mentions, no emoji. `.claude/settings.json` disables the automatic attribution lines.

Pushing and pull requests:
- Never push, open or merge a pull request, force-push, or create or delete a remote branch without asking the user in the terminal first. `.claude/settings.json` makes Claude Code ask for these commands.
- If the team decides to use branches and pull requests, record that in `docs/DECISIONS.md` and follow it.

Never commit anything related to testing, `.env`, uploaded files, `node_modules`, build output or local databases. If a pull brings conflicts, stop and ask.
