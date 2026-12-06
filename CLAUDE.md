# MCDSS: rules for Claude Code

MCDSS (Multimodal Clinical Decision Support System) is a final-year project at COMSATS University Islamabad, Wah Campus. Team: Muhammad Yahya Tamimy and Talal Ahmed Tarar. Supervisor: Ms Maha Rasheed. The 8th-semester viva checks the running system against the SRDS diagrams, so the code must match the documents.

We are building **Phase 1** (7th semester, about 30% of the project): accounts and roles, the Head Radiologist admin portal, patient management, clinical records, chest X-ray upload with validation, and the Assistant chatbot. There is **no AI analysis** in Phase 1.

Two team members work on this repository **one at a time**. Whoever works pulls first and commits when done, so the other person's Claude Code continues from the same `PROGRESS.md`. See section 7.

## 1. Start of every session

Do these in order before writing any code:

1. Run `git status` and `git pull` (ask the user first if there are local changes). The other team member may have pushed new work and an updated `PROGRESS.md`.
2. Read `PROGRESS.md`. The newest entry says where the last session stopped, who ran it, and what comes next. Do not redo work it marks as done.
3. Read `docs/PHASE-1-PLAN.md` and find the next unfinished feature (or the one the user names).
4. Read `docs/DECISIONS.md`. If the feature depends on an **open** decision, ask the user before building it.
5. For any screen you will build, open its PNG and HTML in `docs/design/screens/` (index: `docs/SCREENS.md`), and plan its mobile layout too (section 4). For any flow, open the matching SRDS diagram in `docs/reference/diagrams/`.
6. Tell the user in a few lines: what was done last time, what you plan to do now, and any question you need answered. Wait for their go-ahead before large work.

The command `/start` runs these steps. `/wrap-up` runs sections 6 and 7.

## 2. Sources of truth (in this order)

1. **What the user says in this session.**
2. `docs/DECISIONS.md`: the team's decisions. Where they differ from the SRDS, the decision wins.
3. `docs/reference/MCDSS-SRDS_V2.pdf` (text copy `MCDSS-SRDS_V2.txt`): requirements SFR-001 to SFR-022, use cases UC-01 to UC-10, NFRs, tech stack.
4. **The SRDS diagrams** in `docs/reference/diagrams/` (index with figure numbers, pages and Phase 1 scope: `docs/reference/diagrams/README.md`). They are part of the SRDS and carry the same weight as its text. The viva compares the running system against them, so code must follow them:
   - **Class diagram (fig 5.3) and ERD (fig 5.4):** entity, attribute and relationship names, multiplicities, and the database schema. Every model and migration must trace back to these.
   - **Use case diagrams (figs 3.1 to 3.11):** which actor can do what. Permissions and the features each role sees come from here.
   - **Sequence diagrams (figs 5.4.1 to 5.4.10):** the order of steps in each flow, which component calls which, and the success and error paths. Build routes, services and screens to follow the same order and messages.
   - **State machine (fig 5.6):** the allowed states and transitions (for example `accountStatus`, `processingStatus`). Do not add states or transitions that are not drawn.
   - **Activity diagram (fig 5.7):** the overall user flow and decision points.
   - **Package (fig 5.1), deployment (fig 5.2) and system design (fig 2.1):** module boundaries and how frontend, backend, database and the LLM API connect.
   - Before building any feature, open the diagrams for it (use case + sequence at minimum, plus class/ERD if it touches data) and say in your plan which figures you followed. Build only the parts the README marks as Phase 1.
   - `DiagnosisHistory` stores only the diagnoses a radiologist makes for a patient. The activity log is `ActivityLog` (figs 5.3 and 5.4 in SRDS V2). It covers only what radiologists do with patient data, the Head Radiologist's decisions (on change requests and accounts), and the Head Radiologist's direct edits and deletions of patients. It never covers sign-in, sign-out, sending a registration, or users changing their own profile or password (`docs/DECISIONS.md`).
   - If the plan differs from the ERD, follow the ERD unless `docs/DECISIONS.md` says otherwise.
   - The PNGs are crops of the PDF. If a PNG is unclear, check the PDF page. If a diagram disagrees with the SRDS text or with another diagram, stop and ask; do not pick one yourself.
5. `docs/reference/MCDSS-Proposal-Revised.pdf`: modules and team split.
6. `docs/design/`: the design system, logo and the final screen designs.

Use the SRDS names in code: `AppUser`, `AccessControl`, `Patient`, `ClinicalRecord`, `ChestXRay`, `ChangeRequest`, `ActivityLog`, and their attribute names (`patientName`, `accountStatus`, `processingStatus` ...). In Python and SQL use the snake_case form (`app_user`, `patient_name`). Do not invent entities, fields, screens or features that are not in these documents.

