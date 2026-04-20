# Design Notes: US-018 — Search and Filter Blog Posts

---

## Expected Gestures & Interactions

### Desktop
- **Type in search box**: trigger search after 300ms delay, show skeleton loaders
- **Click tag chip**: toggle selection, re-query results
- **Click "Clear all filters"**: reset all tags, show all results
- **Click PostCard**: navigate to `/blog/{locale}/{slug}`
- **Click tag on card**: scroll to filter section, add that tag to filter
- **Click "Previous" / "Next"**: scroll to top (smooth), load new page
- **Click page number**: jump to specific page
- **Mouse hover over card**: subtle shadow lift, cursor pointer
- **Hover over tag chip**: color shift (visual feedback for button state)

### Mobile
- **Tap search box**: focus, show soft keyboard, debounce on typing
- **Swipe on tag row**: horizontal scroll (if tags overflow)
- **Tap tag chip**: select, re-query (results load below)
- **Tap "Clear filters"**: reset filters
- **Tap PostCard**: navigate to detail page
- **Tap tag on card**: jump to filter row (or re-query with tag)
- **Tap "Prev/Next"**: scroll to top, load new page
- **Scroll down to pagination**: natural scroll flow

---

## Animations & Transitions

### Search Debounce
- User types character
- 300ms wait (no visual feedback yet)
- Results area fades to 50% opacity, skeleton loaders appear (200ms fade-in)
- After search returns: skeleton fades out, real cards fade in (200ms)

### Tag Selection
- Click chip: color change 100ms (gray → primary blue)
- Small scale animation: 50ms (0.98 → 1.0)
- Results re-query: skeleton loaders appear

### Card Appearance
- Each card fades in: 200ms
- Staggered: first card 0ms, second 50ms, third 100ms, etc. (max 200ms stagger)
- Hover state: shadow transition 100ms ease-out

### Pagination Transition
- Click "Next": scroll to top (300ms smooth scroll)
- Results fade out (100ms)
- Skeleton loaders fade in (200ms)
- New cards fade in (200ms)
- Full transition: ~500ms

### Filter Changes
- Tag chip selection: instant visual feedback (100ms)
- Results update: 200ms fade transition
- Empty state (if no matches): 300ms slide-up

---

## Micro-interactions

### Search Input
- Focus: border color change to primary blue (100ms)
- Clear (×) button appears on input (instant)
- Placeholder text disappears on focus

### Tag Chips
- Idle: gray background
- Hover: slightly darker gray
- Active (selected): primary blue background, white text
- Click: snap to active state, no gradual fade
- Disabled appearance (if tag is unavailable): opacity 50%, cursor not-allowed

### PostCard
- Idle: subtle shadow (elevation 1)
- Hover: shadow-lg, cursor pointer (100ms transition)
- Click: active state 50ms (scale 0.98)

### Skeleton Loaders
- Each skeleton: pulse animation (2s cycle)
- Opacity: 1.0 → 0.5 → 1.0
- Replace with card: fade-out skeleton (200ms), fade-in card (200ms)

### Pagination Buttons
- Idle: text primary blue
- Hover: text slightly darker (100ms)
- Disabled: opacity 50%, cursor not-allowed (no hover effect)

---

## Edge Cases & Error Handling

### Network & Performance
- **Slow search** (takes > 3s):
  - Show skeleton loaders continuously
  - Add "Cancel search" button
  - Timeout after 10s: show error "Search timed out. Please try again."

- **Offline**:
  - Disable search input
  - Show banner: "You are offline. Search is unavailable."
  - Cached results: show last search results (with "offline" badge)

- **Search term with special characters**:
  - Show warning: "Search doesn't support special characters like *, +, etc."
  - Offer to remove them: "Did you mean: authentication?"
  - Fall back to simple LIKE search

### Content Edge Cases
- **Very long search query** (> 100 chars):
  - Truncate input at max length
  - Show character counter: "Query too long"

- **Special characters in tags**:
  - Display correctly (e.g., "C++", "Node.js")
  - Handle in filter URL: properly encoded

- **Emoji in title/body**:
  - Display correctly in card excerpt
  - No corruption or mojibake

- **Very long card title** (> 80 chars):
  - Truncate with ellipsis
  - Full title visible on hover (tooltip optional)

- **No posts ever created**:
  - Show empty state: "No posts yet. Check back soon!"
  - Hide pagination and filters

### Pagination Edge Cases
- **User on page 3, performs new search**:
  - Reset to page 1
  - Show notification: "Search reset to page 1"

- **Results change mid-pagination** (e.g., new post published):
  - Show disclaimer: "More recent posts available"
  - Offer to reload: "View newest results"

- **User clicks "Next" on last page**:
  - Button is disabled (no action)
  - No error message

### Filter Conflicts
- **User selects two tags with no matching posts**:
  - Empty state: "No posts match all selected filters"
  - Suggest: "Try selecting fewer filters"

- **Search returns 0 results, tag is still selected**:
  - Empty state: "No posts match 'keyword' with selected filters"
  - Offer: "Clear filters" button

### Accessibility Issues
- **Screen reader user searching**:
  - Search result count announced via aria-live
  - Each card announced with title, author, date, tags
  - "Page 2 of 5" announced when pagination loads

- **Keyboard-only user**:
  - Tab order: search input → tag chips → cards → pagination buttons
  - All buttons keyboard accessible (Enter, Space)
  - Escape closes any open menus (if applicable)

- **High contrast mode**:
  - All text has 4.5:1 contrast
  - Selected tags visually distinct (not just color)
  - Cards have visible borders

