import re
from typing import Any

import httpx

from ..settings import Settings
from .http_retry import request_with_retries

NOTION_MAX_CHILDREN_PER_REQUEST = 100
NOTION_MAX_RICH_TEXT_CHARS = 2000
NOTION_MAX_PAGES = 20
_NUMBERED_LIST_RE = re.compile(r"^\d+\.\s+(.+)$")


class NotionClient:
    def __init__(self, settings: Settings, http_client: httpx.AsyncClient | None = None):
        self.settings = settings
        self.enabled = bool(settings.notion_api_key)
        self._http_client = http_client

    @property
    def headers(self) -> dict[str, str]:
        return {
            "Authorization": f"Bearer {self.settings.notion_api_key}",
            "Notion-Version": self.settings.notion_version,
            "Content-Type": "application/json",
        }

    async def retrieve_markdown(
        self,
        target_id: str,
        fallback_docs: str,
        *,
        max_pages: int = NOTION_MAX_PAGES,
    ) -> str:
        normalized_target_id = normalize_notion_id(target_id)
        if not self.enabled or normalized_target_id.startswith("demo-"):
            return fallback_docs

        url = f"https://api.notion.com/v1/blocks/{normalized_target_id}/children"
        all_blocks: list[dict[str, Any]] = []

        if self._http_client is not None:
            all_blocks = await self._fetch_all_children(self._http_client, url, max_pages=max_pages)
        else:
            async with httpx.AsyncClient(timeout=20) as client:
                all_blocks = await self._fetch_all_children(client, url, max_pages=max_pages)

        markdown = blocks_to_markdown(all_blocks)
        return markdown or fallback_docs

    async def _fetch_all_children(
        self,
        client: httpx.AsyncClient,
        url: str,
        *,
        max_pages: int,
    ) -> list[dict[str, Any]]:
        blocks: list[dict[str, Any]] = []
        cursor: str | None = None
        seen_cursors: set[str] = set()

        for _ in range(max(1, max_pages)):
            params: dict[str, Any] = {"page_size": NOTION_MAX_CHILDREN_PER_REQUEST}
            if cursor:
                params["start_cursor"] = cursor
            response = await request_with_retries(
                client,
                "GET",
                url,
                headers=self.headers,
                params=params,
            )
            payload = response.json()
            blocks.extend(payload.get("results", []))

            if not payload.get("has_more"):
                break
            next_cursor = payload.get("next_cursor")
            if not next_cursor or next_cursor in seen_cursors:
                break
            seen_cursors.add(next_cursor)
            cursor = next_cursor

        return blocks

    async def publish_markdown(self, target_id: str, markdown: str) -> None:
        normalized_target_id = normalize_notion_id(target_id)
        if not self.enabled or normalized_target_id.startswith("demo-"):
            return

        children = markdown_to_notion_blocks(markdown)
        if not children:
            return

        url = f"https://api.notion.com/v1/blocks/{normalized_target_id}/children"
        batches = [
            children[i : i + NOTION_MAX_CHILDREN_PER_REQUEST]
            for i in range(0, len(children), NOTION_MAX_CHILDREN_PER_REQUEST)
        ]

        if self._http_client is not None:
            for batch in batches:
                await request_with_retries(
                    self._http_client,
                    "PATCH",
                    url,
                    headers=self.headers,
                    json={"children": batch},
                )
        else:
            async with httpx.AsyncClient(timeout=20) as client:
                for batch in batches:
                    await request_with_retries(
                        client,
                        "PATCH",
                        url,
                        headers=self.headers,
                        json={"children": batch},
                    )


def normalize_notion_id(value: str) -> str:
    cleaned = value.strip()
    match = re.search(r"([0-9a-fA-F]{32})", cleaned.replace("-", ""))
    if not match:
        return cleaned
    raw = match.group(1).lower()
    return f"{raw[0:8]}-{raw[8:12]}-{raw[12:16]}-{raw[16:20]}-{raw[20:32]}"


def blocks_to_markdown(blocks: list[dict[str, Any]]) -> str:
    lines: list[str] = []
    for block in blocks:
        block_type = block.get("type")
        content = block.get(block_type, {}) if block_type else {}
        text = rich_text_to_plain(content.get("rich_text", []))
        if not text:
            continue
        if block_type == "heading_1":
            lines.append(f"# {text}")
        elif block_type == "heading_2":
            lines.append(f"## {text}")
        elif block_type == "heading_3":
            lines.append(f"### {text}")
        elif block_type == "bulleted_list_item":
            lines.append(f"- {text}")
        elif block_type == "numbered_list_item":
            lines.append(f"1. {text}")
        else:
            lines.append(text)
    return "\n".join(lines).strip()


def rich_text_to_plain(items: list[dict[str, Any]]) -> str:
    return "".join((item.get("plain_text") or "") for item in items)


def _chunk_rich_text(text: str, max_chars: int = NOTION_MAX_RICH_TEXT_CHARS) -> list[dict[str, Any]]:
    return [
        {"type": "text", "text": {"content": text[i : i + max_chars]}}
        for i in range(0, len(text), max_chars)
    ]


def markdown_to_notion_blocks(markdown: str) -> list[dict[str, Any]]:
    blocks: list[dict[str, Any]] = []
    for raw_line in markdown.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        block_type = "paragraph"
        text = line
        if line.startswith("### "):
            block_type, text = "heading_3", line[4:]
        elif line.startswith("## "):
            block_type, text = "heading_2", line[3:]
        elif line.startswith("# "):
            block_type, text = "heading_1", line[2:]
        elif line.startswith("- ") or line.startswith("* "):
            block_type, text = "bulleted_list_item", line[2:]
        else:
            numbered_match = _NUMBERED_LIST_RE.match(line)
            if numbered_match:
                block_type, text = "numbered_list_item", numbered_match.group(1)

        if not text:
            continue

        blocks.append({
            "object": "block",
            "type": block_type,
            block_type: {"rich_text": _chunk_rich_text(text)},
        })
    return blocks