**Keep SRDS changes to the minimum.** The team wants to change the SRDS as little as possible. Use the current diagrams as they are, with their existing classes, attributes and relationships. Do not add implementation columns, or any table the ERD does not need. Do not suggest optional diagram changes. Only if a feature would lose functionality without a change, stop and ask, and explain the smallest SRDS change that would cover it. The agreed list is in `docs/DECISIONS.md` ("SRDS changes"); keep it current and never grow it without approval.

## 3. Never decide alone

You are working for the person running this session. **Do not make choices for them.**

- Ask only what is needed to build the current feature. Leave questions about later features until they are being built, and skip optional recommendations.
- Wait for a clear go-ahead before writing code. Answering questions is not a go-ahead.
- If something is ambiguous, missing, or contradicts another document, stop and ask. Give 2 or 3 options and say which one you recommend and why.
- If you believe a change to the documents or the design is needed (an extra field, a different flow, a new library, a different validation rule), explain why and **wait for approval**. Do not build it first.
- Open decisions are listed in `docs/DECISIONS.md`. Never pick one of them yourself, even if a default seems obvious.
- When the user answers, record the answer in `docs/DECISIONS.md` (who decided, date) and in `PROGRESS.md`.
- Adding a dependency, changing the folder structure, changing the database schema or an API contract all count as choices: ask first.

## 4. UI must match the design exactly

- The screens in `docs/design/screens/` are **final**. Build each React screen to match its PNG: same layout, text, order, spacing, states and copy.
- **Every screen must work on both web and mobile**, even though most boards show only the desktop layout. Build both together and follow "Web and mobile" in `docs/design/design-guidelines.md` and the `m-*` boards. Never change the desktop design to make a screen fit a phone. A screen that has not been checked on mobile is not done.
- **Never show "COMSATS University Islamabad, Wah Campus" on any screen**, even where a design has it. Keep the rest of the layout as designed, and leave that text out when comparing screenshots.
- Style the frontend with **plain CSS** only: no Tailwind, CSS frameworks, CSS-in-JS, Sass or UI component libraries. Copy the design tokens (`docs/design/tokens.css`) and the `mc-*` classes (`docs/design/mcdss-components.css`, `docs/design/mcdss-screens.css`) into `frontend/src/styles/` and build on them. Do not hard-code colours, sizes or fonts that exist as tokens.
- `mcdss-screens.css` grew in rounds during design, so some selectors (for example `.fab`, `.mc-chat__*`) are defined more than once and later rules win. Build the **final** look shown in the PNGs cleanly; do not copy the stacked overrides.
- Read `docs/design/design-guidelines.md` and `docs/design/implementation.md` before the first UI task (skip the Tailwind section of `implementation.md`: the project uses plain CSS). The screen designs are newer than those two files and `tokens.json`. Where they differ (for example, the solid teal Assistant with gradient bubbles), follow the screens and `docs/DECISIONS.md`. The licence number field on the registration form is an approved addition to the design.
- Logo: use the files and rules in `docs/design/assets/logo/` (`LOGO.md`). The Assistant robot icon is `docs/design/assets/icons/assistant-bot-icon.svg`. Other icons: `lucide-react`, stroke width 1.75. Fonts: IBM Plex Sans and IBM Plex Mono.
- No gradients, glows, purple, emoji, sparkles, pill shapes or big shadowed cards. Gradients are allowed **only inside the Assistant chat box**, as designed.
- Every scroll area uses the slim custom scroll bar from the CSS, never the browser default.
- **No dummy or sample X-ray images in the frontend or in `public/`.** Chest X-ray images only ever come from a radiologist's upload, served by the backend. Where no image exists, show the designed empty state. (The dark "Uploaded chest X-ray" box in the design boards is only a placeholder.) When you need X-ray images for checking, generate them in a temporary folder outside the repository. Never commit them.
- Use Playwright to open every screen and state you built, take screenshots, and compare them with the PNGs in `docs/design/screens/` (layout, text, spacing, states). Fix any difference and check again before reporting (section 6).
- Parts of a design board marked "8th" are not built in Phase 1.
- If a screen you need has no design, or a design conflicts with the documents, ask. Do not improvise a new look.

## 5. Code quality

Full rules: `docs/CONVENTIONS.md`. The short version:

