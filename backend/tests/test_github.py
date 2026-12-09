import hashlib
import hmac

import httpx
import pytest

from app.services.github import (
    extract_changed_files_from_diff,
    fetch_pr_diff,
    is_merged_pull_request,
    parse_pull_request_event,
    verify_signature,
)


def test_verify_signature_accepts_valid_sha256_signature():
    body = b'{"ok": true}'
    secret = "dev-secret"
    signature = "sha256=" + hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()

    assert verify_signature(body, signature, secret) is True


def test_verify_signature_rejects_invalid_signature():
    assert verify_signature(b"{}", "sha256=bad", "dev-secret") is False


def test_verify_signature_rejects_empty_secret():
    body = b'{"ok": true}'
    signature = "sha256=" + hmac.new(b"", body, hashlib.sha256).hexdigest()

    assert verify_signature(body, signature, "") is False


def test_is_merged_pull_request_only_accepts_closed_and_merged():
    assert is_merged_pull_request({"action": "closed", "pull_request": {"merged": True}}) is True
    assert is_merged_pull_request({"action": "opened", "pull_request": {"merged": False}}) is False


def test_extract_changed_files_from_diff():
    diff = "diff --git a/src/auth/reset.py b/src/auth/reset.py\n@@\n+new line"

    assert extract_changed_files_from_diff(diff) == ["src/auth/reset.py"]


def test_extract_changed_files_handles_spaces_renames_deletions_and_dedup():
    diff = "\n".join([
        "diff --git a/docs/API Guide.md b/docs/API Guide.md",
        "--- a/docs/API Guide.md",
        "+++ b/docs/API Guide.md",
        "@@ -1 +1 @@",
        "+rename to ignored/in/hunk.py",
        'diff --git "a/docs/Release Notes.md" "b/docs/Release Notes.md"',
        "@@ -1 +1 @@",
        "+updated",
        "diff --git a/legacy/old_api.py b/backend/app/new_api.py",
        "similarity index 100%",
        "rename from legacy/old_api.py",
        "rename to backend/app/new_api.py",
        "diff --git a/backend/app/removed.py b/backend/app/removed.py",
        "deleted file mode 100644",
        "--- a/backend/app/removed.py",
        "+++ /dev/null",
        "@@ -1 +0,0 @@",
        "-old line",
        "diff --git a/docs/API Guide.md b/docs/API Guide.md",
        "@@ -2 +2 @@",
        "+duplicate section",
    ])

    assert extract_changed_files_from_diff(diff) == [
        "docs/API Guide.md",
        "docs/Release Notes.md",
        "backend/app/new_api.py",
        "backend/app/removed.py",
    ]


@pytest.mark.anyio
async def test_fetch_pr_diff_follows_redirect_and_retries(monkeypatch):
    calls = {"count": 0}
    seen_auth_headers: list[tuple[str, str | None]] = []

    def handler(request: httpx.Request) -> httpx.Response:
        calls["count"] += 1
        seen_auth_headers.append((request.url.host, request.headers.get("authorization")))
        if str(request.url) == "https://github.com/org/repo/pull/7.diff":
            return httpx.Response(
                302,
                headers={"Location": "https://patch-diff.githubusercontent.com/raw/org/repo/pull/7.diff"},
                request=request,
            )
        if calls["count"] == 2:
            return httpx.Response(502, request=request)
        return httpx.Response(
            200,
            text="diff --git a/backend/app/main.py b/backend/app/main.py\n@@\n+ok",
            request=request,
        )

    async def fake_sleep(_seconds: float) -> None:
        return None

    monkeypatch.setattr("app.services.http_retry.asyncio.sleep", fake_sleep)

    async with httpx.AsyncClient(
        transport=httpx.MockTransport(handler),
        follow_redirects=True,
    ) as client:
        diff = await fetch_pr_diff("https://github.com/org/repo/pull/7.diff", "ghp_test", client=client)

    assert "backend/app/main.py" in diff
    assert calls["count"] == 4
    assert seen_auth_headers[0] == ("github.com", "Bearer ghp_test")
    assert seen_auth_headers[1] == ("patch-diff.githubusercontent.com", None)


@pytest.mark.anyio
async def test_fetch_pr_diff_enables_follow_redirects_on_default_client(monkeypatch):
    captured_kwargs: dict[str, object] = {}

    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, text="diff --git a/a.py b/a.py\n@@\n+1", request=request)

    real_async_client = httpx.AsyncClient

    def fake_async_client(*args, **kwargs):
        captured_kwargs.update(kwargs)
        kwargs["transport"] = httpx.MockTransport(handler)
        return real_async_client(*args, **kwargs)

    monkeypatch.setattr("app.services.github.httpx.AsyncClient", fake_async_client)

    diff = await fetch_pr_diff("https://github.com/org/repo/pull/9.diff", None)

    assert "a.py" in diff
    assert captured_kwargs.get("follow_redirects") is True


@pytest.mark.anyio
async def test_parse_pull_request_event_extracts_files_from_payload_or_diff():
    payload = {
        "repository": {"full_name": "ahsankhizar5/docusync"},
        "pull_request": {
            "number": 12,
            "title": "Harden Notion sync",
            "body": "Adds retries",
            "html_url": "https://github.com/ahsankhizar5/docusync/pull/12",
            "merged_by": {"login": "ahsankhizar5"},
        },
        "diff": "diff --git a/backend/app/services/notion.py b/backend/app/services/notion.py\n@@\n+retry",
    }

    event = await parse_pull_request_event(payload, github_token=None)

    assert event.changed_files == ["backend/app/services/notion.py"]
    assert event.merged_by == "ahsankhizar5"
