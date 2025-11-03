# Loan Tracker App

A simple FastAPI application to track loans and borrowers. This project helps you manage **who owes you money**, **how much**, and uses AI to assist in deciding **how much you could lend** based on repayment history.

---

## Features

- Track borrowers and loan amounts  
- Monitor repayment status  
- AI-assisted suggestions on lending limits based on repayment behavior  
- Simple API endpoints to add, view, and update loans  

---

## Tech Stack

- **FastAPI** – for building the REST API  
- **Python 3.11+**  
- **Uvicorn** – ASGI server for running FastAPI  
- Optional: AI logic for lending suggestions (can be extended with OpenAI, ML models, etc.)

---

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/bencyubahiro77/BE-LendWatch.git
   ```

2. **Create a virtual environment**
    ```bash
    python -m venv venv
    source venv/bin/activate   # Linux/macOS
    .\.venv\Scripts\activate     # Windows
    ```


3. **Install dependencies**
    ```bash
    pip install -r requirements.txt
    ```

4. **Initialize the database (First time setup only)**  
    # Initialize Aerich migrations
    ```bash
    aerich init -t app.db.init_db.TORTOISE_ORM
    ```

    # Create aerich migration tracking tabl
    ```bash
    aerich init-db 
    ```
5. **Generate migration for your borrower model change**
    ```bash
    aerich migrate --name "desriptive_name_unique_constraint"
    ```

6. **Run database migrations**
    ```bash
    aerich upgrade
    ```             

7. **Start the FastAPI server using Uvicorn:**
    ```bash
    uvicorn app.main:app --reload
    ```

---

## 🚀 Recent Improvements

This project has undergone a comprehensive production readiness review. Key improvements include:

✅ **CORS configured** for React/Vite frontend integration  
✅ **Rate limiting** on authentication endpoints  
✅ **Global exception handling** with proper error logging  
✅ **Health check endpoint** (`/health`) for monitoring  
✅ **Pagination** added to list endpoints  
✅ **Input validation** for borrowers and loans  
✅ **Performance optimizations** (bulk updates, query optimization)  
✅ **Docker improvements** (multi-stage build, non-root user, health checks)  
✅ **Configuration management** with Pydantic Settings  

📋 **See `IMPROVEMENTS_MADE.md` for detailed list of changes**  
📊 **See `PRODUCTION_READINESS.md` for full production assessment**

---

## 🔗 API Endpoints

### Authentication
- `POST /auth/req-login-otp` - Request login OTP
- `POST /auth/login` - Verify OTP and get JWT token
- `POST /auth/req-pass-reset-otp` - Request password reset OTP
- `POST /auth/verify-reset-otp` - Verify reset OTP
- `POST /auth/reset-password` - Reset password with token

### Users
- `POST /user/register` - Register new user
- `GET /user/get-users` - List all users (Admin only)
- `GET /user/get-user/{user_id}` - Get user by ID
- `PUT /user/update-user/{user_id}` - Update user
- `DELETE /user/delete-user/{user_id}` - Delete user (Admin only)

### Borrowers
- `POST /borrower/create-borrower` - Create new borrower
- `GET /borrower/get-borrowers?skip=0&limit=100` - List borrowers (paginated)
- `DELETE /borrower/delete-borrower/{borrower_id}` - Delete borrower

### Loans
- `POST /loan/create-loan` - Create new loan
- `GET /loan/get-my-loans?skip=0&limit=100` - List loans (paginated)

### System
- `GET /health` - Health check endpoint

---

## 🌐 CORS Configuration

CORS is pre-configured for common frontend development servers:
- `http://localhost:3000` (Create React App)
- `http://localhost:5173` (Vite)

**For production**: Update `app/main.py` CORS origins with your frontend URL.

---

## 🐳 Docker Quick Start

Start both PostgreSQL and the API:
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

Copy `.env.example` to `.env` and update with your values:
```bash
cp .env.example .env
```

**Important**: Change `SECRET_KEY` in production!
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

---

## 📚 Documentation

- **API Documentation**: http://localhost:8000/docs (Swagger UI)
- **Alternative Docs**: http://localhost:8000/redoc
- **Production Readiness**: See `PRODUCTION_READINESS.md`
- **Recent Changes**: See `IMPROVEMENTS_MADE.md`

---

## ⚠️ Production Deployment

**Before deploying to production:**

1. ✅ Review `PRODUCTION_READINESS.md`
2. ✅ Update all environment variables
3. ✅ Change `SECRET_KEY` to a secure random value
4. ✅ Set `DEBUG=False` and `ENVIRONMENT=production`
5. ✅ Configure production database (PostgreSQL)
6. ✅ Add production frontend URL to CORS origins
7. ✅ Setup HTTPS with valid SSL certificate
8. ✅ Configure monitoring and logging
9. ✅ Write and run tests
10. ✅ Setup backup and disaster recovery

**Current Production Readiness**: ~60% (See full report in `PRODUCTION_READINESS.md`)

---

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Write tests for new features
4. Submit a pull request

---

## 📄 License

[Add your license here]

---

## 👨‍💻 Author

Benjamin Cyubahiro - [GitHub](https://github.com/bencyubahiro77)



