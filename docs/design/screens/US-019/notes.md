# Design Notes: US-019 — Manage Blog Post Tags and SEO Metadata

---

## Expected Gestures & Interactions

### Desktop
- **Focus tag input**: shows helper text, cursor ready to type
- **Type in tag input** (2+ chars): dropdown appears with matching suggestions
- **Arrow keys in dropdown**: navigate suggestions (visual highlight)
- **Click suggestion or press Enter**: tag added as chip, dropdown closes, input clears, focus stays in input
- **Click × on tag chip**: chip removed, counter updates
- **Focus meta textarea**: helper text visible, cursor ready
- **Type in meta**: character counter updates in real-time
- **Leave meta textarea**: preview updates (debounced)
- **Read preview sections**: Google search mockup and social card visible
- **Hover on preview**: no interaction (read-only)

### Mobile
- **Tap tag input**: soft keyboard appears, focus
- **Type tag name**: dropdown slides up from bottom (optional animation)
- **Tap suggestion**: tag added, dropdown closes, keyboard may dismiss
- **Tap × on chip**: chip removed
- **Scroll down**: see meta description field
- **Tap meta textarea**: keyboard appears, helper text visible
- **Type in meta**: counter updates, swipe to see full counter
- **Scroll down**: see preview sections (Google, then Social)
- **Read preview**: mockups display below input

---

## Animations & Transitions

### Autocomplete Dropdown Entry
1. **User types 2+ chars**: debounce 200ms (no animation yet)
2. **Dropdown appears**: slide-down animation (150ms)
   - From: translateY(-10px), opacity 0
   - To: translateY(0), opacity 1
   - Easing: ease-out cubic
3. **Suggestions fade-in**: staggered (each +50ms)

### Autocomplete Item Hover
- Background color shift: 100ms (smooth fade)
- Highlight: light primary color background

### Tag Chip Addition
- Appear instantly (or fast fade-in 50ms)
- Input clears (instant)
- Counter updates (instant, but announce via aria-live)

### Tag Chip Removal
- Fade-out: 200ms
- Slide-right: simultaneous with fade
- From: opacity 1, translateX(0)
- To: opacity 0, translateX(10px)
- Easing: ease-out cubic

### Character Counter Update
- At 150 chars: background highlight glow
  - Duration: 500ms pulse
  - 0% opacity 0 → 50% opacity 10% → 100% opacity 0

### Input Focus
- Border color change: 100ms
- Shadow add: 100ms subtle glow

### Preview Update
- Debounced 300ms (no animation, just instant update)

---

## Micro-interactions

