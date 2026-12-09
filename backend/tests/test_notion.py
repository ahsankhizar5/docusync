import json

import httpx
import pytest

from app.services.notion import (
    NOTION_MAX_CHILDREN_PER_REQUEST,
    NOTION_MAX_RICH_TEXT_CHARS,
    NotionClient,
    blocks_to_markdown,
    markdown_to_notion_blocks,
    normalize_notion_id,
)
from app.settings import Settings


def test_blocks_to_markdown_converts_basic_blocks():
    blocks = [
        {"type": "heading_1", "heading_1": {"rich_text": [{"plain_text": "Auth"}]}},
        {"type": "paragraph", "paragraph": {"rich_text": [{"plain_text": "Reset tokens expire."}]}},
    ]

    assert blocks_to_markdown(blocks) == "# Auth\nReset tokens expire."


def test_blocks_to_markdown_returns_empty_for_empty_page():
    assert blocks_to_markdown([]) == ""


def test_markdown_to_notion_blocks_converts_headings_and_bullets():
    blocks = markdown_to_notion_blocks("# Auth\n- Reset tokens expire.")

    assert blocks[0]["type"] == "heading_1"
    assert blocks[1]["type"] == "bulleted_list_item"


def test_markdown_to_notion_blocks_supports_numbered_lists_and_chunks_long_text():
    long_paragraph = "a" * (NOTION_MAX_RICH_TEXT_CHARS + 350)
    blocks = markdown_to_notion_blocks(f"1. First step\n* Star bullet\n{long_paragraph}")

    assert blocks[0]["type"] == "numbered_list_item"
    assert blocks[0]["numbered_list_item"]["rich_text"][0]["text"]["content"] == "First step"
    assert blocks[1]["type"] == "bulleted_list_item"
    assert blocks[1]["bulleted_list_item"]["rich_text"][0]["text"]["content"] == "Star bullet"

    rich_text_parts = blocks[2]["paragraph"]["rich_text"]
    assert len(rich_text_parts) == 2
    assert len(rich_text_parts[0]["text"]["content"]) == NOTION_MAX_RICH_TEXT_CHARS
    assert len(rich_text_parts[1]["text"]["content"]) == 350
    assert "".join(part["text"]["content"] for part in rich_text_parts) == long_paragraph


def test_normalize_notion_id_extracts_page_id_from_url():
    url = "https://app.notion.com/p/Backend-API-Docs-378e7c1d9c0480f0b8fbc2560b6b0f96"

    assert normalize_notion_id(url) == "378e7c1d-9c04-80f0-b8fb-c2560b6b0f96"


def test_normalize_notion_id_keeps_demo_targets():
    assert normalize_notion_id("demo-auth-docs") == "demo-auth-docs"


@pytest.mark.anyio
async def test_notion_retrieve_markdown_paginates_and_retries(monkeypatch):
    requests_seen: list[dict[str, str]] = []
    attempts = {"count": 0}

    def handler(request: httpx.Request) -> httpx.Response:
        attempts["count"] += 1
        requests_seen.append(dict(request.url.params))
        if attempts["count"] == 1:
            return httpx.Response(429, headers={"Retry-After": "1"}, request=request)
        cursor = request.url.params.get("start_cursor")
        if cursor is None:
            return httpx.Response(
                200,
                json={
                    "results": [
                        {"type": "heading_1", "heading_1": {"rich_text": [{"plain_text": "Page 1"}]}}
                    ],
                    "has_more": True,
                    "next_cursor": "cursor-2",
                },
                request=request,
            )
        assert cursor == "cursor-2"
        return httpx.Response(
            200,
            json={
                "results": [
                    {"type": "paragraph", "paragraph": {"rich_text": [{"plain_text": "Page 2 content"}]}}
                ],
                "has_more": False,
                "next_cursor": None,
            },
            request=request,
        )

    async def fake_sleep(_seconds: float) -> None:
        return None

    monkeypatch.setattr("app.services.http_retry.asyncio.sleep", fake_sleep)

    settings = Settings(notion_api_key="secret_test_key")
    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as http_client:
        client = NotionClient(settings, http_client=http_client)
        markdown = await client.retrieve_markdown("378e7c1d9c0480f0b8fbc2560b6b0f96", "fallback")

    assert markdown == "# Page 1\nPage 2 content"
    assert attempts["count"] == 3
    assert requests_seen[-1]["start_cursor"] == "cursor-2"


@pytest.mark.anyio
async def test_notion_publish_markdown_chunks_batches_and_retries(monkeypatch):
    batch_sizes: list[int] = []
    calls = {"count": 0}

    def handler(request: httpx.Request) -> httpx.Response:
        calls["count"] += 1
        body = json.loads(request.content.decode("utf-8"))
        if calls["count"] == 2:
            return httpx.Response(503, request=request)
        batch_sizes.append(len(body["children"]))
        return httpx.Response(200, json={"results": []}, request=request)

    async def fake_sleep(_seconds: float) -> None:
        return None

    monkeypatch.setattr("app.services.http_retry.asyncio.sleep", fake_sleep)

    total_lines = NOTION_MAX_CHILDREN_PER_REQUEST * 2 + 25
    markdown = "\n".join(f"Line {idx}" for idx in range(total_lines))
    settings = Settings(notion_api_key="secret_test_key")

    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as http_client:
        client = NotionClient(settings, http_client=http_client)
        await client.publish_markdown("378e7c1d9c0480f0b8fbc2560b6b0f96", markdown)

    assert batch_sizes == [100, 100, 25]
    assert calls["count"] == 4


@pytest.mark.anyio
async def test_notion_publish_markdown_skips_empty_content():
    def handler(request: httpx.Request) -> httpx.Response:
        raise AssertionError("Should not call Notion API when markdown produces no blocks")

    settings = Settings(notion_api_key="secret_test_key")
    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as http_client:
        client = NotionClient(settings, http_client=http_client)
        await client.publish_markdown("378e7c1d9c0480f0b8fbc2560b6b0f96", "   \n\n  ")


@pytest.mark.anyio
async def test_notion_retrieve_markdown_guards_against_repeated_cursor():
    calls = {"count": 0}

    def handler(request: httpx.Request) -> httpx.Response:
        calls["count"] += 1
        return httpx.Response(
            200,
            json={
                "results": [
                    {"type": "paragraph", "paragraph": {"rich_text": [{"plain_text": f"Block {calls['count']}"}]}}
                ],
                "has_more": True,
                "next_cursor": "stuck-cursor",
            },
            request=request,
        )

    settings = Settings(notion_api_key="secret_test_key")
    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as http_client:
        client = NotionClient(settings, http_client=http_client)
        markdown = await client.retrieve_markdown("378e7c1d9c0480f0b8fbc2560b6b0f96", "fallback", max_pages=10)

    assert calls["count"] == 2
    assert markdown == "Block 1\nBlock 2"
