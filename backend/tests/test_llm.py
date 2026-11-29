import httpx
import pytest

from app.services.llm import (
    LLMClient,
    extract_gemini_text,
    parse_draft_json,
    post_with_retries,
    strip_json_fences,
)
from app.settings import Settings


def test_parse_draft_json_accepts_required_shape():
    draft = parse_draft_json('{"summary":"s","patch":"# Docs","confidence":0.8,"reviewer_notes":"check"}')

    assert draft.summary == "s"
    assert draft.confidence == 0.8


def test_parse_draft_json_rejects_missing_keys():
    with pytest.raises(ValueError):
        parse_draft_json('{"summary":"s"}')


def test_strip_json_fences_handles_markdown_response():
    assert strip_json_fences('```json\n{"ok": true}\n```') == '{"ok": true}'


def test_extract_gemini_text_reads_first_candidate_parts():
    payload = {"candidates": [{"content": {"parts": [{"text": '{"summary":'} , {"text": '"ok"}'}]}}]}

    assert extract_gemini_text(payload) == '{"summary":"ok"}'


@pytest.mark.anyio
async def test_post_with_retries_recovers_from_transient_error(monkeypatch):
    calls = {"count": 0}

    async def fake_post(*args, **kwargs):
        calls["count"] += 1
        status = 503 if calls["count"] == 1 else 200
        return httpx.Response(status, json={"ok": True}, request=httpx.Request("POST", "https://example.test"))

    async def fake_sleep(_seconds):
        return None

    client = httpx.AsyncClient()
    monkeypatch.setattr(client, "post", fake_post)
    monkeypatch.setattr("app.services.llm.asyncio.sleep", fake_sleep)

    response = await post_with_retries(client, "https://example.test", headers={}, payload={})

    assert response.status_code == 200
    assert calls["count"] == 2


def test_parse_draft_json_clamps_out_of_range_confidence():
    high = parse_draft_json('{"summary":"s","patch":"# Docs","confidence":1.4,"reviewer_notes":"ok"}')
    low = parse_draft_json('{"summary":"s","patch":"# Docs","confidence":-0.25,"reviewer_notes":"ok"}')

    assert high.confidence == 1.0
    assert low.confidence == 0.0


def test_parse_draft_json_rejects_non_finite_confidence():
    with pytest.raises(ValueError, match="finite"):
        parse_draft_json('{"summary":"s","patch":"# Docs","confidence":NaN,"reviewer_notes":"ok"}')


@pytest.mark.anyio
async def test_post_with_retries_respects_retry_after_header(monkeypatch):
    sleeps: list[float] = []
    calls = {"count": 0}

    async def fake_post(*args, **kwargs):
        calls["count"] += 1
        if calls["count"] == 1:
            return httpx.Response(
                429,
                headers={"Retry-After": "4"},
                json={"error": "rate_limited"},
                request=httpx.Request("POST", "https://example.test"),
            )
        return httpx.Response(200, json={"ok": True}, request=httpx.Request("POST", "https://example.test"))

    async def fake_sleep(seconds):
        sleeps.append(seconds)

    client = httpx.AsyncClient()
    monkeypatch.setattr(client, "post", fake_post)
    monkeypatch.setattr("app.services.llm.asyncio.sleep", fake_sleep)

    response = await post_with_retries(client, "https://example.test", headers={}, payload={})

    assert response.status_code == 200
    assert sleeps == [4.0]


@pytest.mark.anyio
async def test_post_with_retries_recovers_from_transport_error(monkeypatch):
    calls = {"count": 0}

    async def fake_post(*args, **kwargs):
        calls["count"] += 1
        if calls["count"] == 1:
            raise httpx.ConnectTimeout("timed out")
        return httpx.Response(200, json={"ok": True}, request=httpx.Request("POST", "https://example.test"))

    async def fake_sleep(_seconds):
        return None

    client = httpx.AsyncClient()
    monkeypatch.setattr(client, "post", fake_post)
    monkeypatch.setattr("app.services.llm.asyncio.sleep", fake_sleep)

    response = await post_with_retries(client, "https://example.test", headers={}, payload={})

    assert response.status_code == 200
    assert calls["count"] == 2


@pytest.mark.anyio
async def test_openai_provider_uses_retry_helper(monkeypatch):
    called = {"used_retry": False}

    async def fake_post_with_retries(client, url, headers, payload, attempts=3):
        called["used_retry"] = True
        assert url == "https://api.openai.com/v1/chat/completions"
        return httpx.Response(
            200,
            json={
                "choices": [
                    {
                        "message": {
                            "content": '{"summary":"Updated auth","patch":"# Auth","confidence":0.9,"reviewer_notes":"none"}'
                        }
                    }
                ]
            },
            request=httpx.Request("POST", url),
        )

    monkeypatch.setattr("app.services.llm.post_with_retries", fake_post_with_retries)
    settings = Settings(llm_provider="openai", openai_api_key="test-key")
    draft = await LLMClient(settings).generate("# Old", "Update auth", "Details", "+auth")

    assert called["used_retry"] is True
    assert draft.summary == "Updated auth"
    assert draft.confidence == 0.9
