# Spec: US-019 — Manage Blog Post Tags and SEO Metadata

**Platform**: Web (Remix + Tailwind)  
**Last Updated**: 2026-04-20  
**Status**: READY FOR IMPLEMENTATION

---

## Color Tokens

| Element | Light Mode | Dark Mode |
|---------|-----------|----------|
| Primary (text, links) | `--color-brand-primary` (#2563EB) | `--color-brand-primary` (#2563EB) |
| Background | `--color-background` (#FFFFFF) | `--color-background` (#0F172A) |
| Surface (section bg) | `--color-surface` (#F8FAFC) | `--color-surface` (#1E293B) |
| Body text | `--color-text` (#0F172A) | `--color-text` (#F1F5F9) |
| Muted text | `--color-text-muted` (#64748B) | `--color-text-muted` (#94A3B8) |
| Border | `--color-border` (#E2E8F0) | `--color-border` (#334155) |
| Warning (char limit) | `--color-warning` (#D97706) | `--color-warning` (#D97706) |
| Error | `--color-error` (#DC2626) | `--color-error` (#DC2626) |

---

## Typography

| Element | Font Family | Size | Weight | Line Height |
|---------|------------|------|--------|-------------|
| Section heading | Inter, system-ui, sans-serif | 18px | 600 | 1.4 |
| Field label | Inter, system-ui, sans-serif | 14px | 500 | 1.4 |
| Helper text | Inter, system-ui, sans-serif | 12px | 400 | 1.4 |
| Input text | Inter, system-ui, sans-serif | 16px | 400 | 1.6 |
| Character counter | Inter, system-ui, sans-serif | 12px | 400 | 1.4 |
| Tag chip text | Inter, system-ui, sans-serif | 13px | 500 | 1.4 |
| Preview text (SEO) | Inter, system-ui, sans-serif | 12px | 400 | 1.5 |
| Preview code (meta tag) | JetBrains Mono, monospace | 11px | 400 | 1.4 |

---

## Spacing

All measurements use Tailwind spacing scale: `4 / 8 / 12 / 16 / 24 / 32 / 48 / 64px`

| Component | Padding | Margin | Gap |
|-----------|---------|--------|-----|
| Section container | 24px (all) | 0 0 24px | — |
| Section heading | — | 0 0 16px | — |
| Form field | — | 0 0 12px | — |
| Label to input | — | 0 0 8px | — |
| Input to helper text | — | 4px top | — |
| Tag chips | 8px (vert) / 12px (horiz) | 4px | 8px |
| Character counter | — | 4px top | — |
| SEO preview section | 16px (all) | 24px top | — |
| Preview card | — | 16px bottom | — |

---

## Component Inventory

### 1. Tags Section Header
- Label: "Tags (optional, max 10)"
- Font: sans-serif, 18px, bold
- Color: `--color-text`

### 2. Tag Input (with Autocomplete)
- Type: text input with autocomplete dropdown
- Placeholder: "Start typing to search tags or add new..."
- Label: associated via `<label for>`
- Focus state: blue border, shadow subtle
- Clear button: show if input has text (×)
- Debounce autocomplete: 200ms
- Max suggestions visible: 5 (scrollable if more)

### 3. Autocomplete Dropdown
- Position: below input
- Background: `--color-surface`
- Border: `--color-border`
- Radius: 8px
- Items: numbered list of matching tags
- Each item:
  - Text: tag name
  - Hover: bg highlight `--color-surface` slightly darker
  - Click: add tag, clear input, close dropdown
  - Keyboard: arrow keys navigate, Enter selects
- Visible: on focus or typing (min 2 chars to show)
- role="listbox", suggestions have role="option"

### 4. Selected Tags (Chips)
- Display: horizontal row of removable chips below input
- Each chip:
  - Background: light primary color (10% opacity)
  - Text: primary color
  - Remove button: X icon (right side)
  - Hover: background darker
  - Click X: remove chip, update counter
  - aria-label: "Remove tag: authentication"
- Counter: "X / 10 tags"
  - Position: right side
  - Font: 12px muted
  - Color: `--color-text-muted`
- Error state (if > 10): show "Maximum 10 tags allowed" below

### 5. Meta Description Section Header
- Label: "Meta Description (optional)"
- Font: sans-serif, 18px, bold
- Helper text: "Shown in search results and social media"
  - Font: 12px, muted

### 6. Meta Description Textarea
- Type: textarea input
- Max length: 160 characters
- Placeholder: "Write a concise description (1-2 sentences)..."
- Label: associated via `<label for>`
- Resize: vertical only (allow user to resize height)
- Focus state: blue border, shadow subtle
- Rows: 3 (approximate height)

### 7. Character Counter
- Text: "X / 160 characters"
- Position: right side, below textarea
- Font: 12px
- Color: `--color-text-muted` (normal)
- Color: `--color-warning` (#D97706) when ≥ 150 chars
- Animation: subtle background highlight when exceeds threshold
- aria-live: polite (announces to screen readers)
- aria-atomic: true (announce full counter, not just changes)

### 8. SEO Preview Section
- Header: "How this will appear"
- Two subsections: Google Search + Social Media

#### Google Search Preview
- Display mockup of search engine result
- Elements:
  - Page URL: green text, `color: #0b8860` (or use --color-success)
    - Format: `blog.example.com > en > my-first-post`
  - Title: blue link format, primary color
    - Font: 18px, bold
    - Truncate at ~60 chars (match SERP behavior)
  - Meta description: text gray, `--color-text-muted`
    - Font: 13px
    - Truncate at ~155 chars
    - Shows first 155 chars of textarea
  - Border: light `--color-border`
  - Background: white / dark surface

#### Social Media Preview (Open Graph)
- Display mockup of Facebook/Twitter card
- Elements:
  - Thumbnail area: gray placeholder (16:9 aspect ratio, optional)
    - Text: "Preview image (og:image)"
    - Dimensions: ~200px × 112px
  - Title: bold text, primary color (20px)
    - Truncate at ~50 chars
  - Description: body text (13px)
    - Truncate at ~60 chars
  - URL: muted text (12px)
- Background: white / dark surface
- Border: light `--color-border`

### 9. Validation Messages
- **Tag limit exceeded**: "Maximum 10 tags allowed"
  - Position: below tag chips
  - Color: `--color-error`
  - Font: 12px
  - aria-describedby: associated with tag input

- **Meta too long**: (warning, not error, user can submit)
  - Position: right side of counter
  - Color: `--color-warning`
  - Font: 12px
  - Message: "Consider shortening (150+ chars)"

---

## Interaction Notes

### Tag Autocomplete Flow
1. User focuses tag input
2. User types "auth" (2+ chars)
3. Debounce 200ms
4. Show suggestions: "authentication", "authorization", "auth"
5. User clicks suggestion or presses Enter
6. Tag added as chip, input clears
7. Focus returns to input for next tag
8. Counter updates: "1 / 10 tags"
9. User adds more tags (up to 10 allowed)
10. If 11th tag attempted: show error "Maximum 10 tags allowed"

### Remove Tag Flow
1. User clicks × button on tag chip
2. Chip disappears (fade-out 100ms)
3. Counter updates: "1 / 10" → "0 / 10"
4. Input still focused (can add more tags)

### Meta Description Typing
1. User focuses textarea
2. Helper text visible below: "Shown in search results and social media"
3. User types content
4. Character counter updates in real-time: "0 / 160" → "25 / 160"
5. At 150 chars: counter color changes to warning (#D97706)
6. Background highlight flashes (subtle)
7. aria-live region announces: "152 / 160 characters - approaching limit"
8. User can continue (backend validates max 160 on submit)

### Preview Updates
1. As user types title (from post form):
   - Google preview title updates (truncates at ~60 chars)
   - Social preview title updates (truncates at ~50 chars)
2. As user types meta description:
   - Google preview description updates (truncates at ~155 chars)
   - Social preview description updates (truncates at ~60 chars)
3. Updates are debounced 300ms (no jank)
4. Preview always reflects what will be shown (real-time feedback)

### Auto-default Meta Description
- If user leaves meta description empty:
  - Show hint: "Auto-generated: [first 160 chars of post body]"
  - Auto-gen will use post body excerpt on publish
  - User can click hint to populate (optional)

### Empty Tag List / New Author
- If no existing tags in database:
  - Autocomplete shows: "No matching tags — type to create new"
  - Allow user to create new tags freely (no restriction)
  - New tags appear in dropdown for other authors

---

## States & Edge Cases

### Tag States
1. **No tags**: input empty, counter shows "0 / 10"
2. **Tags added**: chips visible, counter shows "X / 10"
3. **At max (10 tags)**: input disabled/shows error if user tries to add 11th
4. **Error (> 10)**: red error message, input highlighted in red
5. **After remove**: counter decrements, input enabled if was disabled

### Meta Description States
1. **Empty**: counter "0 / 160", helper text visible
2. **Normal** (< 150 chars): counter muted, normal text color
3. **Warning** (150-160 chars): counter warning color (#D97706), background glow
4. **Over limit** (> 160): user cannot submit (backend validates), show error

### Preview States
1. **Default**: shows placeholder/empty state
2. **With content**: live-updates as user types title/description
3. **Content truncated**: preview shows "..." at truncation point
4. **Mobile preview**: same layout, responsive sizing

### Autocomplete States
1. **Closed**: input empty, no dropdown
2. **Opening**: user types 2+ chars, suggestions appear (fade-in 150ms)
3. **Filtering**: suggestions update as user continues typing (debounce 200ms)
4. **Selecting**: user clicks suggestion, closes dropdown, adds chip
5. **No matches**: show "No matching tags" message
6. **Empty database**: show "Type to create new tag"

### Validation States
1. **Valid**: no error messages, input borders normal
2. **Tag limit exceeded**: red error message, prevent adding 11th tag
3. **Meta over limit** (submitted): red error message below counter
4. **All valid**: allow form submission

---

## Responsive Breakpoints

| Breakpoint | Behavior |
|-----------|----------|
| < md (640px) | Stack sections vertically, preview cards below, single-column layout |
| md+ (768px) | Preview cards side-by-side if space, responsive spacing |
| lg+ (1024px) | Preview cards visible alongside input (optional: side-by-side layout) |

---

## Component References

- Input styles: text input with border, focus ring
- Textarea styles: standard, resizable
- Button styles: primary (blue), secondary (white + border)
- Chip styles: custom component with remove button
- Autocomplete dropdown: custom component with role="listbox"

---

## Animations & Transitions

### Tag Chip Removal
```css
@keyframes fadeOut {
  from { opacity: 1; transform: translateX(0); }
  to { opacity: 0; transform: translateX(10px); }
}
.chip--removing { animation: fadeOut 0.2s ease-out; }
```

### Autocomplete Dropdown
```css
@keyframes slideDown {
  from { transform: translateY(-10px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
.dropdown { animation: slideDown 0.15s ease-out; }
```

### Character Counter Warning
```css
@keyframes counterGlow {
  0% { background-color: transparent; }
  50% { background-color: rgba(217, 119, 6, 0.1); }
  100% { background-color: transparent; }
}
.counter--warning { animation: counterGlow 0.5s ease-in-out; }
```

### Input Focus
- Border color: `--color-brand-primary` (100ms)
- Box shadow: subtle blue glow (100ms)

---

## ARIA & Accessibility

```html
<!-- Tags section -->
<fieldset>
  <legend>Tags (optional, max 10)</legend>
  <label for="tag-input">Add tags</label>
  <input id="tag-input" type="text" 
         aria-describedby="tag-hint"
         aria-label="Add tags" />
  <p id="tag-hint">Search or type to add tags</p>
  
  <!-- Autocomplete dropdown -->
  <ul role="listbox" aria-label="Tag suggestions">
    <li role="option">authentication</li>
    <li role="option">authorization</li>
  </ul>
  
  <!-- Error if > 10 tags -->
  <div role="alert" aria-live="assertive">
    Maximum 10 tags allowed
  </div>
  
  <!-- Tag counter -->
  <span aria-live="polite" aria-atomic="true">
    2 / 10 tags
  </span>
</fieldset>

<!-- Meta description section -->
<fieldset>
  <legend>Meta Description (optional)</legend>
  <label for="meta-desc">Meta description</label>
  <textarea id="meta-desc" aria-describedby="meta-hint" />
  <p id="meta-hint">Shown in search results and social media</p>
  
  <!-- Character counter -->
  <div aria-live="polite" aria-atomic="true">
    45 / 160 characters
  </div>
</fieldset>

<!-- Preview sections -->
<section aria-label="Search engine preview">
  <h3>How this will appear in Google</h3>
  <!-- preview content -->
</section>

<section aria-label="Social media preview">
  <h3>How this will appear when shared</h3>
  <!-- preview content -->
</section>
```

---

## URL & SEO Meta Tags (Generated)

```html
<!-- In <head> when post is published -->
<meta name="description" content="[meta description or auto-gen]" />
<meta property="og:title" content="[post title]" />
<meta property="og:description" content="[meta description or auto-gen]" />
<meta property="og:image" content="[if post has featured image]" />
<meta property="og:type" content="article" />
<meta property="og:url" content="[canonical post URL]" />
<meta property="og:locale" content="en_US" />
<meta property="og:locale:alternate" content="vi_VN" />
<link rel="canonical" href="[post URL]" />
<link rel="alternate" hreflang="en" href="[en post URL]" />
<link rel="alternate" hreflang="vi" href="[vi post URL]" />
```

---

## Database Schema

```sql
-- posts table
posts (
  id uuid,
  author_id uuid,
  title varchar,
  slug varchar,
  body text,
  tags text[] DEFAULT '{}',  -- array of tag names
  meta_description varchar(160),
  published_at timestamp,
  created_at timestamp,
  updated_at timestamp
);

-- optional: separate tags table for autocomplete suggestions
tags (
  id uuid,
  name varchar UNIQUE,
  usage_count int DEFAULT 0,
  created_at timestamp
);
```

---

## Related Tasks

- TASK-019: Implement tag autocomplete API
- TASK-020: Implement tag input component
- TASK-021: Implement SEO preview component
- TASK-022: Add meta description validation

---

## Implementation Notes for Frontend Agent

- Tag input: use Combobox pattern (WAI-ARIA)
- Autocomplete debounce: 200ms, cache results
- Character counter: real-time update, no debounce
- Preview: debounce 300ms to avoid excessive updates
- SEO preview: match real SERP/social card truncation lengths
- Form integration: tag array and meta_description fields
- Validation: backend enforces max 160 chars, max 10 tags
- Auto-generation: if meta empty, use post.body.slice(0, 160)
- Tag fetch: GET `/api/tags` or debounced GET `/api/tags/suggest?q=...`
- Keyboard nav: Escape closes dropdown, Enter selects suggestion
- Focus management: focus input after tag added or removed
