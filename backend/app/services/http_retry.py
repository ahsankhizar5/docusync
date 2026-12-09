import asyncio
import math
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from typing import Any

import httpx

RETRYABLE_STATUS_CODES = frozenset({429, 500, 502, 503, 504})


def retry_delay_seconds(
    response: httpx.Response | None,
    attempt: int,
    max_delay: float = 30.0,
) -> float:
    """Compute retry backoff, honoring numeric or HTTP-date Retry-After headers."""
    if response is not None:
        retry_after = response.headers.get("Retry-After")
        if retry_after is not None:
            raw = retry_after.strip()
            try:
                parsed = float(raw)
                if math.isfinite(parsed) and parsed >= 0:
                    return min(parsed, max_delay)
            except ValueError:
                try:
                    retry_dt = parsedate_to_datetime(raw)
                    if retry_dt.tzinfo is None:
                        retry_dt = retry_dt.replace(tzinfo=timezone.utc)
                    delta = (retry_dt - datetime.now(timezone.utc)).total_seconds()
                    return min(max(0.0, delta), max_delay)
                except (TypeError, ValueError, OverflowError):
                    pass
    return min(1.5 * (attempt + 1), max_delay)


async def request_with_retries(
    client: httpx.AsyncClient,
    method: str,
    url: str,
    *,
    headers: dict[str, str] | None = None,
    params: dict[str, Any] | None = None,
    json: Any = None,
    attempts: int = 3,
    max_delay: float = 30.0,
) -> httpx.Response:
    """Send an HTTP request with retry/backoff on 429, 5xx, and transport errors."""
    if attempts < 1:
        raise ValueError("attempts must be at least 1")

    method_upper = method.upper()
    last_response: httpx.Response | None = None
    last_error: httpx.TransportError | None = None

    for attempt in range(attempts):
        try:
            response = await client.request(
                method_upper,
                url,
                headers=headers,
                params=params,
                json=json,
            )
        except httpx.TransportError as exc:
            last_error = exc
            if attempt < attempts - 1:
                await asyncio.sleep(retry_delay_seconds(None, attempt, max_delay=max_delay))
                continue
            raise

        if response.status_code not in RETRYABLE_STATUS_CODES:
            response.raise_for_status()
            return response

        last_response = response
        if attempt < attempts - 1:
            await asyncio.sleep(retry_delay_seconds(response, attempt, max_delay=max_delay))

    if last_response is not None:
        last_response.raise_for_status()
        return last_response
    assert last_error is not None
    raise last_error
