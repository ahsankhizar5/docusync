from datetime import datetime, timedelta, timezone
from email.utils import format_datetime

import httpx
import pytest

from app.services.http_retry import request_with_retries, retry_delay_seconds


@pytest.mark.anyio
async def test_request_with_retries_respects_numeric_retry_after(monkeypatch):
    calls = {"count": 0}
    sleeps: list[float] = []

    def handler(request: httpx.Request) -> httpx.Response:
        calls["count"] += 1
        if calls["count"] == 1:
            return httpx.Response(429, headers={"Retry-After": "2.5"}, request=request)
        return httpx.Response(200, json={"ok": True}, request=request)

    async def fake_sleep(seconds: float) -> None:
        sleeps.append(seconds)

    monkeypatch.setattr("app.services.http_retry.asyncio.sleep", fake_sleep)

    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
        response = await request_with_retries(client, "GET", "https://api.example.test/items")

    assert response.status_code == 200
    assert calls["count"] == 2
    assert sleeps == [2.5]


def test_retry_delay_seconds_parses_http_date_and_clamps():
    future = datetime.now(timezone.utc) + timedelta(seconds=120)
    response = httpx.Response(429, headers={"Retry-After": format_datetime(future, usegmt=True)})

    assert retry_delay_seconds(response, attempt=0, max_delay=15.0) == 15.0


@pytest.mark.anyio
async def test_request_with_retries_recovers_from_transport_error(monkeypatch):
    calls = {"count": 0}

    def handler(request: httpx.Request) -> httpx.Response:
        calls["count"] += 1
        if calls["count"] == 1:
            raise httpx.ConnectTimeout("timed out", request=request)
        return httpx.Response(200, text="recovered", request=request)

    async def fake_sleep(_seconds: float) -> None:
        return None

    monkeypatch.setattr("app.services.http_retry.asyncio.sleep", fake_sleep)

    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
        response = await request_with_retries(client, "GET", "https://api.example.test/items")

    assert response.text == "recovered"
    assert calls["count"] == 2


@pytest.mark.anyio
async def test_request_with_retries_does_not_retry_400_client_errors(monkeypatch):
    calls = {"count": 0}

    def handler(request: httpx.Request) -> httpx.Response:
        calls["count"] += 1
        return httpx.Response(400, json={"error": "bad request"}, request=request)

    async def fake_sleep(_seconds: float) -> None:
        raise AssertionError("Should not sleep on non-retryable 400 error")

    monkeypatch.setattr("app.services.http_retry.asyncio.sleep", fake_sleep)

    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
        with pytest.raises(httpx.HTTPStatusError):
            await request_with_retries(client, "POST", "https://api.example.test/items", json={})

    assert calls["count"] == 1


@pytest.mark.anyio
async def test_request_with_retries_raises_after_exhausting_attempts(monkeypatch):
    calls = {"count": 0}

    def handler(request: httpx.Request) -> httpx.Response:
        calls["count"] += 1
        return httpx.Response(503, request=request)

    async def fake_sleep(_seconds: float) -> None:
        return None

    monkeypatch.setattr("app.services.http_retry.asyncio.sleep", fake_sleep)

    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
        with pytest.raises(httpx.HTTPStatusError):
            await request_with_retries(client, "GET", "https://api.example.test/items", attempts=3)

    assert calls["count"] == 3
