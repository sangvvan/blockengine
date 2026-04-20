# Design Notes: US-017 — Translate Blog Post to Vietnamese via AI

---

## Expected Gestures & Interactions

### Desktop
- **Click "Translate to Vietnamese"**: show spinner, disable button, dim post
- **Watch spinner**: progress indication (optional: show % or "step 1 of 3")
- **Translation completes**: spinner fades, banner slides down
- **Read banner**: shows "AI translation draft — review before publishing"
- **Click "View Vietnamese"**: expand/scroll to translation preview tabs
- **Click tab "Vietnamese"**: view translated content
- **Click "Edit Vietnamese"**: navigate to edit form for VI locale
- **Click "Publish Vietnamese"**: show confirmation modal
- **Confirm publish**: post updates, banner may auto-dismiss or show success
- **Click locale switcher (top nav)**: toggle between EN and VI URLs
- **Press Escape**: close any open modal

### Mobile
- **Tap "Translate to Vietnamese"**: show spinner overlay (full screen)
- **Tap during translation**: no action (button disabled)
- **Translation complete**: spinner fades, scroll down to reveal banner
- **Tap banner dismiss (X)**: banner slides up and away
- **Tap "View Vietnamese"**: scroll to preview tabs (or modal opens)
- **Tap Vietnamese tab**: swipe gesture (if supported) or button tap to switch
- **Tap "Publish Vietnamese"**: full-screen modal with action buttons
- **Tap locale switcher**: toggle between EN and VI

---

## Animations & Transitions

### Translation In Progress
1. **Button state change**: 150ms
   - Color fade from violet to disabled (grayed out)
   - Spinner appears inline or as overlay
2. **Post content dim**: 200ms fade
   - Opacity: 1.0 → 0.5
3. **Spinner rotation**: continuous, linear
   - Duration: 1s per rotation
   - Easing: linear (no ease in/out for consistency)

### Translation Complete
1. **Spinner fade-out**: 200ms
2. **Post content brighten**: 200ms fade (0.5 → 1.0)
3. **Banner slide-down**: 300ms
   - From: translateY(-20px), opacity 0
   - To: translateY(0), opacity 1
   - Easing: ease-out cubic
4. **Banner background glow** (optional): 400ms pulse
   - Highlight warning color for 1s to draw attention

### Error State
1. **Spinner fade-out**: 200ms
2. **Error banner slide-down**: 300ms (red background)
3. **Shake animation** (subtle): 400ms
   - Small horizontal shake (±2px, 2 cycles)

### Tab Switch (Preview)
- **Fade transition**: 150ms between tabs
- **Underline animation**: 200ms, slides to active tab

### Modal Open
- **Backdrop fade-in**: 150ms
- **Modal slide-up**: 200ms, ease-out
- **Button scale**: on press, scale(0.98) for tactile feedback

---

## Micro-interactions

