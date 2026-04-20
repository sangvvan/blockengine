# Test Plan: US-017 — Translate Blog Post to Vietnamese via AI

## Traceability
**US**: US-017 — Translate Blog Post to Vietnamese via AI  
**REQ**: REQ-008  
**Feature**: Multi-lingual Blog Posts  
**Status**: Ready for Testing

---

## Test Cases

### AC-01: Author initiates translation to Vietnamese

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-017-01 | Happy path: Initiate translation | Author has a published post in English | They click "Translate to Vietnamese" on post detail page | UI shows loading state and translation progress | **PENDING** |
| TC-017-02 | Translation button only on published posts | Author has a draft post | They navigate to draft post detail | "Translate to Vietnamese" button is not visible or is disabled | **PENDING** |
| TC-017-03 | Gemini Flash receives correct payload | Author initiates translation on post with title "SEO Optimization" | Translate action calls Gemini Flash API | API receives request with title and body in correct format | **PENDING** |
| TC-017-04 | Translation completes successfully | Author initiates translation | Gemini Flash responds with translated content | UI shows success message and redirects to Vietnamese post URL | **PENDING** |
| TC-017-05 | API rate limit error | Author initiates translation | Gemini Flash returns rate limit error | User-friendly error message displays with "Retry" button | **PENDING** |
| TC-017-06 | API timeout (>30s) | Author initiates translation | Gemini Flash does not respond within 30 seconds | Translation fails gracefully with "Timeout" error message | **PENDING** |

### AC-02: Translation is stored as separate locale variant

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-017-07 | post_locales entry created | Translation completes successfully | post_locales table is queried for the translated post | A new row exists with locale=vi, translated title/body, translated_by='gemini-flash-v1', translated_at=NOW() | **PENDING** |
| TC-017-08 | Metadata includes AI service name | Translation completes | Database record is checked | translated_by field contains "gemini-flash-v1" identifier | **PENDING** |
| TC-017-09 | Original English post unchanged | Translation to Vietnamese is completed | English post is queried from posts table | Title and body remain unchanged | **PENDING** |
| TC-017-10 | No duplicate translations created | Author initiates translation once | post_locales for (post_id, vi) is queried | Exactly one row exists (no duplicates) | **PENDING** |

### AC-03: Both locales are independently accessible

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-017-11 | English version accessible | Post has been translated to Vietnamese | Reader navigates to /blog/en/{slug} | English version displays with correct content | **PENDING** |
| TC-017-12 | Vietnamese version accessible | Post has been translated to Vietnamese | Reader navigates to /blog/vi/{slug} | Vietnamese version displays with correct translated content | **PENDING** |
| TC-017-13 | hreflang tag for English | Vietnamese version is accessed | Page HTML is inspected | <link rel="alternate" hreflang="en" href="/blog/en/{slug}"> exists | **PENDING** |
| TC-017-14 | hreflang tag for Vietnamese | English version is accessed | Page HTML is inspected | <link rel="alternate" hreflang="vi" href="/blog/vi/{slug}"> exists | **PENDING** |
| TC-017-15 | Locale returns correct variant | Post exists in both en and vi | Loader is called with locale=vi | Vietnamese post_locales variant is returned | **PENDING** |
| TC-017-16 | Non-existent locale returns 404 | Post has en and vi variants only | Reader navigates to /blog/es/{slug} (Spanish) | 404 Not Found response is returned | **PENDING** |

### AC-04: Translation can be manually edited

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-017-17 | Author edits Vietnamese title | A Vietnamese translation exists | Author navigates to /blog/vi/{slug}/edit and modifies title | Changes are saved to post_locales | **PENDING** |
| TC-017-18 | Author edits Vietnamese body | A Vietnamese translation exists | Author navigates to /blog/vi/{slug}/edit and modifies body | Changes are saved to post_locales | **PENDING** |
| TC-017-19 | translated_by metadata persists | Author edits a Vietnamese translation | Changes are saved | translated_by still shows "gemini-flash-v1"; edited_by is not set | **PENDING** |
| TC-017-20 | translated_at unchanged on edit | A translation was created at 2026-04-20 10:00 | Author edits Vietnamese content at 10:30 | translated_at remains 10:00 (not updated) | **PENDING** |

### AC-05: Author can retranslate

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-017-21 | Retranslate button shown | A Vietnamese translation already exists | Author is on English post detail page | "Re-translate to Vietnamese" button is visible | **PENDING** |
| TC-017-22 | Confirm overwrite dialog | Author clicks "Re-translate to Vietnamese" when translation exists | A confirmation dialog appears | Dialog shows "This will replace the existing Vietnamese translation" | **PENDING** |
| TC-017-23 | Retranslation uses latest English | English post was edited after initial translation; Vietnamese translation exists | Author confirms retranslation | Gemini Flash receives the latest English title and body | **PENDING** |
| TC-017-24 | Retranslation replaces existing | Confirm overwrite dialog is accepted | Retranslation completes | Existing Vietnamese translation in post_locales is replaced with new content | **PENDING** |
| TC-017-25 | translated_at updated on retranslation | Retranslation completes | post_locales entry is queried | translated_at is updated to NOW() (new timestamp) | **PENDING** |

---

## Test Execution Notes

- **Database State**: Test database must have posts, post_locales tables with proper schema
- **Gemini API**: Requires mock/stub of Gemini Flash API for testing; GEMINI_API_KEY must be set in .env
- **Authentication**: All tests require authenticated author session; author must own the post
- **Timeout Handling**: Test with mocked 30-second timeout to verify graceful failure
- **hreflang Tags**: Verify Route meta() export includes hreflang link headers
- **Locale Routing**: Loader must detect locale from URL ($locale) and fetch correct variant from post_locales or fallback to posts
- **Error Recovery**: Failed translations must allow author to retry without creating orphaned records
- **Concurrency**: Test that simultaneous translate requests on same post are handled safely

---

## Test Results Summary

| Total | Pending | Pass | Fail | Skip |
|-------|---------|------|------|------|
| 25 | 25 | 0 | 0 | 0 |

**Status**: PENDING
