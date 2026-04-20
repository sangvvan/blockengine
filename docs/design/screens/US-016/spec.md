# Spec: US-016 — Create Blog Post with Metadata

**Platform**: Web (Remix + Tailwind)  
**Last Updated**: 2026-04-20  
**Status**: READY FOR IMPLEMENTATION

---

## Color Tokens

| Element | Light Mode | Dark Mode |
|---------|-----------|----------|
| Primary (inputs, links) | `--color-brand-primary` (#2563EB) | `--color-brand-primary` (#2563EB) |
| CTA (Publish button) | `--color-brand-accent` (#7C3AED) | `--color-brand-accent` (#7C3AED) |
| Background | `--color-background` (#FFFFFF) | `--color-background` (#0F172A) |
| Card/Form surface | `--color-surface` (#F8FAFC) | `--color-surface` (#1E293B) |
| Body text | `--color-text` (#0F172A) | `--color-text` (#F1F5F9) |
| Labels/hints | `--color-text-muted` (#64748B) | `--color-text-muted` (#94A3B8) |
| Input borders | `--color-border` (#E2E8F0) | `--color-border` (#334155) |
| Error messages | `--color-error` (#DC2626) | `--color-error` (#DC2626) |

---

## Typography

| Element | Font Family | Size | Weight | Line Height |
|---------|------------|------|--------|-------------|
| Field labels | Inter, system-ui, sans-serif | 14px | 500 | 1.4 |
| Input text | Inter, system-ui, sans-serif | 16px | 400 | 1.6 |
| Markdown preview (blog body) | Lora, Georgia, serif | 18px | 400 | 1.8 |
| Helper text | Inter, system-ui, sans-serif | 12px | 400 | 1.4 |
| Error text | Inter, system-ui, sans-serif | 12px | 400 | 1.4 |
| Button text | Inter, system-ui, sans-serif | 14px | 600 | 1.4 |

---

## Spacing

All measurements use Tailwind spacing scale: `4 / 8 / 12 / 16 / 24 / 32 / 48 / 64px`

| Component | Padding | Margin | Gap |
|-----------|---------|--------|-----|
| Form container | 32px (all sides) | 0 | — |
| Form sections | — | 24px bottom | — |
| Input fields | 12px (vertical) / 16px (horizontal) | 0 12px top | — |
| Label to input | — | 8px | — |
| Helper text to input | — | 4px top | — |
| Buttons group | — | — | 12px |
| Tag chips | 8px (vertical) / 12px (horizontal) | 4px | 8px |

---

## Component Inventory

### 1. Form Container
- Max width: 56rem (896px, blog content width)
- Background: `--color-surface`
- Rounded: 8px
- Responsive: stack vertically on mobile (< md breakpoint)

### 2. Title Input
- Label: "Post Title" (required)
- Type: text input
- Max length: 100 characters
- Placeholder: "What's your post about?"
- Show char counter: "X / 100"
- Validation: required, show error `"Title is required"`

### 3. Markdown Editor (Body)
- Label: "Content" (required)
- Two-state UI:
  - **Desktop (≥ md)**: side-by-side editor | preview
  - **Mobile (< md)**: tab toggle "Editor / Preview"
- Editor features:
  - Syntax highlighting (code blocks, bold, italic)
  - Char counter: "X characters"
  - Toolbar: **Bold**, *Italic*, `Code`, # Heading, > Quote, - List
- Preview font: serif (Lora), 18px
- Validation: required, show error `"Content is required"`

### 4. Tag Input (with Autocomplete)
- Label: "Tags" (optional)
- Type: autocomplete input + chip list
- Suggestions: appear on focus/typing, filtered by input text
- Selected tags: displayed as removable chips below input
- Max tags: 10 (show error if exceeded)
- Chip dismiss: X button to remove
- Counter: "X / 10 tags"

### 5. Meta Description Input
- Label: "Meta Description" (optional)
- Type: textarea
- Max length: 160 characters
- Placeholder: "Describe your post in 1-2 sentences..."
- Char counter: "X / 160" (turns `--color-warning` #D97706 at ≥ 150 chars)
- Helper text: "Appears in search results and social media"

### 6. Slug Preview
- Label: "URL Slug" (read-only / allow manual override)
- Display format: `/blog/{locale}/{slug}`
- Auto-generated from title (debounce 300ms)
- URL-safe: lowercase, hyphens, no special chars
- Validation on blur: check uniqueness in locale
- Error if not unique: `"Slug already exists. Did you mean: my-post-2?"`

### 7. Locale Badge
- Show current locale: EN or VI
- If multi-locale create, allow selector dropdown
- Component: `LocaleBadge` from design system
  - EN: bg-blue-100 text-blue-800 (#2563EB)
  - VI: bg-red-100 text-red-800 (#EF4444)

### 8. Button Group
- **"Save Draft"**: secondary button (white bg, border, text primary)
  - Action: POST form, set status=draft
  - After submit: show toast "Post saved as draft"
  - Allow continued editing
- **"Publish"**: primary button (violet bg, white text, `--color-brand-accent` #7C3AED)
  - Disabled state: if title or body empty
  - Action: opens confirmation dialog "Publish this post?"
  - After confirm: POST form, set status=published, publish_at=now
  - Show success toast: "Post published"

---

## Interaction Notes

### Title Change → Slug Auto-generation
- Debounce: 300ms
- Trigger: on input change
- Transform: lowercase, remove special chars, replace spaces with hyphens
- Check uniqueness on blur (POST to `/api/check-slug`)

### Tag Autocomplete
- Trigger: focus on input, or typing
- Fetch suggestions: debounce 200ms
- Display: dropdown below input, max 5 suggestions visible
- Selection: click suggestion or press Enter
- Clear input after selection, focus back on input
- Dismiss: Escape key or click outside

### Meta Description Char Counter
- Live update on every keystroke
- Color change: `--color-warning` (#D97706) at ≥ 150 chars
- Visual feedback: background highlight or orange text

### Markdown Preview Toggle (Desktop)
- Tab buttons: "Editor" | "Preview"
- Side-by-side layout: 50/50 split
- Preview renders markdown → HTML (sanitized)
- Preview font: serif (Lora, 18px)

### Save Draft Flow
- Optimistic UI: form updates immediately
- API call: POST `/api/posts/draft`
- Response: created post object with draft status
- Toast: "Post saved as draft" (auto-dismiss 3s)
- Allow continued editing without page reload

### Publish Flow
- Click "Publish" button
- Show modal: "Publish this post?" + body preview
- Buttons: Cancel | Publish
- On Publish:
  - Disable button (show spinner)
  - POST `/api/posts/publish`
  - Redirect to post detail page
  - Show toast: "Post published"

### Unsaved Changes Warning
- On page unload: `beforeunload` event
- Message: "You have unsaved changes. Are you sure you want to leave?"
- Only trigger if form has been modified (dirty state)

### Keyboard Shortcuts
- **Ctrl+Enter** (Cmd+Enter on Mac): trigger Publish action
- **Tab**: move through form fields (logical tab order)

---

## States & Edge Cases

### Loading State
- Form grayed out (opacity 50%)
- Spinner overlay in center
- All interactive elements disabled

### Validation Errors
- Title empty: `"Title is required"` (red text, `--color-error`)
- Body empty: `"Content is required"`
- Slug not unique: `"Slug already exists. Did you mean: ...?"`
- Too many tags: `"Maximum 10 tags allowed"`
- Meta too long: `"Meta description must be ≤ 160 chars"` (if user submits)

### Empty/Long Text Edge Cases
- Very long title (> 100 chars): truncate at limit, prevent further input
- Very long tags (autocomplete with scrollable list)
- Markdown with code blocks: render correctly in preview
- Mobile with long slug: word-wrap in preview area

### Offline State
- Show banner: "You are offline. Changes will sync when connection restored."
- Disable Publish button (Save Draft still works via service worker cache)

---

## Accessibility

### Focus Management
- Focus rings: 2px solid `--color-brand-primary`, offset 2px
- Tab order: title → body → tags → meta → buttons
- All interactive elements must be keyboard accessible

### Labels & ARIA
```html
<label for="title">Post Title</label>
<input id="title" aria-label="Post Title" aria-required="true" />

<label for="tags">Tags</label>
<input id="tags" aria-label="Add tags" aria-describedby="tag-hint" />
<p id="tag-hint">Optional, max 10 tags</p>

<button aria-label="Remove tag: authentication">×</button>

<!-- Markdown editor needs aria-label for screen readers -->
<div aria-label="Markdown editor" role="textbox" contenteditable></div>
```

### Error Messages
- Link to invalid input via `aria-describedby`
- Error text color: `--color-error` (#DC2626)
- Screen reader announces: "Title is required" when error appears

### Character Counter
- Use `aria-live="polite"` on counter element
- Announces update when user types (no constant spam)

### Disabled States
- Publish button disabled: `aria-disabled="true"`, `cursor: not-allowed`, 50% opacity
- Never remove focus outline on disabled button

---

## Responsive Breakpoints

| Breakpoint | Behavior |
|-----------|----------|
| < md (640px) | Single-column form, markdown preview as tab toggle |
| md+ (768px) | Side-by-side markdown editor/preview, tag row may wrap |
| lg+ (1024px) | Full form, max-width 896px centered |

---

## Component References from Design System

- `LocaleBadge`: EN (blue) / VI (red)
- `MarkdownRenderer`: for preview rendering
- Button styles: primary (violet), secondary (white + border)
- Input focus: blue ring, 2px

---

## Related Tasks

- TASK-016: Implement blog post creation form
- TASK-017: Connect tag autocomplete to database
- TASK-018: Implement slug uniqueness check
- TASK-019: Add markdown editor with preview

---

## Implementation Notes for Frontend Agent

- Use Remix loader for initial page data (auth check, locale)
- Form state management: Remix form + client-side `useState` for optimistic updates
- Markdown editor library: suggest `react-markdown` + `remark-gfm`
- Autocomplete: debounce tag suggestions to 200ms, cache results
- Toast notifications: use a lightweight library (e.g., `sonner`)
- Unsaved changes: track dirty state via `useEffect` on form data changes
- SEO: route must have `meta()` export with og:type=article
