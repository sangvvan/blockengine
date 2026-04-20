# Brief for Claude Design: US-016 — Create Blog Post with Metadata

## What to design
A blog post creation and editing interface where authors can write a title and body in Markdown, optionally add tags and a meta description, save as draft, and publish. The form should be clean and distraction-free, with live slug preview showing how the URL will look. Tags should support autocomplete from existing tags. The publish button should only enable when title and body are present.

## Platform
Web — responsive (mobile-first), follows Tailwind conventions, semantic HTML

## Brand tokens
**Primary color**      : #2563EB (electric blue)
**Accent color**       : #7C3AED (violet — for CTAs like Publish)
**Background**         : #FFFFFF (light), #0F172A (dark)
**Surface**            : #F8FAFC (light), #1E293B (dark)
**Text primary**       : #0F172A (light), #F1F5F9 (dark)
**Text muted**         : #64748B (light), #94A3B8 (dark)
**Border**             : #E2E8F0 (light), #334155 (dark)
**Error**              : #DC2626
**Font family (UI)**   : Inter, system-ui, sans-serif
**Font family (body)** : Lora, Georgia, serif (for post preview in markdown editor)
**Spacing scale**      : 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 (rem)
**Radius**             : 4px (small inputs), 8px (cards), 12px (modals)
**Tone**               : Clean, editorial, developer-friendly. Content-first.

## Screens / states to produce
1. **Create post form (default)** — empty form with title input, markdown editor, tag input, meta description field, slug preview, Save Draft and Publish buttons
2. **Edit post form (default)** — pre-filled form with existing post data
3. **Loading state** — form grayed out with spinner overlay while saving
4. **Validation error state** — title/body required, error message under invalid fields
5. **Success confirmation** — brief toast showing "Post created" or "Post updated"
6. **Slug conflict** — error message if chosen slug is not unique in locale, suggestion of alternatives

## Components to include
- Text input for title (max ~100 chars)
- Markdown editor for body (syntax highlighting, preview toggle, char count)
- Tag input with autocomplete suggestions (shows existing tags as suggestions)
- Text input for meta description (max 160 chars, char counter)
- Slug preview (read-only, auto-generated from title, shows locale prefix)
- Button group: "Save Draft" (secondary) and "Publish" (primary, violet accent)
- LocaleBadge showing current locale (EN/VI selector if multi-locale create)
- Confirmation dialog before publishing

## Interactions
- **Title change** → slug auto-generates in real-time (debounce 300ms)
- **Slug field** → allow manual override (if necessary), check uniqueness on blur
- **Tag autocomplete** → show dropdown on focus/typing, click to select, chipify selected tags
- **Meta description** → live character counter (visual feedback at 150+ chars)
- **Markdown preview toggle** → side-by-side editor / preview layout on desktop, tab toggle on mobile
- **Save Draft** → optimistic UI update, show success toast, allow continued editing
- **Publish** → show confirmation dialog ("Publish this post?"), then disable button during submission
- **Keyboard shortcut** → Ctrl+Enter (Cmd+Enter on Mac) to publish (optional)
- **Unsaved changes warning** → "You have unsaved changes" prompt on page unload

## Accessibility
- Focus ring on all inputs (never remove)
- Label on every input associated via `<label for>`
- Markdown editor must have aria-label for screen readers
- Button disabled state must be visually distinct and announced
- Tab order: title → body → tags → meta description → buttons
- Error messages linked to inputs via aria-describedby

## Acceptance from US-016
### AC-01: Author creates post with basic content
**Given** an authenticated author is on the create post page
**When** they enter a title, write body content in Markdown, and click "Create Draft"
**Then** a new post is created with status=draft, locale=en (or their preferred locale),
auto-generated slug from title, and timestamp recorded

### AC-02: Auto-generated slug is unique and URL-safe
**Given** an author creates a post with title "My First Blog Post"
**When** the post is saved
**Then** the slug is set to "my-first-blog-post", is unique within the locale,
and is URL-safe (lowercase, hyphens, no special characters)

### AC-03: Post metadata can be edited before publishing
**Given** a post in draft state
**When** the author edits title, body, or tags
**Then** changes are saved and the post remains unpublished until explicitly published

### AC-05: Author publishes post
**Given** a post in draft status with valid title and body
**When** the author clicks "Publish"
**Then** post status changes to published, published_at timestamp is recorded,
post becomes visible at /blog/{locale}/{slug}, and is indexed for search
