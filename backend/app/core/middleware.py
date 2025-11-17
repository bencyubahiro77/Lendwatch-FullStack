import time
from fastapi import Request

def setup_middlewares(app):

    @app.middleware("http")
    async def request_logger(request: Request, call_next):
        start = time.time()
        response = await call_next(request)
        duration = time.time() - start

        response.headers["X-Process-Time"] = str(duration)
        return response
