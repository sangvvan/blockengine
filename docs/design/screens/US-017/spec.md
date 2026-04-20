# Spec: US-017 — Translate Blog Post to Vietnamese via AI

**Platform**: Web (Remix + Tailwind)  
**Last Updated**: 2026-04-20  
**Status**: READY FOR IMPLEMENTATION

---

## Color Tokens

| Element | Light Mode | Dark Mode |
|---------|-----------|----------|
| Primary (text, links) | `--color-brand-primary` (#2563EB) | `--color-brand-primary` (#2563EB) |
| CTA (Publish button) | `--color-brand-accent` (#7C3AED) | `--color-brand-accent` (#7C3AED) |
| Warning banner | `--color-warning` (#D97706) | `--color-warning` (#D97706) |
| Success state | `--color-success` (#16A34A) | `--color-success` (#16A34A) |
| Background | `--color-background` (#FFFFFF) | `--color-background` (#0F172A) |
| Surface | `--color-surface` (#F8FAFC) | `--color-surface` (#1E293B) |
| Body text | `--color-text` (#0F172A) | `--color-text` (#F1F5F9) |
| Muted text | `--color-text-muted` (#64748B) | `--color-text-muted` (#94A3B8) |
| Border | `--color-border` (#E2E8F0) | `--color-border` (#334155) |
| Locale EN badge | `--color-locale-en` (#2563EB) | `--color-locale-en` (#2563EB) |
| Locale VI badge | `--color-locale-vi` (#EF4444) | `--color-locale-vi` (#EF4444) |

---

## Typography

| Element | Font Family | Size | Weight | Line Height |
|---------|------------|------|--------|-------------|
| Post title | Lora, Georgia, serif | 30-36px | 700 | 1.3 |
| Post body | Lora, Georgia, serif | 18px | 400 | 1.8 |
| Section heading | Inter, system-ui, sans-serif | 20px | 600 | 1.4 |
| Button text | Inter, system-ui, sans-serif | 14px | 600 | 1.4 |
| Banner text | Inter, system-ui, sans-serif | 14px | 400 | 1.5 |
| Meta text (author, date) | Inter, system-ui, sans-serif | 13px | 400 | 1.4 |
| Helper text | Inter, system-ui, sans-serif | 12px | 400 | 1.4 |

---

## Spacing

All measurements use Tailwind spacing scale: `4 / 8 / 12 / 16 / 24 / 32 / 48 / 64px`

| Component | Padding | Margin | Gap |
|-----------|---------|--------|-----|
| Post container | 32px (horizontal), 48px (vertical) | 0 | — |
| TranslationDraftBanner | 16px (all sides) | 0 24px bottom | — |
| Banner close button | — | 0 0 0 auto | — |
| Post meta (author, date) | — | 0 0 16px | 12px |
| Post body | — | 24px bottom | — |
| Action button area | — | 24px top | 12px |
| Translation preview section | 24px | 24px top | — |
| Locale badge | 6px 12px | 0 | — |

---

## Component Inventory

### 1. Post Detail Header
- Post title (serif, 30-36px, bold)
- Post metadata:
  - Author name + avatar (24px circle)
  - Publish date (formatted: "Published on Apr 20, 2026")
  - Locale badge: `LocaleBadge` component showing "EN"
    - Style: bg-blue-100, text-blue-800 (light); darker blue in dark mode
  - Edit link (if author): "(Edit)"
- Breadcrumbs (optional): "Blog > Post Title"

### 2. Post Body
- Rendered markdown
- Font: serif (Lora, 18px)
- Line height: 1.8
- Max-width: 896px (blog content max-width)
- Color: `--color-text`

### 3. "Translate to Vietnamese" Button
- Type: primary button (violet bg, white text)
- Color: `--color-brand-accent` (#7C3AED)
- Placement: below post body
- Label: "Translate to Vietnamese"
- aria-label: "Translate this post to Vietnamese"
- Disabled state: during translation (shows spinner)
- Hover state: darker violet, shadow-lg

### 4. TranslationDraftBanner
- Type: alert banner, warning style
- Background: `--color-warning` (#D97706) with 10% opacity
- Border: 2px solid `--color-warning`
- Placement: below action button
- Visibility: shown only after translation completes (hidden initially)
- Content:
  - Icon: ⚠ warning icon
  - Text: "AI translation draft — review before publishing"
  - Dismiss button: × (right side)
  - Role: alert (screen reader announces)
- Actions:
  - "View Vietnamese" link: expands/shows translation preview
  - "Edit Vietnamese" link: navigates to edit form for VI locale
  - "Publish Vietnamese" button: primary action

### 5. Loading Spinner (During Translation)
- Type: centered spinner overlay
- Appearance: circular loader, spinning continuously
- Color: `--color-brand-accent` (#7C3AED)
- Text: "Translating..." below spinner
- aria-live region: "Translating post to Vietnamese, please wait"
- Duration: fade-in 200ms
- Placement: overlays post content with 50% opacity background

### 6. Translation Preview (Tabs or Accordion)
- Two tabs: "English" | "Vietnamese"
- English tab: shows original post (read-only)
- Vietnamese tab: shows translated title + body (read-only or editable if "Edit" mode)
- Tab styling:
  - Active tab: text `--color-brand-primary`, underline
  - Inactive tab: text `--color-text-muted`
  - Gap between tabs: 24px

### 7. Translation Metadata
- Text: "Translated by Gemini Flash on Apr 20, 2026"
- Font: sans-serif, 12px, muted color
- Placement: below Vietnamese title in preview

### 8. Locale Switcher (Top Nav)
- Position: top right of page
- Style: two toggle buttons: "EN" | "VI"
- Active locale: highlighted with `--color-brand-primary`
- Inactive locale: `--color-text-muted`
- aria-current="page" on active locale
- Action: click to toggle between `/blog/en/{slug}` and `/blog/vi/{slug}`

### 9. Error State
- Banner style: similar to TranslationDraftBanner but red (`--color-error`)
- Text: "Translation failed: [error message]"
- Button: "Retry translation"
- Dismissible: X button
- Role: alert

### 10. SEO Meta Tags (Not Visible)
- hreflang links in `<head>`:
  ```html
  <link rel="alternate" hreflang="en" href="/blog/en/{slug}" />
  <link rel="alternate" hreflang="vi" href="/blog/vi/{slug}" />
  ```
- og:locale: "en_US" (English post)
- og:locale:alternate: "vi_VN" (Vietnamese translation available)

---

## Interaction Notes

### Translate Button Click Flow
1. User clicks "Translate to Vietnamese"
2. Button becomes disabled, shows spinner overlay
3. Loading state: post content dims (50% opacity), spinner centered
4. aria-live region announces: "Translating post to Vietnamese, please wait"
5. Backend calls Gemini Flash API to translate title + body
6. On success:
   - Spinner disappears
   - Post content opacity returns to 100%
   - TranslationDraftBanner appears with success state
   - Translation preview tabs become visible
   - "Publish Vietnamese" button becomes available
7. On error:
   - Spinner disappears
   - Error banner appears (red)
   - "Retry translation" button shown
   - focus moves to error message

### Translation Review & Edit Flow
- User can:
  - View Vietnamese in preview tabs (read-only)
  - Click "Edit Vietnamese" → redirects to `/blog/vi/{slug}/edit`
  - Edit Vietnamese content → saves changes, updates post_locales record
- If user edits: translated_by timestamp **does not update**

### Publish Vietnamese Flow
1. User clicks "Publish Vietnamese" button
2. Confirmation modal: "Publish Vietnamese version of this post?"
   - Shows preview of Vietnamese title
3. User confirms: "Publish"
4. Button disables, spinner shows
5. Backend updates post_locales.published = true
6. On success:
   - Redirect to `/blog/vi/{slug}` (Vietnamese post now live)
   - Show toast: "Vietnamese version published"
   - Locale switcher now shows both EN and VI as links

### Retranslation Flow
- If Vietnamese translation exists and user clicks "Translate to Vietnamese" again
- Show confirmation: "Retranslate Vietnamese? This will overwrite the current translation."
- User confirms: translation re-runs, overwrites post_locales entry
- Previous manual edits are lost (warning on confirmation)

### Locale Switching (Header)
- Top nav shows: "EN" | "VI" toggle buttons
- If user on EN post and clicks "VI":
  - If VI translation exists: navigates to `/blog/vi/{slug}`
  - If VI translation doesn't exist: shows "Auto-translate available" button
- Current locale highlighted with primary color

---

## States & Edge Cases

### Translation States
1. **No translation yet**: "Translate to Vietnamese" button visible, enabled
2. **Translation in progress**: button disabled, spinner overlay, post dims
3. **Translation complete**: banner visible, preview tabs shown, "Publish" button enabled
4. **VI translation published**: locale switcher shows both EN and VI as links
5. **Translation error**: error banner, "Retry" button, banner dismissible

### Content Edge Cases
- **Very long title**: both EN and VI tabs handle wrapping gracefully
- **Code blocks in markdown**: syntax highlighting preserved in translation
- **Special characters (Vietnamese diacritics)**: displayed correctly, no encoding issues
- **Links in post body**: preserved in translation, hrefs remain same
- **Images/embedded content**: alt text translated, content preserved

### Network Issues
- **Timeout during translation**: show error "Translation took too long, please retry"
- **API failure**: show error "Translation failed: Service temporarily unavailable"
- **Offline**: show warning "Cannot translate while offline"

### Accessibility Issues
- **Screen reader user**: all banners, modals, state changes announced via aria-live
- **Keyboard navigation**: tab through buttons, locales, tabs without mouse
- **High contrast mode**: banners, buttons remain distinct
- **Slow network**: skeleton loader or progress indicator (not just spinner)

---

## Responsive Breakpoints

| Breakpoint | Behavior |
|-----------|----------|
| < md (640px) | Single column, full-width button, translation preview below button |
| md+ (768px) | Same layout, buttons may show inline if space |
| lg+ (1024px) | Post centered (max-w-4xl), translations side-by-side if room |

---

## Component References

- `LocaleBadge` (EN blue, VI red)
- `MarkdownRenderer` (for preview rendering)
- Button styles: primary (violet), secondary (white + border)
- Input styles: standard text input with border
- Modal component: standard modal with overlay

---

## Animations & Transitions

### Spinner (Translation)
```css
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.spinner { animation: spin 1s linear infinite; }
```

### Banner Slide-in
```css
@keyframes slideDown {
  from { transform: translateY(-20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
.banner { animation: slideDown 0.3s ease-out; }
```

### Post Content Fade
```css
@keyframes fadeIn {
  from { opacity: 0.5; }
  to { opacity: 1; }
}
.post-content--loading { opacity: 0.5; transition: opacity 0.2s ease-in-out; }
.post-content--done { animation: fadeIn 0.3s ease-out; }
```

### Modal (Confirmation Dialog)
```css
@keyframes modalSlideUp {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
.modal { animation: modalSlideUp 0.2s ease-out; }
```

---

## ARIA & Accessibility

```html
<!-- Translate button -->
<button aria-label="Translate this post to Vietnamese">
  Translate to Vietnamese
</button>

<!-- Loading spinner -->
<div role="status" aria-live="polite" aria-label="Translating...">
  <span aria-live="polite">Translating post to Vietnamese, please wait</span>
</div>

<!-- Translation draft banner -->
<div role="alert" aria-live="assertive">
  <p>AI translation draft — review before publishing</p>
</div>

<!-- Locale switcher -->
<nav aria-label="Language selection">
  <button aria-current="page">EN</button>
  <button>VI</button>
</nav>

<!-- Translation preview tabs -->
<div role="tablist">
  <button role="tab" aria-selected="true">English</button>
  <button role="tab" aria-selected="false">Vietnamese</button>
</div>

<!-- Error banner -->
<div role="alert" aria-live="assertive">
  Translation failed: [error message]
</div>
```

---

## Related Tasks

- TASK-017: Implement translation API endpoint (Gemini Flash integration)
- TASK-018: Create post_locales database queries
- TASK-019: Build translation preview UI
- TASK-020: Implement locale switcher in header

---

## Implementation Notes for Frontend Agent

- Remix loader: fetch English post, check if VI translation exists
- Action handler: POST to `/api/posts/{id}/translate` (backend calls Gemini)
- Use `useTransition()` or `useFetcher()` for form submission + loading state
- Modal component: confirm before publish, confirm before retranslate
- Store translation metadata (translated_by, translated_at) in post_locales table
- SEO: add hreflang links to `meta()` export
- Fetch suggestions from DB: 5-10 most common tags to seed autocomplete
- Handle race conditions: if user retranslates while VI published, confirm overwrite
