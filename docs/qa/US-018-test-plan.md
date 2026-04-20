# Test Plan: US-018 — Search and Filter Blog Posts

## Traceability
**US**: US-018 — Search and Filter Blog Posts  
**REQ**: REQ-008  
**Feature**: Multi-lingual Blog Posts  
**Status**: Ready for Testing

---

## Test Cases

### AC-01: Full-text search across all published posts

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-018-01 | Happy path: Search by keyword | Blog list page with 50 published posts including ones with "authentication" in title/body | Reader enters "authentication" in search box and submits | PostgreSQL full-text search returns all published posts containing keyword, ranked by relevance | **PENDING** |
| TC-018-02 | Search excludes draft posts | Draft posts exist with matching keyword | Reader searches for keyword | Draft posts are excluded from results; only published posts appear | **PENDING** |
| TC-018-03 | Partial word match | Posts with "authenticate", "authentication", "authenticated" exist | Reader searches for "auth" | All posts containing auth* variants are returned (stemming enabled) | **PENDING** |
| TC-018-04 | Case-insensitive search | Posts contain "Authentication" (capitalized) | Reader searches for "authentication" (lowercase) | Posts are returned (case-insensitive match) | **PENDING** |
| TC-018-05 | No results message | Reader searches for "xyzabc" (non-existent keyword) | Search completes | "No results found for 'xyzabc'" message displays with retry option | **PENDING** |
| TC-018-06 | Empty search returns list | Search box is empty | Reader submits empty search or clears it | All published posts are shown in default order (newest first) | **PENDING** |
| TC-018-07 | Relevance ranking | Multiple posts contain keyword; one has "authentication" in title, another only in body | Reader searches for "authentication" | Post with keyword in title appears first (higher ts_rank score) | **PENDING** |

### AC-02: Search respects user's locale preference

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-018-08 | Locale preference in session | Reader with locale=vi is logged in | Reader searches for keyword | Results are filtered to Vietnamese posts first | **PENDING** |
| TC-018-09 | English fallback when insufficient results | Reader with locale=vi searches for keyword; only 5 Vietnamese results exist but 20 English results | Search completes | Vietnamese results shown first; English results appended if total <10 results | **PENDING** |
| TC-018-10 | No fallback when enough results | Reader with locale=vi searches for keyword; 15 Vietnamese results exist | Search completes | Only Vietnamese results shown (no English fallback needed) | **PENDING** |
| TC-018-11 | Unauthenticated reader defaults to en | Unauthenticated reader (no locale in session) searches for keyword | Search executes | Results default to English locale | **PENDING** |
| TC-018-12 | Locale fallback respects content availability | Keyword exists only in English post; reader locale=vi | Reader searches | English post is shown as fallback | **PENDING** |

### AC-03: Filter by tags

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-018-13 | Single tag filter | Blog list with posts tagged "authentication", "security", "oauth" | Reader clicks "authentication" tag chip | Results show only posts tagged with "authentication" | **PENDING** |
| TC-018-14 | URL updates on tag filter | Reader clicks a tag | Browser URL updates | URL includes ?tag=authentication | **PENDING** |
| TC-018-15 | Tag filter persists on reload | Reader filters by "authentication" tag | Page is reloaded | Filter remains active; only "authentication" tagged posts shown | **PENDING** |
| TC-018-16 | Clear tag filter | Tag filter is active | Reader clicks "X" or "Clear filters" | Filter is removed; all posts shown again | **PENDING** |
| TC-018-17 | Non-existent tag | Reader clicks a tag that has no posts | Filter is applied | "No posts found with tag 'xyz'" message displays | **PENDING** |

### AC-04: Multiple tag filtering (AND)

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-018-18 | Intersection with two tags | Posts exist with tags: (auth+oauth), (auth only), (security only) | Reader selects "authentication" AND "oauth" tags | Results show only posts with BOTH tags (intersection) | **PENDING** |
| TC-018-19 | Three-tag intersection | Posts exist with various tag combinations | Reader selects "authentication" AND "oauth" AND "security" | Results show only posts with all three tags | **PENDING** |
| TC-018-20 | URL reflects multiple tags | Reader selects multiple tags | URL is updated | URL includes ?tag=authentication,oauth (comma-separated) | **PENDING** |
| TC-018-21 | Deselect one tag from multiple | Two tags are selected | Reader deselects one tag | Results update to show intersection of remaining tag | **PENDING** |
| TC-018-22 | No posts matching AND filter | Reader selects tags with no intersection | Results are shown | "No posts matching all selected tags" message displays | **PENDING** |

### AC-05: Search and filter combined

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-018-23 | Keyword AND tag filter | Posts: (title="auth", tag=security), (title="oauth", tag=authentication) | Reader searches "auth" AND selects "security" tag | Only post with "auth" AND "security" tag is returned | **PENDING** |
| TC-018-24 | Multiple tags AND keyword | Posts with various combinations of tags and keywords | Reader searches "authentication" with tags "security" AND "oauth" selected | Results match keyword AND have all selected tags (intersection) | **PENDING** |
| TC-018-25 | Pagination with filters active | 50 results match filters; 20 per page | Reader navigates to page 2 | Second page shows next 20 matching results; meta.total shows 50 | **PENDING** |
| TC-018-26 | Filter and search URL state | Search "auth" + tag "security" applied | Page is reloaded | Both filters persist; results remain same | **PENDING** |
| TC-018-27 | Clear all filters | Search and tag filters are active | Reader clicks "Clear all" or similar | Search box clears; tags deselected; all posts shown | **PENDING** |
| TC-018-28 | Search clears previous results | Reader searches "oauth", gets results | Reader performs new search "security" | New results appear; previous search results cleared | **PENDING** |

---

## Test Execution Notes

- **Database State**: Posts table must include tags[] array column; full-text search index must exist on posts(title, body) using tsvector
- **PostgreSQL FTS**: Requires ts_rank() ranking and to_tsquery() parsing; stemming enabled (English)
- **Performance**: Search query on 10k posts must execute in <200ms
- **Pagination**: Loader must support page/perPage params; meta object tracks total results
- **URL Params**: Search query (?q=keyword&tag=tag1,tag2&page=2) must update correctly
- **Locale Column**: posts table must have locale column; queries must filter by reader's locale
- **Fallback Logic**: When insufficient results in reader's locale, fetch English results up to limit
- **Tag Array**: queries must use PostgreSQL array operators (@>) or unnest for tag filtering
- **No N+1 Queries**: Post list must fetch all data in single query; avoid multiple DB round-trips per post

---

## Test Results Summary

| Total | Pending | Pass | Fail | Skip |
|-------|---------|------|------|------|
| 28 | 28 | 0 | 0 | 0 |

**Status**: PENDING
