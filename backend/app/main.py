from fastapi import FastAPI
from contextlib import asynccontextmanager
from app.db.init_db import init_db, close_db
from app.core.cors import setup_cors
from app.core.middleware import setup_middlewares
from app.core.exceptions import setup_exception_handlers
from app.core.openapi import setup_openapi
from app.routers.auth import router as auth_router
from app.routers.user import router as user_router
from app.routers.borrower import router as borrower_router
from app.routers.loan import router as loan_router
from app.routers.dashboard import router as dashboard_router
from app.routers.ai import router as ai_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield
    await close_db()


app = FastAPI(
    title="Lend Watch APIs",
    lifespan=lifespan,
    swagger_ui_parameters={"persistAuthorization": True},
)

# Apply configurations
setup_cors(app)
setup_middlewares(app)
setup_exception_handlers(app)
setup_openapi(app)

# Routers
app.include_router(auth_router, prefix="/auth", tags=["auth"])
app.include_router(dashboard_router, prefix="/dashboard", tags=["dashboard"])
app.include_router(user_router, prefix="/user", tags=["user"])
app.include_router(borrower_router, prefix="/borrower", tags=["borrower"])
app.include_router(loan_router, prefix="/loan", tags=["loan"])
app.include_router(ai_router, prefix="/ai", tags=["ai"])

@app.get("/")
async def root():
    return {"message": "Welcome to Credora APIs", "version": "1.0.0", "status": "running"}

@app.get("/health")
async def health():
    return {"status": "healthy", "service": "Credora API", "version": "1.0.0"}
