# Signal Clone

This repository contains a Signal-like messaging app scaffold with a FastAPI backend and a Next.js frontend. Work is in progress — backend and frontend scaffolds are present and a seed script populates sample data.

Backend quickstart:

```bash
python -m pip install -r backend/requirements.txt
python -m pip install -r backend/requirements-dev.txt
cd backend
python seed.py
uvicorn app.main:app --reload --port 8000
```

Backend validation:

```bash
cd backend
pytest
```

Frontend quickstart:

```bash
cd frontend
npm install
npm run dev
```

Frontend validation:

```bash
cd frontend
npm run typecheck
npm run build
```

Checklist mapping assignment requirements:

- Authentication / Onboarding: Implemented mocked register (`/auth/register`) and verify (`/auth/verify`) flows with OTP `123456` and session token stored in localStorage.
- Contacts & Conversation List: Contacts endpoints (`/contacts`) and UI at `/contacts`; conversations listed in `/app` sorted by API (seeded sample data).
- One-on-One Messaging: Real-time via WebSocket (`/ws/{conversation_id}/{user_id}`), messages persisted in SQLite; delivery/read receipts implemented and shown as single/double checks.
- Group Messaging: Create groups (`/conversations/` with `is_group`), group members managed via `/conversations/{id}/members` endpoints and UI (add/remove/promote/demote).
- Signal Experience: Two-pane layout, message bubbles, typing indicators, basic styling to resemble Signal. More polish is planned under `Signal-like UI polish` task.
- Persistence: SQLite via SQLModel (`backend/app/models.py`) with seeded users, conversations, messages from `backend/seed.py`.

Notes / Next steps:
- Improve visual fidelity (fonts, exact spacing, icons) — ongoing.
- Add attachments, reactions, disappearing messages as bonuses.
- Deployment: backend and frontend can be deployed separately (e.g., Render + Vercel). Update README with deployment links when done.

Deployment with Docker

You can run both services locally with Docker and docker-compose. This creates containers for the frontend and backend and maps the SQLite database to `./database.db` in the repository root.

Start the services:

```bash
docker-compose up --build
```

Stop and remove containers:

```bash
docker-compose down
```

Notes:
- The backend exposes port `8000` (FastAPI / Uvicorn).
- The frontend exposes port `3000` (Next.js).
- The SQLite file `database.db` is mounted from the repository root so seeded data persists across container restarts.

Vercel (frontend) + Render (backend) deployment

1. Backend (Render)

- Option A — via `render.yaml` (recommended):
	- Connect your GitHub repository to Render.
	- Create a new service using the `render.yaml` in the repo (Render will detect it when you add the repo or you can import the file in the Render dashboard).
	- The `render.yaml` uses the included `backend/Dockerfile` to build and run the backend. It exposes port 8000.
	- Set any required environment variables in the Render dashboard; e.g., `FRONTEND_ORIGINS` to your Vercel URL (or `*` for permissive).

- Option B — manual: create a new Web Service, choose Docker, point to `backend/Dockerfile`, and set env var `FRONTEND_ORIGINS`.

2. Frontend (Vercel)

- Connect the repo in Vercel and select the `frontend` directory as the project root (or set the project to use Next.js at the repository root with `vercel.json`).
- Set the environment variable `NEXT_PUBLIC_API_BASE` to your Render backend URL (for example `https://signal-clone-backend.onrender.com`).
- Deploy — Vercel will build the Next.js app and serve it. The frontend will use `NEXT_PUBLIC_API_BASE` at runtime to call the backend.

3. Notes & tips

- CORS: backend reads `FRONTEND_ORIGINS` (comma-separated) to configure allowed origins. For production, set this to your Vercel deployment URL rather than `*`.
- Backend health endpoint: `GET /health` responds with 200 OK; Render will use its own health checks but `docker-compose` also uses this when testing locally.
- If you prefer pure Platform-as-a-Service flow without Docker, deploy backend as a Python web service (Gunicorn/Uvicorn) on Render and adjust the start command accordingly.

CI / GitHub Actions deployment

- Frontend: a workflow (`.github/workflows/deploy-frontend.yml`) is included to build and deploy the `frontend` directory to Vercel using the `vercel` CLI. To enable automatic deployments, add the following repository secret in GitHub: `VERCEL_TOKEN` (a personal token from your Vercel account). The workflow runs on pushes to `main`.

- Backend: a workflow (`.github/workflows/deploy-backend-render.yml`) is included to trigger a Render deploy via the Render API. To enable it, add these repository secrets in GitHub: `RENDER_SERVICE_ID` (the Render service id that looks like `srv-xxxxx`) and `RENDER_API_KEY` (your Render API key). The workflow sends a deploy request to Render when `main` is pushed.

Manual deploy quick checklist

- Vercel:
	- Create a Vercel project, point to the `frontend` directory or use `vercel.json`.
	- Add environment variable `NEXT_PUBLIC_API_BASE` with your backend URL.
	- (Optional) Create a `VERCEL_TOKEN` from your Vercel account for CI.

- Render:
	- Import the repo and use `render.yaml` or create a Docker service and use `backend/Dockerfile`.
	- Set `FRONTEND_ORIGINS` to your Vercel URL.
	- (Optional) Create a `RENDER_API_KEY` for CI and set `RENDER_SERVICE_ID` for the GitHub Action.




