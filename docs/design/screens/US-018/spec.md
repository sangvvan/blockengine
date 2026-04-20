# Spec: US-018 — Search and Filter Blog Posts

**Platform**: Web (Remix + Tailwind)  
**Last Updated**: 2026-04-20  
**Status**: READY FOR IMPLEMENTATION

---

## Color Tokens

| Element | Light Mode | Dark Mode |
|---------|-----------|----------|
| Primary (text, links) | `--color-brand-primary` (#2563EB) | `--color-brand-primary` (#2563EB) |
| Accent (selected tag) | `--color-brand-accent` (#7C3AED) | `--color-brand-accent` (#7C3AED) |
| Background | `--color-background` (#FFFFFF) | `--color-background` (#0F172A) |
| Surface (cards) | `--color-surface` (#F8FAFC) | `--color-surface` (#1E293B) |
| Body text | `--color-text` (#0F172A) | `--color-text` (#F1F5F9) |
| Muted text | `--color-text-muted` (#64748B) | `--color-text-muted` (#94A3B8) |
| Border | `--color-border` (#E2E8F0) | `--color-border` (#334155) |
| Locale EN badge | `--color-locale-en` (#2563EB) | `--color-locale-en` (#2563EB) |
| Locale VI badge | `--color-locale-vi` (#EF4444) | `--color-locale-vi` (#EF4444) |

---

## Typography

| Element | Font Family | Size | Weight | Line Height |
|---------|------------|------|--------|-------------|
| Page title | Lora, Georgia, serif | 30-36px | 700 | 1.3 |
| Card title | Lora, Georgia, serif | 20px | 600 | 1.3 |
| Search label | Inter, system-ui, sans-serif | 14px | 500 | 1.4 |
| Search input text | Inter, system-ui, sans-serif | 16px | 400 | 1.6 |
| Tag chip text | Inter, system-ui, sans-serif | 13px | 500 | 1.4 |
| Card meta (date, author) | Inter, system-ui, sans-serif | 13px | 400 | 1.4 |
| Card tags | Inter, system-ui, sans-serif | 12px | 400 | 1.4 |
| Empty state message | Inter, system-ui, sans-serif | 16px | 400 | 1.5 |
| Pagination text | Inter, system-ui, sans-serif | 14px | 400 | 1.4 |

---

## Spacing

All measurements use Tailwind spacing scale: `4 / 8 / 12 / 16 / 24 / 32 / 48 / 64px`

| Component | Padding | Margin | Gap |
|-----------|---------|--------|-----|
| Page container | 24px (horizontal), 32px (vertical) | 0 | — |
| Search bar | 16px (all) | 0 0 24px | — |
| Tag filter row | 0 | 0 0 24px | 8px |
| Result grid | 0 | 0 | 24px (grid gap) |
| PostCard | 16px | 0 | — |
| Card inner sections | — | 0 0 12px | — |
| Pagination | 0 | 24px top | 12px |
| Empty state | 48px (all) | center | — |

---

## Component Inventory

### 1. Search Input
- Label: "Search blog posts" (visible, associated via `<label for>`)
- Type: text input, large size
- Placeholder: "Search by keyword, author, tag..."
- Max width: 600px (on large screens)
- Icon: magnifying glass (left of input, decorative)
- Debounce: 300ms (wait before executing query)
- Clear button: show if input has text (×)
- Focus state: border `--color-brand-primary`, shadow subtle
- aria-describedby: hint text "Search is powered by PostgreSQL full-text search"

### 2. Tag Filter Row
- Label: "Filter by tags" (optional, can show inline)
- Horizontal scrollable on mobile (< md breakpoint)
- Horizontal layout on desktop
- Content: tag chips (all available tags as selectable options)
- Each tag chip:
  - Unselected: gray bg (`--color-surface`), text muted, border light
  - Selected: primary color bg (`--color-brand-primary`), text white
  - Hover: slightly darker (both states)
  - Click: toggle selected state
  - aria-pressed="true/false"
- "Clear all filters" link: appear when any tag selected
  - Text: `--color-brand-primary`
  - Click: reset all tag selections, reload results
  - Keyboard accessible

### 3. Result Summary
- Text: "25 posts found" or "No results" (if zero)
- Position: above result grid
- Color: `--color-text-muted`
- Font: 13px sans-serif
- Updated via aria-live region for screen readers

### 4. PostCard Component (from design system)
- Card container: `--color-surface`, radius 8px, shadow subtle
- Sections within card:
  - **Locale Badge** (top right): EN blue or VI red
    - Component: `LocaleBadge`
  - **Title**: serif, 20px, bold, link to `/blog/{locale}/{slug}`
  - **Author Info** (below title):
    - Avatar: 24px circle
    - Author name: linked to author profile (optional)
  - **Publish date**: "Published Apr 20, 2026"
    - Color: `--color-text-muted`
  - **Read time estimate**: "5 min read" (calculated from body length)
  - **Tags**: inline as small pills, clickable to filter
    - Tag pills: `--color-border` bg, text `--color-text-muted`, radius 4px
  - **Excerpt**: truncate at 2 lines (use CSS `line-clamp-2`)
    - Font: serif, 16px
    - Color: `--color-text`
- Card hover state:
  - Shadow lift
  - Background slightly lighter
  - Cursor pointer
  - Duration: 100ms

### 5. Skeleton Loader
- Show 5-6 skeleton card outlines while search executes
- Each skeleton:
  - Gray placeholder bars for title, date, author
  - Pulse animation (subtle opacity change)
  - Fade-out when replaced with real card (200ms)
- aria-label: "Loading posts..."

### 6. Empty State
- Shown when: search returns zero results
- Content:
  - Icon: magnifying glass or empty box (SVG)
  - Message: "No posts match your search"
  - Sub-message: "Try different keywords or clear filters"
  - "Clear search" button: resets search + filters
- Role: status
- aria-live: polite (announces to screen readers)

### 7. Pagination Controls
- Position: below result grid
- Visible if: total results > perPage (e.g., 20)
- Components:
  - "Previous" button: enabled if page > 1
  - Page number display: "Page 1 of 5" or input for mobile?
  - "Next" button: enabled if page < maxPage
  - (Optional) Page number buttons: show 1, 2, 3, ..., 5
- Click behavior: navigate to new page, scroll to top
- aria-label: "Previous page", "Next page"

---

## Interaction Notes

### Search Flow
1. User focuses search input (optional: show search hint)
2. User types keyword (debounce 300ms)
3. After 300ms: execute PostgreSQL full-text search
4. Show skeleton loaders (5-6 cards)
5. Results return:
   - If matches found: show cards, update result summary
   - If no matches: show empty state
6. Result summary updates via aria-live: "25 posts found"
7. User can clear search: click clear (×) button or manual delete

### Tag Filter Flow
1. User clicks unselected tag chip
2. Chip highlights (primary color)
3. URL updates: ?tag=tag1,tag2 (if multiple selected)
4. Results re-query: posts with ALL selected tags (AND logic, not OR)
5. Result summary updates
6. "Clear all filters" link appears
7. Click "Clear all": reset all chips, reload without filters

### Combined Search + Filter Flow
- User types "authentication" in search
- User selects "oauth" tag
- Results: posts matching "authentication" keyword AND tagged with "oauth"
- URL: `/blog?q=authentication&tag=oauth`
- Result summary: "3 posts found"

### Tag Click on Card
- User clicks tag chip on PostCard
- That tag gets selected in filter row
- Page scrolls down to show tag in filter area (or scrolls to top and re-queries)
- Results filter by that tag

### Pagination Flow
1. User on page 1, sees 20 posts
2. User clicks "Next"
3. Page scrolls to top (smooth scroll, 300ms)
4. New results load
5. URL updates: `/blog?page=2`
6. "Previous" button now enabled
7. "Page 2 of 5" displayed

### Locale Preference
- User with locale=vi visits blog list
- Search results show Vietnamese posts first
- English posts shown as fallbacks (labeled "(English)")
- If user selects English locale: search defaults to English posts

### Responsive Behavior (Mobile)
- Search bar: full-width
- Tag row: horizontally scrollable (use scroll snap)
- Cards: single-column stack
- Pagination: simple "Previous / Next" buttons (no page numbers)
- Font sizes: slightly smaller for mobile (not specified here, use Tailwind defaults)

---

## States & Edge Cases

### Search States
1. **Default**: all posts shown, no search/filter active
2. **Searching**: skeleton loaders, empty results area
3. **Results found**: cards displayed, summary shows count
4. **No results**: empty state with icon and message
5. **Search active + filters active**: results match both criteria

### Filter States
1. **No filters**: "Clear all filters" link hidden
2. **Filters selected**: tags highlighted, link visible
3. **Clear filters clicked**: chips reset, results reload

### Pagination States
1. **Page 1**: "Previous" disabled, "Next" enabled (if more pages)
2. **Middle page**: both "Previous" and "Next" enabled
3. **Last page**: "Previous" enabled, "Next" disabled
4. **Only 1 page**: pagination controls hidden

### Edge Cases
- **Search with no filter**: show all matching posts (sorted by relevance)
- **Filter with no search**: show all posts with selected tags
- **Filter + search + no matches**: empty state
- **User searches for special characters** (e.g., "C++"):
  - Database may not support special chars in FTS
  - Show: "Search doesn't support special characters. Try different keywords."
  - Fallback: simple LIKE %keyword% search
- **Very long search query** (> 100 chars): truncate or show warning
- **User on page 3, changes search**: redirect to page 1 (reset pagination)

### Performance Edge Cases
- **Many results** (1000+): pagination required, show loading skeleton
- **Slow network**: show skeleton for 2+ seconds, allow user to cancel search
- **Empty tag list**: show message "No tags available" or hide tag filter entirely

### Accessibility Issues
- **Screen reader user**: all results announced, empty state message clear
- **Keyboard-only**: tab through search → tags → cards → pagination
- **High contrast**: cards remain distinct, text has 4.5:1 contrast
- **Zoom at 200%**: layout still readable, no horizontal scroll

---

## Responsive Breakpoints

| Breakpoint | Behavior |
|-----------|----------|
| < sm (640px) | Single-column cards, horizontal-scroll tag row, "Prev/Next" pagination |
| sm+ (640px) | Single-column, tag row may wrap, pagination unchanged |
| md+ (768px) | Potential 2-column grid, tag row wraps naturally |
| lg+ (1024px) | 3-column grid, tag row full-width, page numbers in pagination |

---

## Component References

- `LocaleBadge` (EN blue, VI red)
- `PostCard` (from design system)
- Button styles: primary (blue for clear), secondary (white + border)
- Input focus: blue ring, 2px

---

## Animations & Transitions

### Skeleton Loader
```css
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
.skeleton { animation: pulse 2s ease-in-out infinite; }
```

### Card Fade-in
```css
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
.card { animation: fadeIn 0.2s ease-out; }
```

### Tag Chip Selection
- Color transition: 100ms (highlight on select)
- Scale: tiny scale-up on click (scale 0.98 → 1.0, 50ms)

### Page Scroll
- Smooth scroll to top on pagination: 300ms

---

## ARIA & Accessibility

```html
<!-- Search input -->
<label for="search">Search blog posts</label>
<input id="search" type="search" 
       aria-describedby="search-hint"
       placeholder="Search by keyword..." />
<p id="search-hint">Powered by PostgreSQL full-text search</p>

<!-- Result summary -->
<div role="status" aria-live="polite" aria-atomic="true">
  25 posts found
</div>

<!-- Tag filter row -->
<nav aria-label="Filter by tags">
  <button role="button" aria-pressed="false">authentication</button>
  <button role="button" aria-pressed="true">oauth</button>
</nav>

<!-- Empty state -->
<div role="status" aria-live="polite">
  <p>No posts match your search</p>
</div>

<!-- Pagination -->
<nav aria-label="Results pagination">
  <button aria-label="Previous page" disabled>Prev</button>
  <span aria-current="page">Page 1 of 5</span>
  <button aria-label="Next page">Next</button>
</nav>

<!-- Skeleton loader -->
<div role="status" aria-label="Loading posts...">
  <!-- 5-6 skeleton cards -->
</div>
```

---

## URL Query Parameters

```
/blog                          # default, all posts
/blog?q=authentication        # search query
/blog?tag=oauth               # single tag filter
/blog?tag=oauth,jwt           # multiple tags (AND logic)
/blog?q=authentication&tag=oauth  # search + filter
/blog?page=2                  # pagination (page 2, 20 results per page)
/blog?locale=vi               # locale preference (user setting)
```

---

## Database Queries

### Full-text Search
- PostgreSQL `to_tsvector()` on title + body
- Weighted by relevance (title matches > body matches)
- Filter by locale preference (VI posts first if user locale=vi)

### Tag Filter (AND logic)
- SQL: `WHERE tags @> ARRAY[?::text]` (if tags stored as array)
- Or: `WHERE post_id IN (SELECT post_id FROM tags WHERE tag_name IN (?, ?))`
- Results: intersection of all tag sets

### Combine Search + Filter
```sql
SELECT * FROM posts
WHERE posted_search @@ query
  AND tags @> ARRAY[?]
ORDER BY rank DESC, published_at DESC
LIMIT 20 OFFSET (page - 1) * 20
```

---

## Related Tasks

- TASK-018: Implement search endpoint with full-text search
- TASK-019: Implement tag filter API
- TASK-020: Create PostCard list UI
- TASK-021: Add pagination controls

---

## Implementation Notes for Frontend Agent

- Remix loader: fetch posts with search + filter params
- Debounce search input: 300ms before triggering fetch
- Skeleton loader: show while loading, fade out when results appear
- Result summary: use aria-live region for screen reader updates
- Pagination: smooth scroll to top on page change
- Tag filter: sync with URL query params (URLSearchParams)
- Empty state: show only when results are truly empty (not during loading)
- Responsive grid: use Tailwind grid classes (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
- SEO: page has meta() export, title includes search query
