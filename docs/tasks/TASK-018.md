# TASK-018 — Tag Autocomplete and Meta Tag Generation

## Metadata
id          : TASK-018
traces_to   : US-019
assigned_to : Backend Agent
estimate    : 3 hours
status      : pending
created_at  : 2026-04-20

## Description
Implement tag autocomplete queries and SEO meta tag generation logic for blog posts.

## llm_execution
**target** : local
**model_hint** : google/gemma-4
**complexity** : low
**reason** : Pure SQL queries for tag autocomplete and utility functions for meta tag generation; no external APIs
**context_size** : 4K

## Subtasks
- [ ] Add to app/lib/db/posts.ts:
  - `getTagAutocomplete(prefix, limit=10): string[]`
    - Query distinct tags from published posts
    - Filter tags containing prefix (case-insensitive)
    - Sort by frequency DESC (most-used tags first)
    - Limit to 10 suggestions
- [ ] Create app/lib/seo/meta.ts (meta tag utilities):
  - `generateMetaTags(post, allLocales): {title, description, og}` function
    - title: post.title + " - BlockEngine"
    - description: post.meta_description || first 160 chars of body
    - og:title: post.title
    - og:description: description (same as above)
    - og:url: canonical URL for post
    - og:type: "article"
    - og:image: placeholder image or post.cover_image (from future feature)
  - `generateHrefLangLinks(postSlug, availableLocales): Link[]` function
    - Return array of hreflang link objects for each locale
    - Include hreflang="x-default" pointing to primary (en) locale
    - Format: [{ rel: 'alternate', hrefLang: 'en', href: '...' }, ...]
  - `generateCanonicalUrl(locale, slug): string` function
    - Return full canonical URL: https://blockengine.com/blog/{locale}/{slug}
- [ ] Query tuning:
  - Tag autocomplete: use tsvector and ts_query for faster matching (optional optimization)
  - Cache tag list in memory or Redis (future optimization)

## Definition of Done
- [ ] getTagAutocomplete() returns sorted results (most-used first)
- [ ] Meta tags include all required OG properties
- [ ] hreflang links generated for all available locales
- [ ] Canonical URL uses correct domain (from env var or config)
- [ ] Meta description falls back to first 160 chars of body
- [ ] Tag autocomplete case-insensitive; handles special characters
- [ ] No SQL injection; parameterized queries
- [ ] Tested: call functions with sample post data
