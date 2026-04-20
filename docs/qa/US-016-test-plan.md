# Test Plan: US-016 — Create Blog Post with Metadata

## Traceability
**US**: US-016 — Create Blog Post with Metadata  
**REQ**: REQ-008  
**Feature**: Multi-lingual Blog Posts  
**Status**: Ready for Testing

---

## Test Cases

### AC-01: Author creates post with basic content

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-016-01 | Happy path: Create draft post | An authenticated author on the create post page | They enter title, body content, click "Create Draft" | A new post is created with status=draft, locale=en, auto-generated slug, and timestamp recorded | **PENDING** |
| TC-016-02 | Missing title | An author on create post page | They skip the title field and click "Create Draft" | Form validation error displays and post is not created | **PENDING** |
| TC-016-03 | Missing body content | An author on create post page | They enter title but skip body content | Form validation error displays and post is not created | **PENDING** |
| TC-016-04 | Post locale defaults to author preference | Author with locale=vi creates a post | They create a post without specifying locale | The post status=draft is set with locale=vi | **PENDING** |

### AC-02: Auto-generated slug is unique and URL-safe

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-016-05 | Slug generated from title | Author creates post with title "My First Blog Post" | Post is saved | Slug is set to "my-first-blog-post" and is unique within locale | **PENDING** |
| TC-016-06 | Slug is lowercase | Author creates post with title "My AWESOME Post" | Post is saved | Slug is set to "my-awesome-post" (lowercase only) | **PENDING** |
| TC-016-07 | Special characters removed | Author creates post with title "Hello & Goodbye!!!" | Post is saved | Slug is set to "hello-goodbye" (special chars removed) | **PENDING** |
| TC-016-08 | Duplicate slug handled | Author creates first post "My Post" (slug: my-post) then creates second with same title | Second post is saved | Slug is set to "my-post-2" to ensure uniqueness within locale | **PENDING** |
| TC-016-09 | URL-safe slug no spaces | Author creates post with title "Blog Post About SEO" | Post is saved | Slug contains hyphens only, no spaces or special chars | **PENDING** |

### AC-03: Post metadata can be edited before publishing

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-016-10 | Edit draft title | A draft post exists | Author navigates to edit page and changes title | Changes are saved, post remains unpublished (status=draft) | **PENDING** |
| TC-016-11 | Edit draft body | A draft post exists | Author navigates to edit page and modifies body content | Changes are saved and post remains in draft state | **PENDING** |
| TC-016-12 | Edit tags on draft | A draft post exists | Author adds tags to the draft | Tags are saved and post remains unpublished | **PENDING** |
| TC-016-13 | Multiple edits preserved | A draft is created, edited 3 times | Each edit saves successfully | Final state reflects all edits; updated_at timestamp reflects latest edit | **PENDING** |

### AC-04: Post is not visible before publishing

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-016-14 | Draft post returns 404 | A draft post with slug "my-post" exists | A reader navigates to /blog/en/my-post | 404 Not Found response is returned | **PENDING** |
| TC-016-15 | Draft not in blog list | A draft post exists | Reader views /blog/en list | The draft post does not appear in the public list | **PENDING** |
| TC-016-16 | Draft not in search results | A draft post exists with keyword "authentication" in body | Reader searches for "authentication" | Draft post is excluded from search results | **PENDING** |

### AC-05: Author publishes post

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-016-17 | Publish draft post | A valid draft post exists | Author clicks "Publish" | Post status changes to published, published_at timestamp recorded | **PENDING** |
| TC-016-18 | Published post visible | A post has been published | Reader navigates to /blog/en/{slug} | Post is visible with all content | **PENDING** |
| TC-016-19 | Published post in blog list | A post has been published | Reader views /blog/en list | Post appears in the list (not drafts) | **PENDING** |
| TC-016-20 | Published post indexed for search | A post has been published with keyword "security" | Reader searches for "security" | Published post appears in search results | **PENDING** |
| TC-016-21 | Publish invalid draft | A draft post is missing title or body | Author clicks "Publish" | Error message displays; post remains unpublished | **PENDING** |

---

## Test Execution Notes

- **Database State**: Test database must have posts table with id, author_id, locale, slug, title, body, tags[], status, published_at, created_at, updated_at
- **Authentication**: All tests require authenticated author session; use test user fixture
- **Slug Generation**: Database must support slug uniqueness check via COUNT query
- **Locale Handling**: Posts must respect author's locale preference from user table
- **Timestamps**: published_at must be NULL for drafts, set to NOW() on publish
- **Form Validation**: Zod schema validation required before DB insertion
- **Search Indexing**: Published posts must populate full-text search index

---

## Test Results Summary

| Total | Pending | Pass | Fail | Skip |
|-------|---------|------|------|------|
| 21 | 21 | 0 | 0 | 0 |

**Status**: PENDING
