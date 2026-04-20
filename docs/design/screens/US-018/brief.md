# Brief for Claude Design: US-018 — Search and Filter Blog Posts

## What to design
A blog list page with a search bar at the top, tag filter chips below it, and a paginated grid of blog post cards. The search bar allows full-text search across post titles and bodies. Tag chips allow single or multiple selection to filter results. Results are ranked by relevance and display with locale badges (EN/VI), author info, publish date, and tags. An empty state appears when no results match. The page respects the user's locale preference, showing results in their language first.

## Platform
Web — responsive (mobile-first), follows web conventions

## Brand tokens
**Primary color**      : #2563EB (electric blue)
**Accent color**       : #7C3AED (violet)
**Background**         : #FFFFFF (light), #0F172A (dark)
**Surface**            : #F8FAFC (light), #1E293B (dark)
**Text primary**       : #0F172A (light), #F1F5F9 (dark)
**Text muted**         : #64748B (light), #94A3B8 (dark)
**Border**             : #E2E8F0 (light), #334155 (dark)
**Locale colors**      : #2563EB (EN), #EF4444 (VI)
**Font family (UI)**   : Inter, system-ui, sans-serif
**Spacing scale**      : 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64
**Radius**             : 8px (cards, chips), 4px (inputs)
**Tone**               : Clean, editorial, developer-friendly

## Screens / states to produce
1. **Blog list (default)** — search bar, tag filter row (showing all available tags as selectable chips), grid of post cards, pagination
2. **Search with results** — same layout, but cards filtered by keyword, relevance-ranked, showing result count
3. **Search with no results** — empty state with icon, text "No posts match your search", "Clear search" link
4. **Tag filter active** — chips show selected state (bg highlight), results show only posts with selected tags
5. **Loading skeleton** — while search/filter executes, show 5-6 skeleton cards
6. **Filtered by locale** — if user locale=vi, show Vietnamese posts first, English posts with "(English)" label below

## Components to include
- Search input (large, accessible, debounced 300ms)
- Tag filter row (horizontal scrollable on mobile, horizontal on desktop)
  - Tag chips (unselected: gray bg, selected: primary color bg + lighter text)
  - "Clear all filters" link (appears when tags selected)
- PostCard component (from design system)
  - LocaleBadge (EN/VI pill)
  - Post title (serif font, link to detail)
  - Author avatar + name
  - Publish date
  - Tag pills (clickable to filter)
  - Read time estimate
- Pagination controls (previous/next buttons, page info "Page 1 of 5")
- Empty state illustration + message
- Loading skeleton (5-6 cards)
- Result summary ("25 posts found")

## Interactions
- **Type in search box** → debounce 300ms, then execute full-text query, show results or empty state
- **Click tag chip** → toggle selection (can multi-select), update URL ?tag=tag1,tag2, re-query
- **Click "Clear all filters"** → reset tag selection, reload page to show all posts
- **Pagination** → click next/previous or page number, scroll to top of list
- **Click post card** → navigate to /blog/{locale}/{slug}
- **Click tag on post card** → add that tag to filter (or scroll to tag and highlight it)
- **Responsive** → on mobile, tag row scrolls horizontally; on desktop, tags wrap naturally

## Accessibility
- Search input has associated label (visible or aria-label)
- Tag chips have aria-pressed="true/false" to indicate selection
- Pagination buttons have aria-label ("Next page", "Previous page")
- Focus ring visible on all interactive elements
- Result count announced via aria-live region when results update
- Empty state has role="status" and aria-live="polite"
- Keyboard navigation: Tab through search → tags → cards → pagination

## Acceptance from US-018
### AC-01: Full-text search across all published posts
**Given** a reader is on the blog list page
**When** they enter "authentication" in the search box
**Then** PostgreSQL full-text search returns all published posts containing
that keyword in title or body, ranked by relevance, in the reader's locale

### AC-02: Search respects user's locale preference
**Given** a reader with locale=vi is searching
**When** they search for a keyword
**Then** results are filtered to Vietnamese posts first, with English
fallbacks if fewer than 10 results found

### AC-03: Filter by tags
**Given** a blog list page showing 20 posts with various tags
**When** the reader clicks the "authentication" tag
**Then** the page filters to show only posts tagged with "authentication",
and the URL updates to reflect the filter (?tag=authentication)

### AC-04: Multiple tag filtering (AND)
**Given** a page showing tag filter chips
**When** the reader selects "authentication" AND "oauth"
**Then** results show only posts with BOTH tags (intersection, not union)

### AC-05: Search and filter combined
**Given** search and tag filters are both active
**When** the page loads
**Then** results match the keyword AND have all selected tags,
and pagination shows total matching results
