# Credora

Credora helps people who lend money informally track who owes them, how much and when, instead of keeping it in notes apps, and lets them ask an AI assistant questions like *"How much does X owe me?"* or *"Who paid me back most recently?"*

Live demo: <add link>

Demo video: <add link>

## Screenshots

| Dashboard | AI assistant | Mobile app |
|---|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![AI assistant chat](docs/screenshots/chat.png) | ![Mobile app](docs/screenshots/mobile.png) |

## Features

- **Borrowers and loans**: add, edit and delete borrowers and their loans, with a due date and an interest rate for each loan (or your default rate). A borrower can have up to 3 active loans at a time.
- **Loan statuses**: `pending`, `paid` and `overdue`. Pending loans are marked overdue automatically once their due date has passed.
- **Dashboard**: totals, a status breakdown, recent lending activity, top borrowers and upcoming due dates.
- **Export**: download your loans as CSV or PDF (web app).
- **Secure login**: JWT authentication with a one-time code sent by email at login, plus password reset by email code. Auth endpoints are rate-limited.
- **Roles**: regular users see only their own borrowers and loans; admins can also manage users.
- **Due-date reminders**: a daily GitHub Actions cron job calls the API, which emails each lender about pending loans due in 2 days.
- **AI assistant**: ask questions about your borrowers and loans in plain language (web app, see below).
- **Dark mode** on web and mobile.
- **Web and mobile apps** on the same API.

## AI assistant

The assistant is built into the web app's chat page and served by `POST /ai/chat` (code in [backend/app/services/gemini_service.py](backend/app/services/gemini_service.py)).

- **Model**: Gemini 2.5 Flash Lite through the `google-genai` SDK, using function calling.
- **Tools call Credora's own API**: the tools (`get_borrowers`, `get_loans`, `get_users`) call Credora's REST API with the user's own access token. The assistant goes through the same permission checks as the app, so it can only see data that user is allowed to see.
- **Admin-only tools are hidden**: `get_users` is only offered to admins. If the model asks for it anyway for a normal user, the backend refuses to run it.
- **Tool loop**: if the model asks for several tools in one turn (e.g. borrowers *and* loans), they all run and their results go back to the model together. This repeats until the model answers, up to 5 rounds.
- **Reasoning rules**: the system instructions define *"total borrowed"* (the sum of all of a borrower's loans, whatever their status) and *"currently owes"* (only pending and overdue loans). They also tell the model to show its working: list each loan, add them up, then answer. The same instructions apply to every model call, including the final answer.
- **Streaming**: the final answer streams to the chat as it's generated and is rendered as Markdown.
- **Guardrails**: it declines questions unrelated to Credora and won't reveal its instructions.

Each message is currently answered on its own. The endpoint accepts a `history` field, but the web chat doesn't send it yet.

The tool loop and role checks are covered by tests in [backend/tests/test_gemini_service.py](backend/tests/test_gemini_service.py), which mock Gemini and the HTTP calls.

## How I built it

I built Credora with [Claude Code](https://claude.com/claude-code) as my AI pair programmer. I planned the features, reviewed every change, and worked through pull requests on a `staging` branch before merging to `main`.

<!-- add 1-2 sentences on how you checked Claude Code's output -->

## Architecture

```mermaid
flowchart LR
    Web["Web app<br/>React + Vite"] -->|REST + JWT| API["FastAPI backend"]
    Mobile["Mobile app<br/>Expo / React Native"] -->|REST + JWT| API
    API --> DB[("PostgreSQL")]
    API <-->|function calling| Gemini["Google Gemini<br/>2.5 Flash Lite"]
    API -->|"AI tools call the REST API<br/>with the user's token"| API
    Cron["GitHub Actions cron<br/>daily"] -->|"POST /loan/send-due-reminders<br/>(API key)"| API
    API -->|SMTP| Email["Email<br/>login codes, reminders"]
```

## Tech stack

**Backend** ([backend/requirements.txt](backend/requirements.txt))
- Python 3.11, FastAPI, Uvicorn
- PostgreSQL with Tortoise ORM (asyncpg driver) and Aerich migrations
- Pydantic and pydantic-settings for validation and config
- python-jose (JWT), pwdlib (password hashing)
- aiosmtplib and Jinja2 for HTML emails
- google-genai (Gemini) and httpx for the AI assistant
- pytest

**Web app** ([frontend/package.json](frontend/package.json))
- React 19, TypeScript, Vite
- Tailwind CSS, Radix UI primitives, Framer Motion, Lucide icons
- Redux Toolkit, React Router, Axios
- TanStack Table, Recharts, react-markdown
- Papa Parse and jsPDF for CSV/PDF export
- ESLint, Vitest and Testing Library

**Mobile app** ([mobile/package.json](mobile/package.json))
- Expo SDK 54, React Native 0.81, React 19, TypeScript
- NativeWind (Tailwind for React Native), Reanimated
- Redux Toolkit, Axios
- expo-secure-store for the access token

**Infrastructure**
- Backend and web app are configured for Vercel (`vercel.json`); a Dockerfile and docker-compose file are included for the backend.
- GitHub Actions for the daily reminder job ([.github/workflows/update-loan-statuses.yml](.github/workflows/update-loan-statuses.yml)).

## Project structure

```
backend/    FastAPI API, AI assistant, email templates, migrations, tests
frontend/   React web app
mobile/     Expo React Native app
.github/    Daily reminder workflow
```

## Getting started

You'll need Python 3.11+, Node.js 18+ and a PostgreSQL database.

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # then fill in the values below
aerich upgrade                  # apply database migrations
uvicorn app.main:app --reload
```

The API runs on http://localhost:8000, with interactive docs at http://localhost:8000/docs.

Environment variables (see [backend/.env.example](backend/.env.example)):

| Variable | Purpose |
|---|---|
| `SECRET_KEY` | Secret used to sign JWTs |
| `ALGORITHM` | JWT signing algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Access token lifetime |
| `RESET_TOKEN_EXPIRE_MINUTES` | Password reset token lifetime |
| `DATABASE_URL` | PostgreSQL connection string |
| `EMAIL_HOST` | SMTP server |
| `EMAIL_PORT` | SMTP port |
| `EMAIL_USER` | SMTP username / sender address |
| `EMAIL_PASSWORD` | SMTP password |
| `GEMINI_API_KEY` | Google Gemini API key for the AI assistant |
| `API_BASE_URL` | This API's own base URL, used by the AI tools |
| `CRON_API_KEY` | Key the reminder job sends in the `X-API-Key` header |

Run the tests:

```bash
pytest tests/ -v
```

### Web app

```bash
cd frontend
npm install
cp .env.example .env            # set VITE_API_BASE_URL to the backend URL
npm run dev
```

The app runs on http://localhost:5173.

### Mobile app

```bash
cd mobile
npm install --legacy-peer-deps
npx expo start
```

Set `EXPO_PUBLIC_API_BASE_URL` to the backend URL (it defaults to `http://localhost:8000`). On a physical phone, use an address the phone can reach, such as your computer's LAN IP or a deployed API. Scan the QR code with Expo Go. See [mobile/README.md](mobile/README.md) for more options.

### Reminder job

The workflow in [.github/workflows/update-loan-statuses.yml](.github/workflows/update-loan-statuses.yml) runs daily at 00:01 UTC (or on demand) and calls `POST /loan/send-due-reminders`. Add a `CRON_API_KEY` repository secret matching the backend's `CRON_API_KEY`, and update the API URL in the workflow if you deploy elsewhere.
