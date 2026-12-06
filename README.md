# MCDSS

Multimodal Clinical Decision Support System: a final-year project at COMSATS University Islamabad, Wah Campus.

- **Frontend:** React (Vite), plain CSS
- **Backend:** FastAPI, SQLAlchemy, Alembic
- **Database:** Supabase (hosted PostgreSQL)
- **Screens:** designed to work in desktop and mobile browsers

The project documents are in `docs/` (start with `docs/README.md`), and progress is in `PROGRESS.md`.

## You need

- Python 3.12 or newer
- Node.js 22.22 or newer
- A Supabase project

## Install (Windows PowerShell)

Run each block from the project folder.

1. Create `.env`, then fill in every value. The comments in the file explain each one. Never commit `.env`.

   ```powershell
   Copy-Item .env.example .env
   ```

2. Install the backend, create the tables and add the Head Radiologist. If Python 3.12 is not your version, change `-3.12`.

   ```powershell
   cd backend
   py -3.12 -m venv .venv
   .venv\Scripts\python -m pip install -e .
   .venv\Scripts\python -m alembic upgrade head
   .venv\Scripts\python -m app.scripts.seed_head_radiologist
   ```

   The team shares one database, so the last two commands do nothing if they have already been run.

3. Install the frontend.

   ```powershell
   cd frontend
   npm ci
   ```

On macOS or Linux, use `cp` instead of `Copy-Item`, `python3` instead of `py -3.12`, and `.venv/bin/python` instead of `.venv\Scripts\python`.

## Run

Use two terminals, both starting in the project folder.

```powershell
cd backend
.venv\Scripts\python -m uvicorn app.main:app --reload
```

```powershell
cd frontend
npm run dev
```

- **App:** http://localhost:5173
- **API health check:** http://localhost:8000/api/health shows `{"status":"ok"}` when the API can reach the database.
- **API docs:** http://localhost:8000/api/docs

## Demo data

For the evaluation only, in the separate demo database (`docs/DEMO.md`). Set `DEMO_PASSWORD` in `.env`, then, after the Head Radiologist has been added:

```powershell
cd backend
.venv\Scripts\python -m app.scripts.seed_demo
```

It does nothing if the demo accounts already exist. Chest X-rays are then uploaded through the app.
