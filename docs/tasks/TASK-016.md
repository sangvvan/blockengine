# TASK-016 — Blog Search and Tag Filtering Queries

## Metadata
id          : TASK-016
traces_to   : US-018
assigned_to : Backend Agent
estimate    : 4 hours
status      : pending
created_at  : 2026-04-20

## Description
Implement full-text search and tag filtering queries for blog posts with relevance ranking and locale-aware result ordering.

## llm_execution
**target** : local
**model_hint** : google/gemma-4
**complexity** : low
**reason** : Pure SQL queries with PostgreSQL full-text search (tsvector); no external APIs or complex business logic
**context_size** : 4K

## Subtasks
- [ ] Add to app/lib/db/posts.ts:
  - `searchPosts(locale, query, tags[], page, perPage): {posts: Post[], total: number, hasMore: boolean}`
    - Uses ts_rank() for relevance ranking
    - Filters by locale first, then by published status
    - If fewer than 10 results in requested locale, include English results
    - AND filter: posts must have ALL selected tags (intersection, not union)
    - Order by: ts_rank DESC (relevance), then published_at DESC
  - `getPostsByTags(locale, tags[], page, perPage): {posts: Post[], total: number}`
    - Filter posts by tags array intersection
    - Return published posts in locale, paginated
  - `getAvailableTags(): string[]`
    - Return distinct tag values from all published posts
    - Used for autocomplete suggestions
- [ ] Full-text search configuration:
  - Use 'english' language dictionary for stemming
  - Index both title (weight A) and body (weight B)
  - Weighting: title matches rank higher than body matches
- [ ] Query optimization:
  - Use EXPLAIN ANALYZE to verify index usage
  - Ensure published_at DESC secondary sort uses index
  - Add composite index: (locale, status, published_at DESC)

## Definition of Done
- [ ] Search query executes in <200ms on 10k posts (use EXPLAIN ANALYZE)
- [ ] Tag filter returns correct intersection (AND, not OR)
- [ ] Locale fallback works: if <10 results in vi, include en results
- [ ] No N+1 queries; single query per search operation
- [ ] Queries tested with sample data (titles, bodies, tags)
- [ ] Empty search returns all published posts
- [ ] Pagination metadata correct: total count, hasMore flag
- [ ] Case-insensitive tag matching
