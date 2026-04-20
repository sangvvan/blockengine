# TASK-017 — Blog Search and Tag Filter UI

## Metadata
id          : TASK-017
traces_to   : US-018
assigned_to : Frontend Agent
estimate    : 5 hours
status      : pending
created_at  : 2026-04-20

## Description
Build the search and tag filtering UI with real-time search input, tag filter chips, and pagination with proper URL state management.

## llm_execution
**target** : local
**model_hint** : google/gemma-4
**complexity** : low
**reason** : Standard Remix loader with URL search params; no complex client state
**context_size** : 4K

## Subtasks
- [ ] Update app/routes/blog/_index.tsx loader:
  - Extract search params: ?q={query}&tag={tag1,tag2}&page={n}&locale={locale}
  - Call backend searchPosts() with parsed params
  - Return: {posts, total, hasMore, query, selectedTags}
- [ ] Add search input component to /blog:
  - TextInput with placeholder "Search posts..."
  - On input change: update URL search params, debounce 300ms
  - Show 'x' clear button when query present
  - Focus state: show recent searches or popular tags
- [ ] Create app/components/blog/TagFilter.tsx:
  - Display available tags as chips/pills
  - On click: toggle tag selection
  - Visual feedback: selected tags highlighted (bg-blue-600, white text)
  - Multiple tag selection: show all selected tags in URL query
  - Behavior: AND logic (intersection)
- [ ] Implement pagination:
  - Show current page (e.g., "Page 2 of 5")
  - Previous/Next buttons
  - Jump to page input (optional)
  - URL: ?page={n} appended to existing query
- [ ] Add "no results" state:
  - Message: "No posts found matching '{query}'"
  - Suggestion: "Try different keywords or browse all posts"
  - Button: "Clear filters and start over"
- [ ] Responsive design:
  - Mobile: stack search and tags vertically, full-width input
  - Desktop: search on top row, tags below in wrapped layout
  - Pagination: centered at bottom
- [ ] Performance:
  - Debounce search input by 300ms before URL update
  - Pagination doesn't re-fetch if on same page

## Definition of Done
- [ ] Search input updates URL params; no full page reload
- [ ] Tag chips toggle correctly; URL reflects all selections
- [ ] Pagination works: page param persists with query and tags
- [ ] No hardcoded locale; always from URL or user context
- [ ] Mobile view: tags wrap, search input full-width
- [ ] Desktop view: tags inline, search prominent
- [ ] Empty query returns all published posts (paginated)
- [ ] Loading skeleton or spinner shown while fetching
- [ ] E2E test: user searches → selects tags → next page → results correct
