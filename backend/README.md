# Credora API

The FastAPI backend for Credora, a loan tracker for people who lend money informally. It tracks **who owes you money**, **how much** and **when**, sends due-date reminder emails, and powers the Gemini-based AI assistant.

👉 **See the [root README](../README.md) for the full project overview**, including the AI assistant, architecture and the web and mobile apps.

---

## Features

- Track borrowers and their loans (amount, interest rate, due date)
- Loan statuses: pending, paid and overdue (pending loans become overdue once the due date passes)
- Dashboard summary endpoint
- JWT login with email OTP, password reset by email OTP
- User and admin roles
- Daily due-date reminder emails, triggered by an API-key-protected endpoint
- AI assistant (`POST /ai/chat`) using Gemini function calling

---

## Tech Stack

- **FastAPI** – REST API
- **Python 3.11+**
- **Uvicorn** – ASGI server
- **PostgreSQL** with **Tortoise ORM** and **Aerich** migrations
- **google-genai** – Gemini 2.5 Flash Lite for the AI assistant

---

## Installation

1. **Create a virtual environment**
    ```bash
    python -m venv venv
    source venv/bin/activate   # Linux/macOS
    venv\Scripts\activate      # Windows
    ```

2. **Install dependencies**
    ```bash
    pip install -r requirements.txt
    ```

3. **Set up environment variables** (see [Environment Variables](#-environment-variables))
    ```bash
    cp .env.example .env
    ```

4. **Run database migrations**
    ```bash
    aerich upgrade
    ```

5. **Start the FastAPI server using Uvicorn:**
    ```bash
    uvicorn app.main:app --reload
    ```

When you change a model, generate a new migration and apply it:
```bash
aerich migrate --name "descriptive_name"
aerich upgrade
```

---

## 🚀 Production Readiness

✅ **CORS configured** for the web frontend  
✅ **Rate limiting** on authentication endpoints  
✅ **Global exception handling** with error logging  
✅ **Health check endpoint** (`/health`) for monitoring  
✅ **Pagination** on list endpoints  
✅ **Input validation** for borrowers and loans  
✅ **Bulk updates** when marking loans overdue  
✅ **Configuration management** with Pydantic Settings  

---

## 🔗 API Endpoints

### Authentication
- `POST /auth/req-login-otp` - Check email and password, then email a login OTP
- `POST /auth/login` - Verify OTP and get JWT token
- `GET /auth/me` - Get the current user
- `POST /auth/req-pass-reset-otp` - Request password reset OTP
- `POST /auth/verify-reset-otp` - Verify reset OTP
- `POST /auth/reset-password` - Reset password with token

### Users
- `POST /user/register` - Register new user
- `GET /user/get-users` - List all users (Admin only)
- `GET /user/get-user/{user_id}` - Get user by ID (Admin or self)
- `PUT /user/update-user/{user_id}` - Update user
- `DELETE /user/delete-user/{user_id}` - Delete user (Admin only)

### Borrowers
- `POST /borrower/create-borrower` - Create new borrower
- `GET /borrower/get-borrowers` - List borrowers (paginated, searchable)
- `PATCH /borrower/update-borrower/{borrower_id}` - Update borrower
- `DELETE /borrower/delete-borrower/{borrower_id}` - Delete borrower

### Loans
- `POST /loan/create-loan` - Create new loan
- `GET /loan/get-my-loans` - List loans (paginated, filterable)
- `GET /loan/borrower/{borrower_id}/loans` - List one borrower's loans
- `PATCH /loan/update-loan/{loan_id}` - Update loan
- `DELETE /loan/delete-loan/{loan_id}` - Delete loan
- `POST /loan/send-due-reminders` - Send due-date reminder emails (requires `X-API-Key`)

### Dashboard
- `GET /dashboard/summary` - Totals, status breakdown, recent activity, top borrowers, upcoming loans

### AI
- `POST /ai/chat` - Ask the AI assistant a question (streams the answer)

### System
- `GET /health` - Health check endpoint

---

## 🌐 CORS Configuration

Allowed origins are set in `CORS_ORIGINS` in `app/core/config.py`. They include the local dev servers:
- `http://localhost:3000`
- `http://localhost:5173` (Vite)

**For production**: add your frontend URL to `CORS_ORIGINS`.

---

## 🐳 Docker Quick Start

Start the API (it connects to the database in `DATABASE_URL`):
```bash
docker-compose up -d
```

View logs:
```bash
docker-compose logs -f web
```

Stop services:
```bash
docker-compose down
```

---

## 📝 Environment Variables

Copy `.env.example` to `.env` and fill in the values. The variable names and what they're for are listed in the [root README](../README.md#backend).

**Important**: Use a strong `SECRET_KEY` in production!
```bash
# Generate a secure key:
openssl rand -hex 32
```

---

## 🧪 Testing

Install dependencies and run tests:
```bash
pip install -r requirements.txt
pytest tests/ -v
```

The tests mock Gemini and all HTTP calls, so they don't need API keys or a database.

---

## 📚 Documentation

- **API Documentation**: http://localhost:8000/docs (Swagger UI)
- **Alternative Docs**: http://localhost:8000/redoc

---

## ⚠️ Production Deployment

**Before deploying to production:**

1. Set all environment variables
2. Use a secure random `SECRET_KEY`
3. Point `DATABASE_URL` at a production PostgreSQL database
4. Add the production frontend URL to `CORS_ORIGINS`
5. Serve over HTTPS

---

## 👨‍💻 Author

Benjamin Cyubahiro - [GitHub](https://github.com/bencyubahiro77)
