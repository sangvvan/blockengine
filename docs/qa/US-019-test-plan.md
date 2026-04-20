# Test Plan: US-019 — Manage Blog Post Tags and SEO Metadata

## Traceability
**US**: US-019 — Manage Blog Post Tags and SEO Metadata  
**REQ**: REQ-008  
**Feature**: Multi-lingual Blog Posts  
**Status**: Ready for Testing

---

## Test Cases

### AC-01: Author can add multiple tags to post

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-019-01 | Happy path: Add tags to new post | Author is creating a post | They type or select tags "authentication", "security", "oauth" | Tags are saved to posts table as array | **PENDING** |
| TC-019-02 | Add tags to draft | Draft post exists with no tags | Author navigates to edit page and adds tags | Tags are saved; post remains in draft state | **PENDING** |
| TC-019-03 | Add tags to published post | Published post exists with no tags | Author adds tags and saves | Tags are saved; post remains published | **PENDING** |
| TC-019-04 | Duplicate tags prevented | Author attempts to add tag "authentication" twice | Form prevents duplicate input or backend deduplicates | Only one "authentication" tag appears in saved array | **PENDING** |
| TC-019-05 | Tags available for filtering | Tags are added to post | Reader views blog list | Tags are available as clickable filter chips | **PENDING** |
| TC-019-06 | Max tags limit (10) | Author attempts to add 11 tags | 11th tag is rejected | Error message "Maximum 10 tags allowed" displays; only 10 saved | **PENDING** |
| TC-019-07 | Empty tag rejected | Author types and submits empty tag value | Empty string is not added | Only non-empty tags are saved | **PENDING** |

### AC-02: Tag autocomplete suggests existing tags

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-019-08 | Autocomplete suggestions on typing | TagInput component is focused; existing tags include "authentication", "authorization", "authorization-server" | Author types "auth" | Dropdown suggests "authentication", "authorization", "authorization-server" | **PENDING** |
| TC-019-09 | Click to select suggested tag | Autocomplete dropdown is showing | Author clicks suggestion "authentication" | Tag is added to input and removed from suggestions | **PENDING** |
| TC-019-10 | Case-insensitive autocomplete | Existing tags: "OAuth" | Author types "oauth" | "OAuth" is suggested (case-insensitive match) | **PENDING** |
| TC-019-11 | No suggestions when no match | Author types "xyzabc" | No matching suggestions exist | Dropdown is empty or shows "No suggestions" | **PENDING** |
| TC-019-12 | Autocomplete query efficient | 1000 existing tags in database | Author types in tag input | Autocomplete query returns suggestions in <100ms | **PENDING** |

### AC-03: Author can set custom meta description

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-019-13 | Happy path: Set meta description | Author is editing post metadata | They enter meta description "This post covers SEO best practices" | Description is saved to posts.meta_description | **PENDING** |
| TC-019-14 | Meta description max 160 characters | Author enters 161 characters | Input field or backend validation rejects | Error "Max 160 characters" displays; only 160 saved | **PENDING** |
| TC-019-15 | Empty meta description allowed | Author leaves meta description blank | Description is saved | NULL or empty string saved to posts.meta_description | **PENDING** |
| TC-019-16 | Meta description persists on edit | Meta description is set and saved | Author edits post title and saves again | meta_description value is unchanged | **PENDING** |

### AC-04: SEO meta tags are auto-generated

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-019-17 | Meta description tag | Published post has meta_description="SEO tips" | Reader views post page source | <meta name="description" content="SEO tips"> exists in <head> | **PENDING** |
| TC-019-18 | og:title tag | Published post has title="My Blog Post" | Reader shares post | <meta property="og:title" content="My Blog Post"> exists | **PENDING** |
| TC-019-19 | og:description tag | Published post has meta_description="Post summary" | Reader shares post | <meta property="og:description" content="Post summary"> exists | **PENDING** |
| TC-019-20 | og:image tag | Published post exists | Post detail page is rendered | <meta property="og:image" content="{image_url}"> exists (author's avatar or default) | **PENDING** |
| TC-019-21 | Canonical URL tag | Published post with slug "my-post" exists | Page is accessed at /blog/en/my-post | <link rel="canonical" href="https://example.com/blog/en/my-post"> exists | **PENDING** |
| TC-019-22 | hreflang alternate en | Post has en and vi variants | English version page is accessed | <link rel="alternate" hreflang="en" href=".../en/..."> exists | **PENDING** |
| TC-019-23 | hreflang alternate vi | Post has en and vi variants | English version page is accessed | <link rel="alternate" hreflang="vi" href=".../vi/..."> exists | **PENDING** |
| TC-019-24 | Meta tags for draft post | Draft post with custom meta description exists | Reader attempts to access draft URL | Draft post returns 404; meta tags are not sent | **PENDING** |
| TC-019-25 | Fallback description if not set | Published post has no custom meta_description | Page is rendered | <meta name="description"> uses first 160 chars of post body as fallback | **PENDING** |

### AC-05: Author can edit tags after publishing

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-019-26 | Remove tag from published post | Published post has tags ["authentication", "security"] | Author removes "authentication" tag and saves | Post now has only ["security"] tag | **PENDING** |
| TC-019-27 | Add tag to published post | Published post has tags ["security"] | Author adds "oauth" tag and saves | Post now has ["security", "oauth"] tags | **PENDING** |
| TC-019-28 | Published status unchanged after tag edit | Post is published | Author edits tags | Post status remains "published"; post remains visible | **PENDING** |
| TC-019-29 | Tag changes reflected in filters | Tag is added to published post | Reader views blog list | New tag appears as filter option; post can be found by new tag | **PENDING** |
| TC-019-30 | Old tag filter still works | Tag is removed from published post | Reader filters by removed tag | Post no longer appears in filtered results | **PENDING** |

---

## Test Execution Notes

- **Database State**: posts table must include tags[] (text array) and meta_description (text, nullable) columns
- **Tag Autocomplete**: Requires distinct() query on posts.tags to suggest existing tags; must be indexed for performance
- **Zod Validation**: Form validation schema must enforce max 10 tags, max 160 chars for meta_description
- **Meta Tags**: Route meta() export must render og:, canonical, hreflang tags dynamically based on post locale and locale variant availability
- **Fallback Description**: If meta_description is NULL, use substr(body, 1, 160) as fallback
- **SEO Headers**: Remix meta() export must include all tags in returned array
- **Tag Filtering**: Tag filters on blog list must use PostgreSQL array operators (@>) or unnest()
- **Character Count**: UI should show real-time character count for meta_description input (160 max)
- **Tag Display**: Tag chips must be clickable to add/remove; visual indication of selected tags in autocomplete

---

## Test Results Summary

| Total | Pending | Pass | Fail | Skip |
|-------|---------|------|------|------|
| 30 | 30 | 0 | 0 | 0 |

**Status**: PENDING