- Clean, minimal, readable code. No dead code, no commented-out code, no placeholder `TODO`s left behind, no unused imports, no "just in case" abstractions.
- **Files stay small: aim for 100 to 200 lines, never more than about 250.** Split by responsibility when a file grows.
- Follow the folder structure in `docs/CONVENTIONS.md`. One component per file, one router per resource, business rules in services, not in routes or components.
- Comments explain **why**, not what. Add a short header comment to each module, and comments where the rule comes from a document (for example `# UC-05: radiologists see only their own patients`).
- **No internal planning names in the code** (file names, code, comments or anything users see): no "Phase 1", "F0" or "7th semester". Use names an examiner will understand.
- **One migration per table or change**, in its own file. A migration that creates a table is named after its class in figure 5.3 (for example `0006_Patient.py`).
- Enforce permissions on the **backend** (role, ownership and `AccessControl`); the frontend only hides what the user cannot do.
- No secrets in code or git. Use `.env` (with `.env.example` committed).
- **No test files in the project folder:** no `tests/` or `e2e/` folders, `*.test.jsx` files, fixtures, test scripts in `package.json`, or test runner setup (including test dependencies). See section 6.

## 6. Verify everything yourself, then record it

The user does not test in the browser. Never give them test steps. After every task, before you tell the user it is done:

1. **Check the frontend.** Use Playwright to open every screen and flow you built, take screenshots, and compare them with the PNGs in `docs/design/screens/` (layout, text, spacing, states). Check every screen and state on both desktop and mobile, at the sizes in `docs/CONVENTIONS.md` section 3.
2. **Check the backend.** Call the endpoints you built or changed. Cover success, invalid input, not signed in (401) and access denied (403: wrong role, not the owner, or permission off).
3. **Fix and check again.** If something does not match or fails, fix it and repeat the check before reporting. Never skip or weaken a check to get a pass.
4. **Keep all testing outside the repository.** Put Playwright, temporary scripts, generated X-ray images and screenshots in a temporary folder outside the project. Delete the scripts and images after checking, and the screenshots after reporting. Nothing related to testing is ever committed.
5. **Report honestly:** what you checked, what passed and what failed, with screenshots where useful. If you could not check something, say so.
6. **Check against the plan**: go through the feature's "Claude Code verifies" line in `docs/PHASE-1-PLAN.md`, tick the acceptance criteria you met, and say which are still open.
7. **Update `PROGRESS.md`** (newest entry at the top, format inside the file). Do this at the end of **every** prompt that changed code or docs, not only at the end of the session, so the next person can pick up from it even if the session ends suddenly.

## 7. Git and GitHub (two people, one at a time)

- **Commit when the user is satisfied.** When the user confirms a piece of work is done (your checks pass, and they are happy with the result), propose a commit. Each commit includes the code and the updated `PROGRESS.md` and `docs/` files, so whoever pulls next sees the same state.
- **Commit messages are short and clean:** one line, imperative, under about 60 characters, saying what changed. For example `Add patient search and paging` or `Fix suspended user session check`. Add a short body only if the reason is not obvious.
- **No attribution of any kind** in commits or pull requests: no "Co-Authored-By", no "Generated with Claude Code", no AI mentions, no emoji. (`.claude/settings.json` turns the automatic lines off; do not add them by hand either.)
- **Never push, open a pull request, merge, force-push or create or delete a remote branch without asking the user in the terminal first**, every time. Show what will be pushed (branch and commits) and wait for a clear yes. Committing locally is fine once the user has agreed the work is done.
- Before ending a session, make sure the user knows whether their work is committed and pushed. Unpushed work blocks the other team member.
- Never commit anything related to testing (section 6). Before each commit, check that no test files, test setup, screenshots or test images are included.
- Never commit `.env`, uploads, `node_modules`, build output or local databases. The kit's `.gitignore` covers these; ask before changing it.
- If `git pull` brings in conflicts, stop and ask; do not resolve them by discarding someone's work.

## 8. Scope guard

Not in Phase 1 (do not build, even partly): AI analysis, image models, preprocessing or feature extraction, multimodal fusion, heatmaps, RAG recommendations, reports and PDF export, View Scan & Report History (UC-03), comparing chest X-rays, brightness or contrast controls, checking that an image really is a chest X-ray. If a task seems to need one of these, ask.

## 9. Stack (from the SRDS and `docs/DECISIONS.md`)

- Frontend: React (JavaScript) with Vite and React Router, styled with plain CSS (no Tailwind or other CSS framework).
- Backend: Python, FastAPI, SQLAlchemy, Alembic migrations, Pydantic.
- Database: Supabase (hosted PostgreSQL). No local PostgreSQL.
- No Docker, containers or Compose files anywhere in the project.
- Image checks: Pillow and OpenCV (pydicom only if decision D2 says DICOM).
- Chatbot: an LLM API called from the backend only (provider is decision D1).
- REST over HTTPS with JSON, JWT auth, bcrypt password hashing, role-based access control.

Testing tools such as Playwright stay outside the repository (section 6). ESLint, Prettier and ruff are not used. Ask before adding any other tool.

## 10. How to talk to the user

- Plain, short messages. Lead with what you did or what you need.
- When you need a decision, ask one clear question with options and your recommendation.
- Never claim something works without having run it.
