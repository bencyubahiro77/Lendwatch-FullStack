from tortoise import Tortoise
import os
from dotenv import load_dotenv

load_dotenv()

DB_URL = os.getenv("DATABASE_URL")
# Tortoise ORM requires 'postgres://' not 'postgresql://'
if DB_URL and DB_URL.startswith("postgresql://"):
    DB_URL = DB_URL.replace("postgresql://", "postgres://", 1)

# Aerich config - required for migrations
TORTOISE_ORM = {
    "connections": {
        "default": f"{DB_URL}?statement_cache_size=0"
    },
    "apps": {
        "models": {
            "models": [
                "app.db.models.user",
                "app.db.models.otp",
                "app.db.models.borrower",
                "app.db.models.loan",
                # Required for Aerich to track migrations
                "aerich.models",  
            ],
            "default_connection": "default",
        }
    },
}


async def init_db():
    """Initialize database for FastAPI app"""
    await Tortoise.init(
        db_url=f"{DB_URL}?statement_cache_size=0",
        modules={
            "models": [
                "app.db.models.user",
                "app.db.models.otp",
                "app.db.models.borrower",
                "app.db.models.loan"
            ]
        },
    )
    # generate_schemas() is intentionally omitted here — run migrations via Aerich instead.
    # Calling it on every cold start adds latency and risks race conditions in serverless.


async def close_db():
    """Close all database connections — must be called on shutdown in serverless environments."""
    await Tortoise.close_connections()
