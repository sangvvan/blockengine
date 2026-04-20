# CLAUDE.md — BlockEngine

## Product Overview

**Product**: BlockEngine
**Description**: High-performance, SEO-optimized web platform for multi-lingual
blogs, photo albums, and community forum. Supports English and Vietnamese via
AI-assisted translation (Gemini Flash). Flat URI-based commenting system.
No heavy ORM — uses Micro ORM (pure SQL).

**Domain**: Content publishing + community platform
**Audience**: Authors, community members, admins
**Languages**: English (en) + Vietnamese (vi)

---

## Tech Stack

| Layer        | Technology                              |
|--------------|-----------------------------------------|
| Frontend     | Remix (React) + TypeScript              |
| Styling      | Tailwind CSS                            |
| Backend      | Remix loaders/actions (full-stack)      |
| Database     | PostgreSQL 15 + Micro ORM (pure SQL)    |
| Auth         | Custom email + Google OAuth             |
| Storage      | S3-compatible (avatars, images)         |
| AI           | Gemini Flash (translation)              |
| Search       | PostgreSQL full-text search             |
| CI/CD        | GitHub Actions                          |
| Container    | Docker + docker-compose                 |

---

## Architecture

### Remix conventions
```
app/
├── routes/
│   ├── _index.tsx              ← home feed
│   ├── blog/
│   │   ├── _index.tsx          ← blog list
│   │   └── $locale.$slug.tsx   ← blog post detail
│   ├── albums/
│   │   ├── _index.tsx
│   │   └── $locale.$slug.tsx
│   ├── forum/
│   │   ├── _index.tsx          ← channel list
│   │   └── $channel.$thread.tsx
│   ├── auth/
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   └── google.callback.tsx
│   └── admin/
│       ├── users.tsx
│       └── forum.tsx
├── components/
│   ├── ui/                     ← base components (Button, Input, etc.)
│   ├── blog/                   ← BlogCard, PostEditor, etc.
│   ├── forum/                  ← ThreadList, CommentBox, etc.
│   └── layout/                 ← Header, Footer, Nav
├── lib/
│   ├── db/                     ← SQL queries (Micro ORM, pure SQL)
│   ├── auth/                   ← session, OAuth helpers
│   ├── storage/                ← S3 upload helpers
│   ├── translation/            ← Gemini Flash integration
│   └── seo/                    ← meta tags, sitemap
└── styles/
    └── globals.css
```

### Database schema (core tables)
```sql
users          (id, email, name, avatar_url, role, locale, created_at)
posts          (id, author_id, slug, locale, title, body, tags[], published_at)
post_locales   (post_id, locale, title, body, translated_by)
albums         (id, author_id, slug, locale, title, cover_url, tags[])
album_locales  (album_id, locale, title, translated_by)
album_photos   (id, album_id, url, caption, order)
comments       (id, uri, author_id, body_md, quote_id, created_at)
forum_channels (id, slug, name, permissions jsonb)
forum_threads  (id, channel_id, author_id, title, created_at)
forum_posts    (id, thread_id, author_id, body_md, created_at)
```

### URI-based comment system
Comments attach to any URI:
```
/blog/en/my-post         → comments for the English post
/albums/vi/photo-album   → comments for the Vietnamese album
/forum/general/thread-1  → forum thread posts
```

---

## API Response format
```typescript
// All loader responses follow this shape
type LoaderData<T> = {
  data: T | null
  error: string | null
  meta?: { page: number; total: number; perPage: number }
}
```

---

## SDLC Phases

```
Phase 1 — Requirements    → docs/requirements/REQ-{id}.md
Phase 2 — Architect       → docs/tasks/TASK-{id}.md + ADR
Phase 3 — Local LLM       → Simple code via LM Studio
Phase 3.5 — Design Agent  → Web UI specs + mockups (responsive)
Phase 4 — Implementation  → Remix routes, components, SQL queries
Phase 5 — QA              → docs/qa/{US-id}-test-plan.md
Phase 6 — DevOps          → GitHub PR
```

---

## Requirements Traceability

- NEVER edit old REQ — create REQ-{id}-v2.md (supersedes)
- Every REQ → User Stories → Tasks
- Update docs/traceability.md every sprint
- REQ IDs: REQ-001 through REQ-007 (see docs/requirements/)

---

## SDLC Agent Roles

### BA Agent
Creates REQ + US. Never edits old REQs.

### Architect Agent
Breaks US into TASKs. Fills llm_execution per task.
**LLM routing hard rules:**
- Auth, OAuth, payment, security → cloud
- SQL schema, pure component → local
- Complex Remix loader with auth → cloud
- Simple UI component → local

### Frontend Agent (Remix)
- Remix loaders/actions for data, no client fetch
- Tailwind CSS only — no inline styles
- TypeScript strict mode
- SEO: every route has `meta()` export
- i18n: locale from URL params ($locale), never hardcoded
- Commit: `feat(web): TASK-{id} — description`

### Backend Agent (Remix + SQL)
- Pure SQL via Micro ORM — no heavy ORM
- Parameterized queries only — no string interpolation
- Transactions for multi-table writes
- Commit: `feat(db): TASK-{id} — description`

### QA Agent
Tests: Playwright (e2e), Vitest (unit)
Every AC → at least 1 test case.

### DevOps Agent
Docker, GitHub Actions, .env.example

---

## Coding Conventions

### TypeScript
- Strict mode, no `any`
- Zod for all form/API validation
- Named exports for components, default for routes

### SQL (Micro ORM)
- All queries in `app/lib/db/` — never inline in routes
- Parameterized: `db.query('SELECT * WHERE id = $1', [id])`
- Migrations in `db/migrations/YYYYMMDD_description.sql`

### Tailwind
- Utility classes only — no custom CSS unless absolutely needed
- Responsive: mobile-first `md:` `lg:` prefixes
- Dark mode: `dark:` prefix, class-based toggle

### i18n / locale
- URL-driven: `/blog/en/slug` vs `/blog/vi/slug`
- Locale param always `en` or `vi`
- Never hardcode language strings — use locale files

### Git
- Branches: `feature/`, `fix/`, `chore/`
- Commits: Conventional Commits with TASK-id
- PRs target `develop`

---

## Environment Variables

```
DATABASE_URL=postgresql://user:pass@host:5432/blockengine
SESSION_SECRET=...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
S3_BUCKET=...
S3_ENDPOINT=...
S3_ACCESS_KEY=...
S3_SECRET_KEY=...
GEMINI_API_KEY=...
```

---

## How Claude Code Uses This File

1. Read this file before every task
2. Identify correct phase and agent role
3. Never write raw SQL in routes — use `app/lib/db/`
4. Never hardcode locale strings
5. Every route must have `meta()` for SEO
6. Never edit old REQ files — always create new version
7. Every commit references a TASK-id
