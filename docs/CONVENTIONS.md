# MCDSS code conventions

How code is organised, written and tested. `CLAUDE.md` has the short version; this file has the detail. Tools marked **(K1)** are not named in the SRDS: they are this kit's proposal and must be confirmed with the user once, at the first coding session (decision K1).

## 1. Repository layout

One repository with the frontend and backend side by side.

```
mcdss/
├── CLAUDE.md                 rules for Claude Code
├── PROGRESS.md               progress log, updated every prompt
├── README.md                 how to install, run and test
├── docker-compose.yml        PostgreSQL for local work (K1)
├── .env.example              every variable, no real secrets
├── docs/                     plan, decisions, SRDS, design (this folder)
├── frontend/
└── backend/
```

### Frontend (React + Vite, JavaScript)

```
frontend/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx              mounts the app
│   ├── App.jsx               providers + router
│   ├── routes/               route table and guards (RequireAuth, RequireRole)
│   ├── api/                  one file per backend resource: auth.js, patients.js, xrays.js ...
│   │   └── client.js         fetch wrapper: base URL, token, refresh, error shape
│   ├── auth/                 auth context, session timer, useAuth hook
│   ├── components/
│   │   ├── ui/               design-system pieces: Button, Input, Badge, Modal, Toast, Table, EmptyState ...
│   │   └── layout/           AppShell, Sidebar, Topbar, AuthLayout, PatientHeader
│   ├── features/             one folder per area, holding its pages and pieces
│   │   ├── auth/             SignInPage, RegisterPage, ForgotPasswordPage ...
│   │   ├── dashboard/
│   │   ├── admin/            registrations/, radiologists/, change-requests/, activity-log/
│   │   ├── patients/
│   │   ├── clinical-records/
│   │   ├── xrays/
│   │   ├── profile/
│   │   ├── assistant/
│   │   └── errors/           NotFound, AccessDenied, ServerError
│   ├── hooks/                shared hooks (useDebounce, useUnsavedChanges ...)
│   ├── lib/                  pure helpers: formatDate, validators, password rules
│   ├── assets/logo/          logo SVGs from docs/design/assets/logo (no X-ray images, ever)
│   └── styles/               tokens.css, mcdss-components.css, mcdss-screens.css, app.css
└── tests/e2e/                Playwright flows
```

- Component unit tests sit next to the file: `PatientForm.jsx` and `PatientForm.test.jsx`.
- Name screen components after the design: `SignInPage` (AU-01), `PatientDetailPage` (PT-08). Put the screen code in a comment at the top of the file.

### Backend (FastAPI, Python)

```
backend/
├── pyproject.toml
├── alembic.ini
├── alembic/versions/         one migration per schema change
├── app/
│   ├── main.py               creates the app, mounts routers, CORS
│   ├── core/                 config.py (settings from .env), security.py (JWT, bcrypt), errors.py
│   ├── db/                   session.py, base.py
│   ├── models/               SQLAlchemy models, one file per SRDS entity: app_user.py, patient.py ...
│   ├── schemas/              Pydantic request/response models, one file per resource
│   ├── api/
│   │   ├── deps.py           current_user, require_role, require_permission
│   │   └── routes/           auth.py, admin_*.py, patients.py, clinical_records.py, xrays.py, chat.py
│   ├── services/             business rules: account_service.py, patient_service.py, xray_validation.py, activity_service.py, assistant_service.py, email_service.py
│   ├── llm/                  provider adapter for the Assistant (D1)
│   └── scripts/              seed_head_radiologist.py (D4), demo data
├── storage/                  uploaded X-rays (git-ignored, outside the web root)
└── tests/
    ├── conftest.py           test database, client, user factories
    ├── fixtures/xrays/       small good and bad sample files
    ├── unit/
    └── api/
```

- Routes stay thin: parse input, call a service, return a schema. Rules (ownership, status checks, approvals) live in services.
- Every write that a Head Radiologist should see in the activity log calls `activity_service.record(...)` (the SRDS `recordActivity()`).

## 2. Writing code

- **Small files.** Aim for 100 to 200 lines; split anything that passes about 250. One React component per file. One router per resource.
- **Minimal.** Build what the plan asks for, nothing more. No speculative options, wrappers or generic helpers used once. No dead code, commented-out code or leftover `console.log`/`print`.
- **Names** say what things are: `approveRegistration`, `PatientChangeRequest`, `validate_resolution`. SRDS names for domain objects.
- **Comments** explain why. Each file starts with one or two lines saying what it is for and which UC/SFR/screen it serves. Cite the source of a rule: `# Decision: radiologists cannot edit patients directly (DECISIONS.md)`.
- **Errors.** The API returns `{ "detail": "...", "code": "..." }` with the right HTTP status. The UI shows the exact messages from the designs.
- **Security.** Hash passwords with bcrypt. Short-lived access token plus refresh token. Check role, ownership and permission on every protected route. Validate every input with Pydantic. Store uploads with random names outside the web root. Never log passwords, tokens or file contents.
- **Text and dates** follow `docs/design/design-guidelines.md`: sentence case, `27 Nov 2026`, `14:05`, no emoji, no exclamation marks.
- **Formatting and linting (K1):** backend `ruff` (lint + format); frontend `eslint` + `prettier`. Run them before finishing a task.

## 3. Testing

| Layer | Tool (K1) | What to cover |
| --- | --- | --- |
| Backend unit | pytest | Services: status rules, ownership, approval flow, each X-ray validation rule, password rules |
| Backend API | pytest + httpx `TestClient`, separate test database | Every endpoint: success, validation errors, 401 not signed in, 403 wrong role or not owner |
| Frontend unit | Vitest + React Testing Library | Forms (validation messages), guards, components with logic |
| End to end | Playwright | Each flow in the plan's manual tests, run against the real backend with seeded data |

- Tests must not call the real LLM or send real email: use a fake adapter.
- X-ray test files live only in the backend tests. Prefer generating them in a fixture with Pillow (valid PNG/JPEG, too small, too large, corrupt, wrong type disguised by extension, blank, colour photo) over committing image files. Never put test or sample X-rays in the frontend.
- Commands (to be added to `README.md` in F0): `pytest`, `npm run test`, `npm run e2e`, `npm run lint`, `ruff check .`.

## 4. Git and GitHub

The two team members work one at a time on the same GitHub repository.

1. **Start:** `git status`, then `git pull` (ask first if there are local changes). Read `PROGRESS.md`.
2. **Work:** build, test, update `PROGRESS.md` after every prompt.
3. **Finish:** when the user is satisfied, commit the code, tests, `PROGRESS.md` and any changed `docs/` together.
4. **Hand over:** ask the user before pushing. After the push, the other member pulls and continues from `PROGRESS.md`.

Commit messages:
- One line, imperative, under about 60 characters: `Add patient search and paging`, `Fix suspended user session check`, `Add chest X-ray size validation`.
- A short body only when the reason is not obvious.
- No "Co-Authored-By", no "Generated with Claude Code", no AI mentions, no emoji. `.claude/settings.json` disables the automatic attribution lines.

Pushing and pull requests:
- Never push, open or merge a pull request, force-push, or create or delete a remote branch without asking the user in the terminal first. `.claude/settings.json` makes Claude Code ask for these commands.
- If the team decides to use branches and pull requests, record that in `docs/DECISIONS.md` and follow it.

Never commit `.env`, uploaded files, `node_modules`, build output or local databases. If a pull brings conflicts, stop and ask.
