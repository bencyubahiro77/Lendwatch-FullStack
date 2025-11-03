from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.db.init_db import init_db
from contextlib import asynccontextmanager
from app.routers.auth import router as auth_router
from app.routers.borrower import router as borrower_router
from app.routers.user import router as user_router
from app.routers.loan import router as loan_router
from fastapi.openapi.utils import get_openapi
from tortoise.exceptions import DoesNotExist, IntegrityError
import logging
import time


# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting LendWatch application...")
    await init_db()
    logger.info("Database initialized successfully")
    yield
    logger.info("Shutting down LendWatch application...")


app = FastAPI(
    title="Lend Watch APIs",
    lifespan=lifespan,
    swagger_ui_parameters={
        "persistAuthorization": True
    }
)

# CORS Configuration for React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",  
        "http://localhost:5173",  
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],  
    allow_headers=["*"], 
    expose_headers=["*"],
)

# Global Exception Handler
@app.exception_handler(DoesNotExist)
async def doesnotexist_exception_handler(request: Request, exc: DoesNotExist):
    logger.error(f"Resource not found: {exc}")
    return JSONResponse(
        status_code=status.HTTP_404_NOT_FOUND,
        content={"detail": "Resource not found"}
    )

@app.exception_handler(IntegrityError)
async def integrity_exception_handler(request: Request, exc: IntegrityError):
    logger.error(f"Database integrity error: {exc}")
    return JSONResponse(
        status_code=status.HTTP_409_CONFLICT,
        content={"detail": "A record with this information already exists"}
    )

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Internal server error. Please try again later."}
    )

# Request logging middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    logger.info(f"Request: {request.method} {request.url.path}")
    
    response = await call_next(request)
    
    process_time = time.time() - start_time
    logger.info(
        f"Response: {request.method} {request.url.path} "
        f"Status: {response.status_code} Duration: {process_time:.2f}s"
    )
    response.headers["X-Process-Time"] = str(process_time)
    return response


def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema
    
    openapi_schema = get_openapi(
        title="Lend Watch APIs",
        version="1.0.0",
        description="API documentation for Lend Watch",
        routes=app.routes,
    )

    public_routes = [
        "/user/register", 
        "/auth/req-login-otp",
        "/auth/login",
        "/auth/req-pass-reset-otp",
        "/auth/verify-reset-otp",
        "/auth/reset-password",
        "/",
        "/health",  
    ]
    
    openapi_schema["components"]["securitySchemes"] = {
        "BearerAuth": {
            "type": "http",
            "scheme": "bearer",
            "bearerFormat": "JWT",
        }
    }
    
    # Apply BearerAuth to routes with dependencies
    for path, path_item in openapi_schema["paths"].items():
        for method, operation in path_item.items():
            if method not in ["get", "post", "put", "delete", "patch", "options", "head"]:
                continue
            
            # Skip auth routes (they don't need authentication)
            if path in public_routes:
                continue

            operation["security"] = [{"BearerAuth": []}]
    
    app.openapi_schema = openapi_schema
    return app.openapi_schema

app.openapi = custom_openapi

app.include_router(auth_router, prefix="/auth", tags=["auth"])
app.include_router(user_router, prefix="/user", tags=["user"])
app.include_router(borrower_router, prefix="/borrower", tags=["borrower"])
app.include_router(loan_router, prefix="/loan", tags=["loan"])


@app.get("/")
async def root():
    return {
        "message": "Welcome to LendWatch APIs",
        "version": "1.0.0",
        "status": "running"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint for load balancers and monitoring"""
    return {
        "status": "healthy",
        "service": "LendWatch API",
        "version": "1.0.0"
    }
