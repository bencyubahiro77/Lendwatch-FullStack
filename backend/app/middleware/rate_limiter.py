from fastapi import Request, HTTPException, status
from datetime import datetime, timedelta
from collections import defaultdict
from typing import Dict, Tuple
import asyncio

# In-memory rate limiting store
# Format: {ip_address: {endpoint: (request_count, window_start_time)}}
rate_limit_store: Dict[str, Dict[str, Tuple[int, datetime]]] = defaultdict(dict)

# Lock for thread-safe operations
_lock = asyncio.Lock()


async def rate_limiter(
    request: Request,
    max_requests: int = 5,
    window_seconds: int = 60
):
    client_ip = request.client.host if request.client else "unknown"
    endpoint = request.url.path
    
    async with _lock:
        now = datetime.now()
        
        # Get or initialize rate limit data for this IP and endpoint
        if endpoint in rate_limit_store[client_ip]:
            request_count, window_start = rate_limit_store[client_ip][endpoint]
            
            # Check if we're still within the time window
            if now - window_start < timedelta(seconds=window_seconds):
                if request_count >= max_requests:
                    # Rate limit exceeded
                    retry_after = int((window_start + timedelta(seconds=window_seconds) - now).total_seconds())
                    raise HTTPException(
                        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                        detail=f"Rate limit exceeded. Try again in {retry_after} seconds.",
                        headers={"Retry-After": str(retry_after)}
                    )
                else:
                    # Increment request count
                    rate_limit_store[client_ip][endpoint] = (request_count + 1, window_start)
            else:
                # Time window expired, reset counter
                rate_limit_store[client_ip][endpoint] = (1, now)
        else:
            # First request from this IP to this endpoint
            rate_limit_store[client_ip][endpoint] = (1, now)


async def cleanup_rate_limit_store():
    async with _lock:
        now = datetime.now()
        expired_threshold = timedelta(hours=1)
        
        # Clean up old entries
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
