# DocuSync

**Live App:** [docusynctech.vercel.app](https://docusynctech.vercel.app)  
**Review Console:** [docusynctech.vercel.app/console](https://docusynctech.vercel.app/console)

DocuSync keeps Notion documentation aligned with merged GitHub pull requests so an AI won't silently overwrite your team wiki. When you merge a pull request, FastAPI verifies the GitHub HMAC-SHA256 webhook signature, maps the changed file paths to the right Notion page, reads the live page content, and asks Gemini to draft a scoped Markdown patch. You'll inspect the git diff side by side with the proposed edit, tweak anything you'd like, and approve in one click to publish straight to Notion.

![DocuSync Warm Archival Paper Landing Page](docs/assets/dashboard.png)

## Why I Built This

Teams merge pull requests all day, and nobody wants to open Notion afterward to rewrite API notes by hand. After a few weeks of skipped updates, engineers don't trust the wiki anymore.

I built DocuSync to close that gap without removing human judgment. Every merged PR creates an editable draft in PostgreSQL with a full audit log. If a change doesn't need a doc update, you'll just reject the draft with a one-line note and your Notion page stays untouched.

## Core Workflow

```mermaid
flowchart LR
  A["GitHub Merged PR"] --> B["FastAPI HMAC Webhook"]
  B --> C["Supabase PostgreSQL Job"]
  C --> D["module_mapping.json"]
  D --> E["Fetch Live Notion Page"]
  E --> F["Gemini Markdown Patch"]
  F --> G["/console Review Queue"]
  G --> H{"Human Decision"}
  H -->|Approve| I["Publish Blocks to Notion"]
  H -->|Reject| J["Record Audit Note"]
```

## Key Features

- **Signed GitHub Webhooks:** Validates `X-Hub-Signature-256` on every incoming payload and won't trigger on unmerged pull requests.
- **Deterministic Path Routing:** Uses `config/module_mapping.json` so you don't have to guess where docs live. Folder prefixes (`backend/`, `frontend/`, `docs/`) map straight to exact Notion page targets.
- **Resilient Gemini Patching:** Compares live Notion Markdown against the unified git diff, honors `Retry-After` headers when APIs throttle, and clamps confidence scores.
- **Human Review Workbench (`/console` and `/jobs/[id]`):** Lets you edit Markdown patches beside the git diff, inspect current Notion content, and check every historical audit entry.
- **Built-in Demo Scenarios:** I've wired 5 realistic pull request scenarios into `/console` (`POST /_backend/api/demo/jobs`) so you can test the whole loop in seconds.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Framer Motion, Lucide Icons
- **Backend:** FastAPI, SQLAlchemy, Pydantic Settings, HTTPX
- **Database:** Supabase PostgreSQL (SQLite fallback for local development and tests)
- **AI & Integrations:** Google Gemini (isolated behind `services/llm.py`), GitHub Webhooks API, Notion REST API
- **Deployment:** Unified Vercel multi-service deployment (`/` frontend, `/_backend` FastAPI)

## Repository Structure

```text
docusync/
  backend/              FastAPI app, webhook verification, Gemini + Notion services, 9 pytest suites
  frontend/             Next.js 14 Warm Archival Paper landing page, /console queue, /docs, /jobs/[id]
  config/               module_mapping.json path-to-Notion routing rules
  docs/                 Architecture notes and screenshots
  vercel.json           Unified Vercel multi-service routing
```

## Local Development

### 1. Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --port 8000
```

Run the full 9-module test suite:

```powershell
.\.venv\Scripts\python.exe -m pytest -v
```

### 2. Frontend (Next.js)

```powershell
cd frontend
npm install
Copy-Item .env.local.example .env.local
npm run dev
```

Open `http://localhost:3000` for the landing page and `http://localhost:3000/console` for the live review queue. You're ready to trigger a demo PR right away.

## Environment Variables

Configure these in `.env` locally or in your Vercel project settings for production:

```text
DATABASE_URL=
DIRECT_URL=
GITHUB_WEBHOOK_SECRET=
GITHUB_TOKEN=
LLM_PROVIDER=gemini
GEMINI_API_KEY=
NOTION_API_KEY=
NOTION_DATABASE_OR_PAGE_ID=
MODULE_MAPPING_PATH=config/module_mapping.json
CORS_ORIGINS=
```

Frontend `.env.local`:

```text
NEXT_PUBLIC_API_BASE_URL=/_backend
```

## GitHub Webhook Setup

In your repository settings, point a pull request webhook to:

```text
https://your-domain.vercel.app/_backend/webhooks/github
```

Set the content type to `application/json`, paste the same secret you've set in `GITHUB_WEBHOOK_SECRET`, and subscribe to **Pull requests** events. Once it's saved, every merged PR queues automatically.

## Author

Built by **Ahsan Khizar** ([ahsankhizar.me](https://ahsankhizar.me) | [GitHub](https://github.com/ahsankhizar5) | [LinkedIn](https://www.linkedin.com/in/ahsankhizar5/)). Released under the MIT License.
