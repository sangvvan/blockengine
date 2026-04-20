# Skill: backend/remix-sql

## Remix loaders
```typescript
// Route: app/routes/blog/$locale.$slug.tsx
export async function loader({ params }: LoaderFunctionArgs) {
  const { locale, slug } = params
  const post = await getPostBySlug(locale!, slug!)
  if (!post) throw new Response('Not Found', { status: 404 })
  return json({ post })
}
```

## Remix actions
```typescript
export async function action({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  const parsed = CommentSchema.safeParse(Object.fromEntries(form))
  if (!parsed.success) return json({ error: parsed.error.flatten() }, 422)
  await createComment(parsed.data)
  return json({ ok: true })
}
```

## Micro ORM / pure SQL pattern
```typescript
// app/lib/db/comments.ts
export async function createComment(data: NewComment) {
  return db.query(
    `INSERT INTO comments (uri, author_id, body_md, quote_id)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [data.uri, data.authorId, data.bodyMd, data.quoteId ?? null]
  )
}
```

## Gemini Flash translation
```typescript
// app/lib/translation/gemini.ts
export async function translateText(text: string, targetLocale: 'en' | 'vi') {
  const res = await fetch('https://generativelanguage.googleapis.com/v1/models/gemini-flash:generateContent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY! },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `Translate to ${targetLocale}: ${text}` }] }]
    })
  })
  const data = await res.json()
  return data.candidates[0].content.parts[0].text
}
```

## Migration naming
YYYYMMDD_description.sql
Example: 20260420_create_comments_table.sql
