# TASK-020 — Multi-lingual Blog Post E2E and Unit Tests

## Metadata
id          : TASK-020
traces_to   : REQ-008 (QA for all US)
assigned_to : QA Agent
estimate    : 6 hours
status      : pending
created_at  : 2026-04-20

## Description
Write comprehensive Playwright E2E tests and Vitest unit tests covering all acceptance criteria for multi-lingual blog posts, including creation, translation, search, and SEO validation.

## llm_execution
**target** : local
**model_hint** : google/gemma-4
**complexity** : low
**reason** : Test code using existing Playwright/Vitest conventions; no new frameworks or external integrations
**context_size** : 6K

## Subtasks
- [ ] E2E Tests (Playwright):
  - **US-016 AC-01**: Author creates draft post with title, body, tags
    - Navigate to /blog/create
    - Fill form: title="My First Post", body="This is content", tags=["test", "blog"]
    - Click "Save Draft"
    - Assert: post saved, redirected to edit page, status=draft
  - **US-016 AC-02**: Slug auto-generation is unique
    - Create 2 posts with same title "Test Post"
    - Verify: first gets "test-post", second gets "test-post-2"
  - **US-016 AC-04**: Unpublished post returns 404
    - Create draft, try to visit /blog/en/{slug}
    - Assert: 404 Not Found
  - **US-016 AC-05**: Author publishes post
    - Create and save draft
    - Click "Publish"
    - Assert: status=published, published_at set, post visible at /blog/en/{slug}
  - **US-017 AC-01**: Author initiates translation
    - Open published English post
    - Click "Translate to Vietnamese"
    - Assert: loading state visible, button disabled during translate
  - **US-017 AC-02**: Translation stored as separate locale
    - Complete translation flow
    - Navigate to /blog/vi/{slug}
    - Assert: Vietnamese content visible, post_locales record created
  - **US-017 AC-03**: Both locales accessible
    - Visit /blog/en/{slug} and /blog/vi/{slug} in same test
    - Assert: both render, titles in correct languages
  - **US-017 AC-04**: Translation manually editable
    - After translation, click edit on /blog/vi/{slug}
    - Change Vietnamese title, save
    - Assert: change persists, translated_by unchanged
  - **US-017 AC-05**: Author can re-translate
    - On post with existing Vietnamese translation
    - Click "Re-translate"
    - Show confirmation dialog, confirm
    - Assert: Vietnamese content updated to latest English version
  - **US-018 AC-01**: Full-text search works
    - Create 3 posts with titles: "Authentication Guide", "OAuth Tutorial", "Database Basics"
    - Search for "auth"
    - Assert: first 2 posts returned, sorted by relevance
  - **US-018 AC-02**: Search respects locale preference
    - Create English + Vietnamese post variants
    - Login as Vietnamese user, search
    - Assert: Vietnamese results appear first
  - **US-018 AC-03**: Filter by tags
    - Create 2 posts, tag one with "security", other with "guide"
    - Click "security" tag filter
    - Assert: only security-tagged post visible
  - **US-018 AC-04**: Multiple tag filter (AND)
    - Create post with tags ["security", "oauth"]
    - Select both tags
    - Assert: post visible (intersection, not union)
  - **US-018 AC-05**: Search + filter combined
    - Create 3 posts, apply search + tags
    - Assert: results match both criteria, pagination correct
  - **US-019 AC-01**: Author adds multiple tags
    - Create post, add 5 tags from autocomplete
    - Assert: all tags saved, visible in post list
  - **US-019 AC-02**: Tag autocomplete suggests
    - Type "aut" in tag input
    - Assert: suggestions appear (authentication, authorization, etc.)
  - **US-019 AC-03**: Custom meta description
    - Create post, set meta description="This is about auth"
    - Publish
    - Assert: description visible in browser devtools <meta> tag
  - **US-019 AC-04**: SEO meta tags auto-generated
    - Visit published post
    - Check HTML source (view page source)
    - Assert: og:title, og:description, canonical, hreflang links present
  - **US-019 AC-05**: Edit tags after publishing
    - Publish post with tags
    - Remove a tag, add new one
    - Assert: changes persist, post still visible
- [ ] Unit Tests (Vitest):
  - `posts.db.ts`:
    - generateSlug() returns lowercase, hyphenated, unique
    - createPost() enforces author_id
    - publishPost() sets status='published' and published_at
    - getPublishedPost() returns null if status='draft'
    - searchPosts() with query returns ranked results
    - searchPosts() with tags returns intersection (AND)
    - getTagAutocomplete() returns suggestions sorted by frequency
  - `meta.ts`:
    - generateMetaTags() includes all OG properties
    - generateHrefLangLinks() returns en and vi links
    - generateCanonicalUrl() returns correct domain
    - Meta description falls back to body excerpt
  - `TagInput.tsx`:
    - Renders selected tags as chips
    - Autocomplete dropdown shows on input
    - Removes tag on chip 'x' click
    - Enforces max 10 tags
  - `PostForm.tsx`:
    - Validates title (required, >0 chars)
    - Validates body (required, >0 chars)
    - Validates tags (array, max 10)
    - Shows validation errors to user

## Definition of Done
- [ ] All E2E tests pass with real DB (PostgreSQL)
- [ ] All unit tests pass with >85% coverage
- [ ] Tests follow Playwright/Vitest conventions from CLAUDE.md
- [ ] No flaky tests; consistent results across runs
- [ ] Test data cleaned up after each test (teardown)
- [ ] Accessibility checks: form labels, ARIA, keyboard nav
- [ ] Performance checks: search <200ms, pagination <100ms
- [ ] SEO validation: meta tags present and correct in HTML
- [ ] Locale validation: no hardcoded strings, all from DB
- [ ] Error scenarios tested: missing post, unauthorized edit, API timeout
- [ ] Mobile responsive: tests run on phone viewport size
