from fastapi import Request, HTTPException, status
from datetime import datetime, timedelta
from collections import defaultdict
from typing import Dict, Tuple
import asyncio

rate_limit_store: Dict[str, Dict[str, Tuple[int, datetime]]] = defaultdict(dict)

# Lock for thread-safe operations
_lock = asyncio.Lock()

def get_client_ip(request: Request):
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"

async def rate_limiter(
    request: Request,
    max_requests: int = 5,
    window_seconds: int = 60
):
    client_ip = get_client_ip(request)
    endpoint = request.url.path
    now = datetime.now()

    async with _lock:
        if endpoint in rate_limit_store[client_ip]:
            request_count, window_start = rate_limit_store[client_ip][endpoint]

            # Still within the window?
            if now - window_start < timedelta(seconds=window_seconds):
                if request_count >= max_requests:
                    retry_after = int((window_start + timedelta(seconds=window_seconds) - now).total_seconds())
                    raise HTTPException(
                        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                        detail=f"Rate limit exceeded. Try again in {retry_after} seconds.",
                        headers={"Retry-After": str(retry_after)},
                    )
                # Increment counter
                rate_limit_store[client_ip][endpoint] = (request_count + 1, window_start)
            else:
                # Reset window
                rate_limit_store[client_ip][endpoint] = (1, now)
        else:
            # First request for this IP + endpoint
            rate_limit_store[client_ip][endpoint] = (1, now)

async def cleanup_rate_limit_store(expired_hours: int = 1):
    async with _lock:
        now = datetime.now()
        expired_threshold = timedelta(hours=expired_hours)

        ips_to_remove = []
        for ip, endpoints in rate_limit_store.items():
            endpoints_to_remove = []
            for endpoint, (count, window_start) in endpoints.items():
                if now - window_start > expired_threshold:
                    endpoints_to_remove.append(endpoint)

            for endpoint in endpoints_to_remove:
                del endpoints[endpoint]

            if not endpoints:
                ips_to_remove.append(ip)

        for ip in ips_to_remove:
            del rate_limit_store[ip]