### Button Hover States
- **Translate button**: 
  - Hover: darker violet (#6D28D9), shadow-lg
  - Duration: 100ms
- **Publish button**:
  - Hover: darker violet, shadow-lg
  - Disabled: 50% opacity, cursor not-allowed, no hover
- **Retry button**:
  - Hover: darker red, shadow

### Banner Interactions
- **Dismiss button (X)**:
  - Hover: background highlight
  - Click: banner slides up and away (200ms)
- **Links in banner** ("Edit Vietnamese", "View"):
  - Hover: underline, color slightly lighter
  - Duration: 100ms

### Locale Switcher
- **Click inactive locale**: 
  - Color transition: 100ms
  - Navigate to new URL (page transition)

### Tab Navigation
- **Click inactive tab**:
  - Underline slides: 200ms
  - Content fades: 150ms
  - Easing: ease-out

---

## Edge Cases & Error Handling

### Network & Timeouts
- **Translation timeout (> 30s)**:
  - Show error: "Translation took too long. Please retry."
  - Disable spinner, show "Retry" button
  - Allow user to retry once

- **API error (500, 503)**:
  - Show error: "Translation failed: Service temporarily unavailable."
  - Banner turns red
  - "Retry" button enabled

- **Offline**:
  - Disable "Translate" button immediately
  - Show banner: "Cannot translate while offline"
  - Toast notification: "Check your internet connection"

### Content Edge Cases
- **Very long title (> 100 chars)**:
  - Preview truncates gracefully
  - Full title visible in edit mode

- **Code blocks in markdown**:
  - Syntax highlighting preserved
  - Indentation maintained in translation

- **HTML entities in translation**:
  - Properly escaped (e.g., `&`, `<`, `>`)
  - Display correctly as text, not rendered as HTML

- **Vietnamese diacritics**:
  - UTF-8 encoding verified
  - No mojibake or character corruption

- **Emoji in title/body**:
  - Preserved in translation
  - Display correctly across platforms

### Conflicting States
- **User clicks "Translate" again while translation in progress**:
  - Prevent duplicate requests (button disabled)
  - Show toast: "Translation already in progress"

- **User navigates away during translation**:
  - Show confirmation: "Translation in progress. Leave page?"
  - Allow user to stay or discard in-flight request

- **VI translation exists, user clicks "Translate" again**:
  - Show confirmation: "Retranslate? This will overwrite existing translation."
  - If user confirms, proceed with new translation

- **VI published, user manually edits EN version, clicks "Retranslate"**:
  - Show warning: "Retranslating will overwrite VI translation with latest EN content"
  - Suggest reviewing VI content after new translation

### Accessibility Issues
- **Screen reader user with VI translation**:
  - Banner role="alert" announces immediately
  - Tab role="tab" navigation supported
  - Preview content is readable (semantic HTML)

- **Keyboard-only user**:
  - All buttons reachable via Tab
  - Modals can be dismissed with Escape
  - Focus management: focus moves to "Retry" after error

- **High contrast mode**:
  - All banners, buttons remain distinct
  - Text colors have sufficient contrast (4.5:1)

---

## Small Screen Behavior

### Mobile (< 640px)
- **Spinner overlay**: full-screen, centered
- **Banner**: full-width below post
- **Buttons**: stack vertically if needed
- **Preview tabs**: take full width, swipeable (optional)
- **Modal**: full-screen or 90% height (leave small margin)
- **Locale switcher**: two-button toggle in header

### Tablet (640px - 1024px)
- **Spinner**: centered on post area (not full screen)
- **Banner**: full-width with padding
- **Preview tabs**: side-by-side if space allows
- **Modal**: 80% width, centered

### Desktop (> 1024px)
- **Spinner**: centered on post, post dims 50%
- **Banner**: contained width (max 800px), centered
- **Preview tabs**: side-by-side, equal width
- **Modal**: 600px width, centered, backdrop blur

---

## Color Transitions

| Element | Idle | Hover | Active | Disabled | Error |
|---------|------|-------|--------|----------|-------|
| Translate button | violet (#7C3AED) | darker (#6D28D9) | scale(0.98) | gray (50% opacity) | N/A |
| Publish button | violet (#7C3AED) | darker (#6D28D9) | scale(0.98) | gray | N/A |
| Retry button | red (#DC2626) | darker (#991B1B) | scale(0.98) | N/A | N/A |
| Banner bg | warning (#D97706, 10% opacity) | hover darker | N/A | N/A | error red (#DC2626) |
| Tab active | primary (#2563EB) | darker | N/A | muted | N/A |
| Tab inactive | muted (#64748B) | darker muted | N/A | N/A | N/A |

---

## Toast Notifications

| Type | Message | Duration | Position | Dismiss |
|------|---------|----------|----------|---------|
| Success | "Vietnamese translation complete" | 3s | bottom-right | auto or manual |
| Error | "Translation failed: [error]" | 5s | bottom-right | manual |
| Info | "Translating... please wait" | persistent | top-center | N/A |
| Warning | "Cannot translate while offline" | 5s | top-banner | manual |
| Confirm | "Retranslate? This will overwrite..." | persistent | center modal | Confirm/Cancel buttons |

---

## Focus Management

### Translate Button Flow
1. Initial focus on "Translate to Vietnamese" button
2. User clicks, spinner shows
3. After translation: focus remains on button (or moves to "View" link)
4. If error: focus moves to "Retry" button

### Modal Flow
1. Modal opens, focus moves to first button (e.g., "Cancel")
2. User can Tab through buttons
3. On dismiss/confirm: focus returns to triggering button

### Locale Switcher
1. Active locale has `aria-current="page"`
2. Inactive locale is focusable via Tab
3. On switch: page reloads, new locale highlighted

---

## ARIA Live Regions

```html
<!-- Translation progress -->
<div role="status" aria-live="polite" aria-atomic="true">
  <p>Translating post to Vietnamese, please wait...</p>
</div>

<!-- Translation complete -->
<div role="status" aria-live="polite" aria-atomic="true">
  <p>Vietnamese translation complete. Review and publish below.</p>
</div>

<!-- Error message -->
<div role="alert" aria-live="assertive" aria-atomic="true">
  <p>Translation failed: Service temporarily unavailable. Retry?</p>
</div>

<!-- Banner alert -->
<div role="alert" aria-live="assertive" aria-atomic="true">
  <p>AI translation draft — review before publishing</p>
</div>

<!-- Tab change announcement -->
<div role="status" aria-live="polite">
  <p>Showing Vietnamese translation</p>
</div>
```

---

## Loading & Skeleton States

### Initial Load (Post Detail Page)
- Show skeleton: title bar, content placeholder
- Load post data (EN version)
- Fade in actual content (200ms)
- Check if VI translation exists
- If exists: show preview tabs placeholder

### Translation Fetch
- Disable button immediately
- Show spinner (fade-in 200ms)
- Poll translation status every 2s (or wait for response)
- On complete: fade-out spinner, fade-in banner (300ms)

---

## Comparison: Initial vs. Retranslation

| Feature | Initial | Retranslation |
|---------|---------|---------------|
| Button label | "Translate to Vietnamese" | "Translate to Vietnamese" or "Retranslate" |
| Confirmation | None | "Retranslate? This will overwrite current translation." |
| Overwrite warning | N/A | Show if VI already published |
| Translation time | Varies (10-30s) | Same |
| Result message | "Translation complete" | "Translation updated" |

---

## SEO & Meta Tags (Not Visible)

The page must include:
```html
<link rel="alternate" hreflang="en" href="/blog/en/{slug}" />
<link rel="alternate" hreflang="vi" href="/blog/vi/{slug}" />
<meta property="og:locale" content="en_US" />
<meta property="og:locale:alternate" content="vi_VN" />
```

When VI is published, meta tags reflect both locales.

---

## Implementation Dependencies

- [ ] Gemini Flash API key configured
- [ ] Translation endpoint: `/api/posts/{id}/translate` (POST)
- [ ] post_locales table schema defined
- [ ] Locale switcher component in layout
- [ ] Modal/confirmation dialog component
- [ ] Toast notification system
- [ ] Session/auth verification (must be author to translate)