---

## Small Screen Behavior

### Mobile (< 640px)
- **Search bar**: full-width, stays at top (sticky optional)
- **Tag row**: horizontal scroll (shows 3-4 tags, scroll to see more)
  - Use `overflow-x-auto` with scroll-snap
- **Result summary**: "25 posts" (smaller font, 12px)
- **Cards**: single column, full-width (minus padding)
  - Image (if present): full-width, constrained height
- **Pagination**: "Prev" / "Next" buttons only (no page numbers)
  - Show "Page 2 of 5" above buttons (smaller text)

### Tablet (640px - 1024px)
- **Search bar**: max-width 500px (centered or left-aligned)
- **Tag row**: can start wrapping naturally
- **Cards**: 2-column grid (grid-cols-2)
- **Pagination**: show page numbers if total pages < 10

### Desktop (> 1024px)
- **Search bar**: max-width 600px, large
- **Tag row**: full-width, wraps naturally
- **Cards**: 3-column grid (grid-cols-3)
- **Pagination**: full controls (prev/next, page numbers, page info)
- **Sidebar** (optional): filters on left, results on right

---

## Empty States

| Scenario | Message | Action |
|----------|---------|--------|
| No posts exist | "No posts yet. Check back soon!" | N/A |
| Search no matches | "No posts match your search" | "Clear search" button |
| Filter no matches | "No posts with selected filters" | "Clear filters" button |
| Search + Filter no matches | "No posts match 'keyword' with selected filters" | "Clear filters" / "Clear search" buttons |
| Loading (skeleton) | (show 5-6 skeleton cards) | (loading state) |

---

## Loading States

### Initial Page Load
- Skeleton cards: 5-6 placeholder bars
- Fade-in duration: 200ms
- Duration: 1-3s (depends on database query)

### Search Debounce
- User types, 300ms wait (no visual change)
- After 300ms: skeleton loaders appear

### Pagination
- Smooth scroll to top: 300ms
- Skeleton loaders: 200ms fade-in
- New results: 200ms fade-in

### Filter Application
- Skeleton loaders: 200ms fade-in
- Results: 200ms fade-in

---

## Color States

| Component | Idle | Hover | Active | Disabled |
|-----------|------|-------|--------|----------|
| Search input | white bg, gray border | white bg, blue border | white bg, blue border | gray bg, opacity 50% |
| Tag chip (unselected) | gray bg, text muted | darker gray | select (blue) | opacity 50% |
| Tag chip (selected) | blue bg, white text | darker blue | (active state) | opacity 50% |
| "Clear filters" link | blue text | darker blue | — | N/A |
| PostCard | white bg, subtle shadow | white bg, shadow-lg | scale(0.98) | N/A |
| Pagination button | blue text | darker blue | — | opacity 50% |

---

## Focus Management

### Search Input Flow
1. User tabs to search input, focus ring appears
2. Type and tab out
3. Results load, focus can move to first card (optional)

### Tag Selection Flow
1. User tabs through tag chips
2. Chip has focus ring (visible outline)
3. User presses Space or Enter to select
4. Chip remains visually selected (and focused)

### Card Navigation
1. User tabs through cards
2. Focus ring on card container
3. User can press Enter to navigate to detail page

### Pagination
1. User tabs to "Previous" or "Next"
2. Click/press Enter: page loads, focus returns to top (or can move to first card)

---

## Toast/Banner Notifications

| Type | Message | Duration | Position |
|------|---------|----------|----------|
| Search timeout | "Search timed out. Please try again." | 5s | top-center |
| Offline | "You are offline. Search unavailable." | persistent | top-banner |
| Filter reset | "Filters cleared. Showing all posts." | 3s | bottom-right |
| New posts | "More recent posts available. Reload?" | persistent | top-banner, with reload button |

---

## URL Design

```
GET /blog                              # default
GET /blog?q=authentication             # search query
GET /blog?tag=oauth                    # single tag
GET /blog?tag=oauth,jwt                # multiple tags (comma-separated)
GET /blog?q=auth&tag=oauth             # search + tags
GET /blog?page=2                       # pagination
GET /blog?page=2&q=auth&tag=oauth     # all combined
```

Query params:
- `q` = search keyword (URLencoded)
- `tag` = comma-separated tag names
- `page` = current page (1-indexed)

---

## SEO Considerations

- Page title includes search query: "Blog — Posts about authentication"
- Meta description: "Search blog posts about authentication"
- Canonical URL: `/blog` (ignore search params)
- No indexing of search results (add `<meta name="robots" content="noindex">` if desired)

---

## Performance Targets

- Search debounce: 300ms (feel responsive)
- Skeleton fade-in: 200ms
- Card fade-in: 200ms per card (staggered)
- Page scroll: 300ms smooth scroll
- Total search + render: < 2s on 4G connection

---

## Related Patterns

- Similar search patterns found in:
  - E-commerce product search (Amazon, Shopify)
  - Documentation search (Vercel, GitHub Docs)
  - Social media search (Twitter, LinkedIn)
- Mobile search UI patterns:
  - iOS: search bar at top, horizontal scrolling filters
  - Android Material: search bar, filter chips, card layout

---

## Dependencies

- [ ] PostgreSQL full-text search configured
- [ ] Tag index created on database
- [ ] Locale preference stored in user session
- [ ] Pagination logic in backend (offset/limit)
- [ ] Skeleton loading component
- [ ] Empty state illustrations (optional)
- [ ] Toast notification system