### Tag Input
- Idle: gray border, white background
- Focus: blue border (#2563EB), subtle shadow
- Hover: gray border slightly darker
- With text: × clear button appears (animated fade-in 100ms)
- Error: red border (#DC2626), red text below

### Autocomplete Dropdown
- Each suggestion item:
  - Idle: white/transparent background
  - Hover: light gray background
  - Keyboard focus: outlined with focus ring
  - Click: snap to selected state

### Tag Chips
- Idle: light blue background (10% opacity), blue text
- Hover: slightly darker blue background
- × button on hover: becomes darker/more visible
- Remove: fade + slide animation (200ms)

### Meta Textarea
- Idle: gray border, white background
- Focus: blue border, subtle shadow (same as text input)
- Hover: gray border slightly darker
- At 150+ chars: counter background glow
- Over-limit (if user submits): red border, error message below

### Character Counter
- Idle: muted gray text
- At 150+ chars: warning orange color (#D97706)
- Background pulse: 500ms glow animation
- Announcement: aria-live region says "Approaching limit"

### Preview Sections
- Display: static (no hover/focus effects)
- Text styling: matches real-world SERP/social card layout
- Responsive: stack on mobile, side-by-side on desktop

---

## Edge Cases & Error Handling

### Tag Management
- **Autocomplete shows no results**:
  - Message: "No matching tags — type to create new"
  - Allow user to create new tag (suggested implementation)

- **User adds duplicate tag**:
  - Prevent: check if tag already in chips
  - Message: "This tag is already added"
  - Don't add duplicate, but don't show error (gentle UX)

- **User tries to add 11th tag**:
  - Prevent: button/input becomes inactive
  - Message: "Maximum 10 tags allowed"
  - aria-live announces

- **User has 10 tags, deletes 1, then adds 1**:
  - Allow: counter now shows "10 / 10"
  - Tag input still enabled (at max, not over)

- **Autocomplete dropdown is very long** (50+ matching tags):
  - Show first 5 suggestions
  - User can scroll (use `max-height` + overflow)
  - Keyboard: arrow down scrolls suggestions
  - Message: "Scroll for more"

### Meta Description Edge Cases
- **User copy-pastes very long text** (> 160 chars):
  - Input accepts it (no truncation)
  - Counter shows "160+" or "Exceeded"
  - Backend validates on submit
  - Show error: "Meta description must be ≤ 160 chars"

- **User types emoji in meta**:
  - Display correctly (no character count issues)
  - Emoji counts as 1-2 chars depending on Unicode

- **User includes special characters** (e.g., `&`, `<`, `>`):
  - Display correctly in preview
  - HTML-escaped in actual meta tag

- **Meta description is empty**:
  - Show hint: "Auto-generated: [first 160 chars of post body]"
  - Preview shows: "[first 160 chars of body]"
  - On publish: use auto-gen if no meta provided

### Preview Rendering
- **Preview content is very long** (title > 60 chars):
  - Truncate with ellipsis in preview
  - Show: "My very long blog post title about..." (60 chars)

- **Post title/description has line breaks**:
  - Remove/normalize line breaks in preview
  - Show single-line truncated version

- **Preview includes HTML tags** (if body has markdown):
  - Strip HTML, show plain text in preview
  - Meta tag will have plain text

### Network & Performance
- **Autocomplete API is slow** (> 1s response):
  - Show spinner: "Loading suggestions..."
  - Continue allowing user to type (no block)
  - Debounce prevents excessive requests

- **Offline**:
  - Disable autocomplete input
  - Show message: "Offline — autocomplete unavailable"
  - User can still type tags manually

### Accessibility Issues
- **Screen reader user with autocomplete**:
  - Dropdown role="listbox" announced
  - Suggestions role="option" announced
  - Selection announced: "authentication added to tags"

- **Keyboard-only user**:
  - Tab through inputs, tags, preview
  - Arrow keys in dropdown to select
  - Enter to confirm, Escape to dismiss dropdown

- **High contrast mode**:
  - All text has 4.5:1 contrast
  - Borders remain visible
  - Error states use icon + color + text

---

## Small Screen Behavior

### Mobile (< 640px)
- **Tag input**: full-width, stacked vertically
- **Autocomplete dropdown**: appears above soft keyboard (or slides up from bottom)
- **Tag chips**: wrap naturally below input
- **Meta textarea**: full-width, larger text (16px for comfortable typing)
- **Character counter**: positioned right side, below textarea
- **Preview sections**: stack vertically
  - Google preview: full-width card
  - Social preview: full-width card
  - Mockup images: 100% width, responsive height

### Tablet (640px - 1024px)
- **Layout**: same as mobile, but with more breathing room
- **Preview cards**: may sit side-by-side if space allows (optional)
- **Textarea**: smaller, less padding

### Desktop (> 1024px)
- **Tag input**: may be narrower (e.g., 500px max-width)
- **Meta textarea**: medium width (500px)
- **Preview cards**: side-by-side
  - Left: Google preview (350px)
  - Right: Social preview (350px)
- **Sections**: may layout horizontally (input left, preview right)

---

## Loading & Skeleton States

### Autocomplete Loading
- User types "auth" (after debounce)
- Show spinner: "Loading suggestions..." (inline, right of input)
- Dropdown: shows spinner item
- After results: spinner replaced with suggestions

### Initial Form Load
- If form has existing tags/meta: fade-in with data (200ms)
- Preview: auto-generates from post data

### Meta Preview Update
- Debounced 300ms (no skeleton needed)
- Just instant text update

---

## Color State Transitions

| Component | Idle | Hover | Focus | Error | Warning |
|-----------|------|-------|-------|-------|---------|
| Tag input | gray border | gray darker | blue border | red border | N/A |
| Meta textarea | gray border | gray darker | blue border | red border | N/A |
| Tag chip | blue bg (10%) | blue bg (20%) | focus ring | N/A | N/A |
| Autocomplete item | transparent | gray bg | focus ring | N/A | N/A |
| Counter text | muted gray | N/A | N/A | N/A | warning orange |
| × button | transparent | darker | focus ring | N/A | N/A |

---

## Toast/Notification Patterns

| Event | Message | Type | Duration |
|-------|---------|------|----------|
| Tag added | "authentication added" | success | 2s (or auto-dismiss) |
| Tag removed | "authentication removed" | info | 1s |
| Max tags exceeded | "Maximum 10 tags allowed" | error | 3s |
| Meta over limit | "Meta description must be ≤ 160 chars" | error | 3s |
| Autocomplete error | "Failed to load suggestions" | error | 5s |

Alternative: show as inline banner (no toast), always visible near input.

---

## Focus Management

### Tag Input → Autocomplete → Suggestion
1. Focus tag input (visible ring)
2. Type, suggestions appear
3. Arrow down: focus moves to first suggestion (visual highlight)
4. Arrow down again: focus moves to second suggestion
5. Arrow up: focus moves back up
6. Enter: select focused suggestion, close dropdown, focus returns to tag input

### Tag Input → Tag Chips → Meta Input
1. User tabs from tag input to first tag chip
2. Chip has focus ring, shows × button
3. Tab again: moves to next chip
4. After last chip: Tab moves to meta input

### Meta Input → Submit
1. User tabs through tag section
2. Reaches meta input, types content
3. Preview updates automatically
4. User tabs to next section (submit button or another field)

---

## ARIA Live Regions

```html
<!-- Tag addition announcement -->
<div role="status" aria-live="polite">
  authentication added to tags
</div>

<!-- Tag counter update -->
<div aria-live="polite" aria-atomic="true">
  3 / 10 tags
</div>

<!-- Autocomplete loading -->
<div role="status" aria-live="polite">
  Loading suggestions...
</div>

<!-- Error message -->
<div role="alert" aria-live="assertive">
  Maximum 10 tags allowed
</div>

<!-- Character counter -->
<div aria-live="polite" aria-atomic="true">
  45 / 160 characters
</div>

<div role="alert" aria-live="assertive" aria-atomic="true">
  Approaching character limit (150+ chars)
</div>
```

---

## Keyboard Shortcuts & Navigation

| Key | Action |
|-----|--------|
| Tab | Move to next input / element |
| Shift+Tab | Move to previous element |
| Arrow Down (in dropdown) | Select next suggestion |
| Arrow Up (in dropdown) | Select previous suggestion |
| Enter (with suggestion selected) | Add tag, close dropdown |
| Enter (in tag input, no dropdown) | Add tag if input has text |
| Escape (in dropdown) | Close dropdown |
| Backspace (in tag input, empty) | Remove last tag chip |
| Space (on chip) | Activate remove (if chip has focus) |

---

## SEO Preview Specifications

### Google Search Result Mockup
- **URL**: green text, `color: #0b8860` (or `--color-success`)
  - Format: `blog.yoursite.com > en > my-first-post`
  - Font: 13px sans-serif
- **Title**: blue link, primary color
  - Font: 18px bold, sans-serif
  - Max display width: ~600px (responsive)
  - Truncate: "My very long blog post title..." (60 chars approx)
- **Meta description**: dark gray text, muted color
  - Font: 13px sans-serif
  - Truncate: "This is my first blog post about authentication and..." (155 chars approx)
- **Background**: white (light mode), dark surface (dark mode)
- **Border**: light border (optional, for visual separation)

### Social Media Card Mockup (Open Graph)
- **Layout**: horizontal card
  - Left: image placeholder (optional, show if og:image provided)
  - Right: title + description
- **Title**: bold, primary color
  - Font: 18px bold, sans-serif
  - Truncate: "My very long..." (50 chars approx)
- **Description**: body text, muted color
  - Font: 13px sans-serif
  - Truncate: "This is my first blog post about authentication..." (60 chars approx)
- **Domain**: muted text, smallest
  - Font: 12px sans-serif
  - Show: "yoursite.com"
- **Image placeholder**: gray background (200px × 112px or 16:9 ratio)
  - Text: "Preview image will appear here"
- **Background**: white (light), dark surface (dark mode)

---

## Implementation Dependencies

- [ ] Tag autocomplete API: GET `/api/tags/suggest?q=...`
- [ ] Tag creation (optional): POST `/api/tags` if new tags allowed
- [ ] Meta description validation: max 160 chars
- [ ] Post body excerpt generation: first 160 chars for auto-gen
- [ ] SEO meta tag rendering in Remix meta() export
- [ ] Focus management in autocomplete dropdown
- [ ] aria-live region updates on tag changes
- [ ] Preview debounce (300ms) to avoid excessive renders
- [ ] Keyboard navigation (arrow keys, Escape) in dropdown

---

## Related Patterns

Similar UI patterns found in:
- Notion: tag input with autocomplete
- Slack: channel tags and description
- Medium: story metadata (tags, description)
- SEO tools: preview generators (Yoast, SEMrush)

---

## Form Integration

In the larger blog post create/edit form:
1. **Title field** (from US-016)
2. **Body field** (markdown editor, from US-016)
3. **Tags & SEO Metadata** (this component, US-019)
   - Tags input
   - Meta description textarea
   - SEO preview
   - Social preview
4. **Buttons**: Save Draft / Publish (from US-016)

Form state flows:
- Title changes → preview updates (debounce 300ms)
- Meta changes → preview updates (debounce 300ms)
- Tags change → reflected in post_tags schema
