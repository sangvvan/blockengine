# Skill: backend/remix-microorm

## Purpose
Backend conventions for Remix full-stack apps using Micro ORM (pure SQL).
No Prisma, no Sequelize. All queries are raw parameterized SQL.

## Layer rules
```
app/routes/          → loaders, actions only — no SQL here
app/lib/db/          → ALL SQL queries go here
app/lib/auth/        → JWT, OAuth helpers
app/lib/storage/     → S3 helpers
app/lib/translation/ → Gemini Flash wrapper
app/lib/i18n/        → locale helpers
```

## Loader / Action pattern
```typescript
// app/routes/($locale).blog.$slug.tsx
import type { LoaderFunctionArgs } from "@remix-run/node"
import { getPostBySlug } from "~/lib/db/posts"

export async function loader({ params }: LoaderFunctionArgs) {
  const locale = (params.locale ?? "en") as Locale
  const post = await getPostBySlug(params.slug!, locale)
  if (!post) throw new Response("Not Found", { status: 404 })
  return json({ post })
}
```

## Micro ORM query pattern (lib/db/)
```typescript
// app/lib/db/posts.ts
import { db } from "~/lib/db/client"

export async function getPostBySlug(slug: string, locale: Locale) {
  const rows = await db.query(
    `SELECT p.id, p.slug, p.tags,
            COALESCE(pl.title, p.title) AS title,
            COALESCE(pl.body,  p.body)  AS body
     FROM posts p
     LEFT JOIN post_locales pl
       ON pl.post_id = p.id AND pl.locale = $2
     WHERE p.slug = $1 AND p.published_at IS NOT NULL`,
    [slug, locale]
  )
  return rows[0] ?? null
}
```

NEVER do this in a route file:
```typescript
// WRONG — SQL in route
export async function loader() {
  const rows = await db.query("SELECT * FROM posts WHERE slug = $1", [slug])
}
```

## Migration convention
```
db/migrations/
  20260419_initial_schema.sql
  20260420_add_post_locales.sql
  20260421_add_album_photos.sql
```

Each migration file is idempotent where possible:
```sql
CREATE TABLE IF NOT EXISTS posts (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id  UUID NOT NULL REFERENCES users(id),
  slug       TEXT NOT NULL UNIQUE,
  locale     TEXT NOT NULL DEFAULT 'en',
  title      TEXT NOT NULL,
  body       TEXT NOT NULL,
  tags       TEXT[] DEFAULT '{}',
  published_at TIMESTAMPTZ
);
```

## Input validation — Zod always
```typescript
import { z } from "zod"

const CreatePostSchema = z.object({
  title: z.string().min(1).max(200),
  body:  z.string().min(1),
  tags:  z.array(z.string()).default([]),
  locale: z.enum(["en", "vi"]),
  slug:  z.string().regex(/^[a-z0-9-]+$/),
})

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData()
  const result = CreatePostSchema.safeParse(Object.fromEntries(formData))
  if (!result.success) {
    return json({ error: result.error.flatten() }, { status: 400 })
  }
  // ...
}
```

## i18n / locale routing
```typescript
// type-safe locale
export type Locale = "en" | "vi"

// route param extraction
const locale = (params.locale ?? DEFAULT_LOCALE) as Locale

// locale-aware slug generation
function toSlug(title: string, locale: Locale) {
  if (locale === "vi") return slugifyVietnamese(title)
  return slugify(title)
}
```

## Gemini Flash translation
```typescript
// app/lib/translation/gemini.ts
export async function translateContent(
  content: string,
  fromLocale: Locale,
  toLocale: Locale
): Promise<string> {
  // Call Gemini Flash API
  // Handle quota exceeded → throw TranslationQuotaError
  // Never expose API key in client bundle
}
```

## Error codes (consistent across all endpoints)
```
QUOTA_EXCEEDED      → translation quota hit
UNSUPPORTED_LOCALE  → locale not in SUPPORTED_LOCALES
UPLOAD_FAILED       → S3 upload error
UNAUTHORIZED        → not logged in
FORBIDDEN           → wrong role
NOT_FOUND           → resource missing
VALIDATION_ERROR    → zod parse failed
```
