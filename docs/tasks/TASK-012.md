# TASK-012 — Blog Post Schema and Queries

## Metadata
id          : TASK-012
traces_to   : US-016
assigned_to : Backend Agent
estimate    : 5 hours
status      : done
created_at  : 2026-04-20
completed_at: 2026-04-20

## Description
Create the PostgreSQL schema for blog posts (`posts` table, `post_locales` table) and implement all database queries for creating, publishing, and retrieving posts with correct locale handling.

## llm_execution
**target** : local
**model_hint** : google/gemma-4
**complexity** : low
**reason** : Pure SQL schema and parameterized queries; no external service calls or complex Remix loader integration
**context_size** : 4K

## Subtasks
- [ ] Create migration: 20260420_create_blog_posts_schema.sql
- [ ] Implement posts table with columns: id, author_id, locale, slug, title, body, tags, meta_description, status, published_at, created_at, updated_at
- [ ] Implement post_locales table with columns: id, post_id, locale, translated_by, translated_at
- [ ] Add unique constraint: (locale, slug) per ADR-004
- [ ] Add unique constraint: (author_id, locale, slug) to prevent duplicate titles per author per locale
- [ ] Create full-text search index on posts(title, body) using tsvector
- [ ] Create index on posts(locale, status, published_at DESC) for blog list queries
- [ ] Implement app/lib/db/posts.ts with these functions:
  - `createPost(authorId, locale, title, body, tags): Post`
  - `getPostDraft(postId, authorId): Post | null` (owner check)
  - `updatePost(postId, authorId, title, body, tags): Post` (owner check)
  - `publishPost(postId, authorId): Post` (sets status='published', published_at=NOW())
  - `getPublishedPost(locale, slug): Post | null`
  - `generateSlug(title, locale, authorId): string` (unique slug generation)
  - `getPostsByAuthor(authorId, locale?): Post[]` (draft + published)
  - `getBlogListPosts(locale, page, perPage): {posts: Post[], total: number}`

## Definition of Done
- [ ] Migration file created and ready to run (not yet run in DB)
- [ ] All functions in app/lib/db/posts.ts use parameterized queries
- [ ] Slug generation handles uniqueness via COUNT query
- [ ] Owner checks prevent unauthorized updates
- [ ] Queries tested locally against PostgreSQL
- [ ] No N+1 queries in list/search operations
- [ ] All transactions complete atomically
