import hashlib
import hmac
import re
from dataclasses import dataclass
from typing import Any

import httpx

from .http_retry import request_with_retries

_QUOTED_DIFF_HEADER_RE = re.compile(r'^diff --git "((?:\\.|[^"\\])+)" "((?:\\.|[^"\\])+)"$')


@dataclass
class PullRequestEvent:
    repo_full_name: str
    pr_number: int
    pr_title: str
    pr_body: str
    pr_url: str | None
    merged_by: str | None
    changed_files: list[str]
    diff: str


def verify_signature(raw_body: bytes, signature_header: str | None, secret: str) -> bool:
    if not secret or not signature_header or not signature_header.startswith("sha256="):
        return False
    expected = "sha256=" + hmac.new(secret.encode("utf-8"), raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature_header)


def is_merged_pull_request(payload: dict[str, Any]) -> bool:
    return (
        payload.get("action") == "closed"
        and payload.get("pull_request", {}).get("merged") is True
    )


async def fetch_pr_diff(
    diff_url: str | None,
    github_token: str | None,
    *,
    client: httpx.AsyncClient | None = None,
) -> str:
    if not diff_url:
        return ""
    headers = {"Accept": "application/vnd.github.v3.diff"}
    if github_token:
        headers["Authorization"] = f"Bearer {github_token}"

    if client is not None:
        response = await request_with_retries(client, "GET", diff_url, headers=headers)
        return response.text

    async with httpx.AsyncClient(timeout=20, follow_redirects=True) as owned_client:
        response = await request_with_retries(owned_client, "GET", diff_url, headers=headers)
        return response.text


async def parse_pull_request_event(payload: dict[str, Any], github_token: str | None) -> PullRequestEvent:
    pr = payload["pull_request"]
    repo = payload["repository"]
    files = [
        item["filename"]
        for item in payload.get("files", [])
        if isinstance(item, dict) and item.get("filename")
    ]
    diff = payload.get("diff") or await fetch_pr_diff(pr.get("diff_url"), github_token)
    if not files:
        files = extract_changed_files_from_diff(diff)
    return PullRequestEvent(
        repo_full_name=repo["full_name"],
        pr_number=pr["number"],
        pr_title=pr.get("title") or "",
        pr_body=pr.get("body") or "",
        pr_url=pr.get("html_url"),
        merged_by=(pr.get("merged_by") or {}).get("login"),
        changed_files=files,
        diff=diff,
    )


def _unquote_git_path(raw: str) -> str:
    cleaned = raw.split("\t", 1)[0].strip()
    if len(cleaned) >= 2 and cleaned[0] == '"' and cleaned[-1] == '"':
        cleaned = cleaned[1:-1].replace('\\"', '"').replace("\\\\", "\\")
    return cleaned


def _strip_diff_prefix(path: str, prefix: str) -> str:
    return path[len(prefix) :] if path.startswith(prefix) else path


def _parse_diff_git_header(line: str) -> tuple[str | None, str | None]:
    quoted_match = _QUOTED_DIFF_HEADER_RE.match(line)
    if quoted_match:
        a_path = _strip_diff_prefix(_unquote_git_path(f'"{quoted_match.group(1)}"'), "a/")
        b_path = _strip_diff_prefix(_unquote_git_path(f'"{quoted_match.group(2)}"'), "b/")
        return a_path, b_path

    rest = line[len("diff --git ") :].strip()
    if not rest:
        return None, None

    if rest.startswith("a/") and " b/" in rest:
        # Handle unquoted paths that may contain spaces.
        split_idx = rest.rfind(" b/")
        # Prefer an exact half split when old and new paths are identical (common for spaces).
        if (len(rest) - 1) % 2 == 0:
            mid = (len(rest) - 1) // 2
            if rest[mid : mid + 3] == " b/" and rest[2:mid] == rest[mid + 3 :]:
                split_idx = mid
        a_path = _strip_diff_prefix(_unquote_git_path(rest[:split_idx]), "a/")
        b_path = _strip_diff_prefix(_unquote_git_path(rest[split_idx + 1 :]), "b/")
        return a_path, b_path

    parts = rest.split(" ")
    if len(parts) >= 2:
        a_path = _strip_diff_prefix(_unquote_git_path(parts[0]), "a/")
        b_path = _strip_diff_prefix(_unquote_git_path(parts[1]), "b/")
        return a_path, b_path
    return None, None


def extract_changed_files_from_diff(diff: str) -> list[str]:
    files: list[str] = []
    seen: set[str] = set()

    current_header_a: str | None = None
    current_header_b: str | None = None
    current_minus: str | None = None
    current_plus: str | None = None
    current_rename_to: str | None = None
    in_section = False
    in_header = False

    def flush_section() -> None:
        if not in_section:
            return
        candidate: str | None = None
        if current_rename_to:
            candidate = current_rename_to
        elif current_plus and current_plus != "/dev/null":
            candidate = _strip_diff_prefix(current_plus, "b/")
        elif current_plus == "/dev/null" and current_minus and current_minus != "/dev/null":
            candidate = _strip_diff_prefix(current_minus, "a/")
        elif current_header_b:
            candidate = current_header_b
        elif current_header_a:
            candidate = current_header_a

        if candidate and candidate not in seen:
            seen.add(candidate)
            files.append(candidate)

    for line in diff.splitlines():
        if line.startswith("diff --git "):
            flush_section()
            in_section = True
            in_header = True
            current_header_a, current_header_b = _parse_diff_git_header(line)
            current_minus = None
            current_plus = None
            current_rename_to = None
        elif in_header:
            if line.startswith("@@"):
                in_header = False
            elif line.startswith("rename to "):
                current_rename_to = _unquote_git_path(line[len("rename to ") :])
            elif line.startswith("--- ") and current_minus is None:
                current_minus = _unquote_git_path(line[4:])
            elif line.startswith("+++ ") and current_plus is None:
                current_plus = _unquote_git_path(line[4:])

    flush_section()
    return files
