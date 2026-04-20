# Brief for Claude Design: US-019 — Manage Blog Post Tags and SEO Metadata

## What to design
An expanded metadata panel within the blog post create/edit form that allows authors to manage tags and set SEO metadata. The tags field should show a list of selected tag chips, with an autocomplete input that suggests existing tags as the author types. The SEO metadata section includes a custom meta description field with a character counter (max 160), visual feedback when approaching the limit. Both sections should indicate what's required vs. optional. The preview should show how the post will appear in search engine results and social media cards.

## Platform
Web — responsive, follows web conventions

## Brand tokens
**Primary color**      : #2563EB (electric blue)
**Accent color**       : #7C3AED (violet)
**Background**         : #FFFFFF (light), #0F172A (dark)
**Surface**            : #F8FAFC (light), #1E293B (dark)
**Text primary**       : #0F172A (light), #F1F5F9 (dark)
**Text muted**         : #64748B (light), #94A3B8 (dark)
**Border**             : #E2E8F0 (light), #334155 (dark)
**Warning (char limit)**  : #D97706
**Font family (UI)**   : Inter, system-ui, sans-serif
**Font family (mono)** : JetBrains Mono (for meta tag preview)
**Spacing scale**      : 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64
**Radius**             : 8px (cards), 4px (inputs)
**Tone**               : Clean, editorial, developer-friendly

## Screens / states to produce
1. **Metadata panel (default)** — tags section with input + suggestions, meta description field, character counter, preview section showing how the post will appear in search results
2. **Tag autocomplete dropdown** — suggestions appear below input, matching existing tags, can scroll through list
3. **Tag selected** — chip appears in list, input clears, can add more tags
4. **Meta description at limit** — character counter turns warning color when ≥150 chars, visual feedback
5. **SEO preview (Google)** — mockup showing how the post appears in search results (title in blue link format, URL, truncated meta description)
6. **Social media preview (Open Graph)** — mockup showing how the post appears when shared (title, description, optional og:image placeholder)
7. **Validation error** — if max 10 tags exceeded, show error message "Maximum 10 tags allowed"

## Components to include
- **Tags section**
  - Tag input with autocomplete (focus shows suggestions)
  - Tag chip list (selected tags as removable chips)
  - Autocomplete dropdown (shows matching tags below input)
  - Counter "X / 10 tags" (shows progress toward max)
  - Label: "Tags (optional, max 10)"
- **Meta description section**
  - Textarea input (max 160 chars)
  - Character counter "(X / 160)" with color change at threshold
  - Label: "Meta description (optional)"
  - Helper text: "Shown in search results and social media"
- **SEO preview section**
  - "How this will appear" heading
  - Google search result mockup (title as blue link, URL in green, truncated description)
  - Social media card mockup (title, description, placeholder image area)
- **Validation feedback**
  - Error message if tag limit exceeded
  - Error message if meta description exceeds 160

## Interactions
- **Type in tag input** → show autocomplete suggestions below, filtered by input text
- **Click suggestion or press Enter** → add tag as chip, clear input, focus input for next tag
- **Click X on tag chip** → remove tag from list, update counter
- **Focus meta description field** → show helper text below
- **Type in meta description** → live character counter updates, color changes at 150+ chars
- **Auto-default meta description** → if author leaves empty, UI shows "Auto-generated: [first 160 chars of body]"
- **Preview updates** → Google preview and social preview update as user types title and description
- **Mobile layout** → stack sections vertically, keep preview visible but compact

## Accessibility
- Tags input has aria-label ("Add tags")
- Autocomplete dropdown has role="listbox", suggestions have role="option"
- Character counter has aria-live="polite" (announces changes)
- Tag chips have aria-label ("Remove tag: authentication")
- Helper text associated via aria-describedby
- Focus management: input focus after tag selection
- Tab order: tag input → chips (if any) → meta description → preview

## Acceptance from US-019
### AC-01: Author can add multiple tags to post
**Given** an author is creating or editing a post
**When** they type or select tags from a pre-defined list
**Then** tags are saved to the posts table in a tags array column,
and are available for filtering on the blog list page

### AC-02: Tag autocomplete suggests existing tags
**Given** an author starts typing "auth" in the tags field
**When** the component renders
**Then** suggestions show existing tags matching "auth" (e.g., "authentication", "authorization"),
and the author can click to select

### AC-03: Author can set custom meta description
**Given** an author is editing post metadata
**When** they enter a meta description (max 160 characters)
**Then** the description is saved and rendered in HTML <meta> tags and
social media cards (og:description)

### AC-04: SEO meta tags are auto-generated
**Given** a post is published
**When** a reader requests the post URL
**Then** the page includes:
        - <meta name="description" content="...">
        - <meta property="og:title" content="...">
        - <meta property="og:description" content="...">
        - <meta property="og:image" content="...">
        - <link rel="canonical" href="...">
        - <link rel="alternate" hreflang="en" href=".../en/...">
        - <link rel="alternate" hreflang="vi" href=".../vi/...">

### AC-05: Author can edit tags after publishing
**Given** a published post
**When** the author removes a tag or adds a new one
**Then** changes are saved immediately and the post remains visible
