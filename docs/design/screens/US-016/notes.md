# Design Notes: US-016 — Create Blog Post with Metadata

---

## Expected Gestures & Interactions

### Desktop
- **Type in title**: debounced slug generation, live feedback
- **Tab through form**: logical flow (title → body → tags → meta → buttons)
- **Click editor/preview toggle**: switch markdown view mode
- **Type in tag input**: show autocomplete dropdown, click to select
- **Drag tag chips**: reorder (optional, nice-to-have)
- **Enter in tag input**: add tag as chip, clear input
- **Click X on tag**: remove chip from list
- **Ctrl+S or Cmd+S**: (optional) trigger Save Draft
- **Ctrl+Enter or Cmd+Enter**: trigger Publish
- **Click "Save Draft"**: optimistic UI update, show toast, keep form open
- **Click "Publish"**: show confirmation modal, then save

### Mobile
- **Scroll through single-column form**: all sections stack vertically
- **Tap title input**: show soft keyboard, debounce slug as user types
- **Tap markdown preview toggle**: switch between editor and preview tabs
- **Tap tag input**: show autocomplete dropdown (scrollable if needed)
- **Tap tag chip X**: remove from list
- **Tap "Save Draft"**: show bottom sheet confirmation, then save
- **Tap "Publish"**: show full-screen confirmation modal with post preview

---

## Animations & Transitions

### Timing
- **Debounce slug generation**: 300ms (feel responsive, not laggy)
- **Autocomplete dropdown**: fade-in 150ms (easing: ease-out)
- **Char counter color change**: 100ms (gradual, not jarring)
- **Toast notification**: slide-in 200ms, auto-dismiss after 3s
- **Modal open**: fade-in 150ms with scale (start at 0.95, end at 1)
- **Form submit spinner**: linear, continuous rotation

### Micro-interactions
- **Slug input on blur**: if error, border turns red, shake animation (small: 2px left/right × 2 cycles)
- **Publish button hover**: slight color darken + shadow lift
- **Tag chip on hover**: background color shift, X icon highlights
- **Meta counter at 150+ chars**: counter text blinks once (yellow highlight)

---

## Edge Cases & Error Handling

### Network Issues
- **Offline**: disable Publish, show banner "Offline — Save Draft will sync when online"
- **Timeout on slug check**: show warning "Unable to verify slug uniqueness, proceed with caution?"
- **Failed autosave**: show toast "Failed to auto-save" with retry button

### Content Edge Cases
- **Very long title (> 100 chars)**: prevent further input, show counter at max
- **Paste large content**: handle gracefully, don't freeze editor
- **Code blocks in markdown**: syntax highlight, preview renders correctly
- **Very long slug** (user manually enters): warn "Slug is unusually long"
- **Special characters in title**: auto-convert to URL-safe format, show preview
- **Empty meta description**: show hint "Auto-generated from first 160 chars of body"

### Validation & Conflicts
- **Title + body both empty**: Publish button disabled, show hint "Title and content required"
- **Tag autocomplete has no matches**: show "No matching tags" + "Create new tag" option
- **Slug conflict**: suggest alternatives: "my-post-1", "my-post-2", etc.
- **Tag limit exceeded**: prevent adding 11th tag, show error "Maximum 10 tags allowed"
- **Meta description > 160**: warning state (orange counter), still allow submit (backend validates)

### Accessibility Edge Cases
- **Screen reader user navigates form**: all sections announced, errors clearly labeled
- **Keyboard-only user**: no need for mouse, all interactions via Tab + Enter/Spacebar
- **High contrast mode**: error states, focus rings remain visible
- **Slow mobile (3G)**: show skeleton during initial load, debounce autocomplete
- **Long text in small viewport**: horizontal scroll for long slug preview, no content cut off

---

## Small Screen Behavior

### Mobile (< 640px)
- Form sections stack vertically, no side-by-side editor/preview
- Markdown toggle: "Editor" | "Preview" tabs, full-width each
- Tag autocomplete dropdown: max-height 200px, scrollable
- Button group: stack vertically, full-width buttons, 12px gap
- Modal: full-screen, with dismiss button at top
- Locale badge: shown in form header, non-interactive (if single locale)

### Tablet (640px - 1024px)
- Two-column layout possible: form left, preview right
- Markdown editor and preview: side-by-side, resizable divider (optional)
- Button group: side-by-side if space allows, otherwise stack
- Meta description visible above or beside buttons

### Desktop (> 1024px)
- Full two-column editor/preview on desktop
- All sections visible simultaneously
- Max-width: 896px centered
- Smooth transitions when toggling preview

---

## Animation Specifications (CSS)

```css
/* Slug generation debounce feedback */
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-2px); }
  75% { transform: translateX(2px); }
}

.slug-error { animation: shake 0.4s 1; }

/* Character counter warning flash */
@keyframes counterWarning {
  0% { background-color: transparent; }
  50% { background-color: rgba(217, 119, 6, 0.1); } /* #D97706 */
  100% { background-color: transparent; }
}

.meta-counter--warning { animation: counterWarning 0.5s 1; }

/* Toast slide-in */
@keyframes slideInUp {
  from { transform: translateY(100%); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

.toast { animation: slideInUp 0.2s ease-out; }

/* Modal backdrop and dialog */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes scaleIn {
  from { transform: scale(0.95); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

.modal-backdrop { animation: fadeIn 0.15s ease-out; }
.modal-dialog { animation: scaleIn 0.15s ease-out; }
```

---

## Transition Durations
- **Fast (subtle)**: 100ms — counter color, button hover
- **Standard (perceptible)**: 150ms — modal open, dropdown, toast
- **Slow (intentional wait)**: 300ms — slug debounce, form submit

---

## Color State Changes
| State | Color | Duration |
|-------|-------|----------|
| Idle input | border: `--color-border` | — |
| Focus input | border: `--color-brand-primary`, shadow: subtle | 100ms |
| Valid input | border: `--color-border` (unchanged) | — |
| Error input | border: `--color-error`, shake animation | 400ms |
| Button hover (Publish) | bg: darker violet, shadow-lg | 100ms |
| Button active (press) | bg: even darker, scale(0.98) | 50ms |
| Meta counter at 150+ | color: `--color-warning` | 100ms |

---

## Keyboard Shortcuts

| Shortcut | Action | Platform |
|----------|--------|----------|
| Tab | Move to next form field | All |
| Shift+Tab | Move to previous form field | All |
| Enter (in tag input) | Add tag chip | All |
| Escape (in tag input) | Close autocomplete dropdown | All |
| Escape (in modal) | Close confirmation modal | Desktop |
| Ctrl+Enter | Trigger Publish (optional) | Windows/Linux |
| Cmd+Enter | Trigger Publish (optional) | Mac |

---

## Loading & Skeleton States

### Initial Page Load
- Show skeleton: form outline with gray placeholder bars
- Duration: fade-in 200ms
- Replaces with actual form after data loads

### Autocomplete Loading
- Show "Loading suggestions..." spinner
- Debounce 200ms before showing

### Form Submit
- Disable all inputs
- Show inline spinner next to button
- Button text changes to "Publishing..." or "Saving..."
- Overlay form with 50% opacity

---

## Toast/Notification Specifications

### Success Toasts
- Message: "Post saved as draft" or "Post published"
- Duration: 3s auto-dismiss
- Position: bottom-right (desktop), bottom-center (mobile)
- Background: `--color-success` (#16A34A) with white text
- Icon: ✓ checkmark

### Error Toasts
- Message: "Failed to save draft. Retry?"
- Duration: 5s (user can dismiss earlier)
- Position: bottom-right
- Background: `--color-error` (#DC2626) with white text
- Icon: ⚠ alert, with "Retry" button

### Warning Toasts
- Message: "Offline — changes will sync when online"
- Duration: persistent until connection restored
- Position: top banner
- Background: `--color-warning` (#D97706) with dark text

---

## ARIA Live Regions

```html
<!-- Character counter announcement -->
<span aria-live="polite" aria-atomic="true">
  Title: 42 / 100 characters
</span>

<!-- Meta description counter (announces at 150+) -->
<span aria-live="polite" aria-atomic="true">
  Meta description: 152 / 160 characters - approaching limit
</span>

<!-- Tag counter (announces on add/remove) -->
<span aria-live="polite" aria-atomic="true">
  3 / 10 tags selected
</span>

<!-- Error messages -->
<div role="alert" aria-live="assertive">
  Title is required
</div>

<!-- Submit feedback -->
<div role="status" aria-live="polite">
  Post published successfully
</div>
```

---

## Comparison: Create vs. Edit Mode

| Feature | Create | Edit |
|---------|--------|------|
| Title | empty | pre-filled from post |
| Body | empty | pre-filled from post |
| Tags | empty | pre-filled chips | 
| Meta description | empty or auto-suggested | pre-filled |
| Slug | auto-gen from title, editable | pre-filled, editable (careful!) |
| "Save Draft" button | always enabled | always enabled |
| "Publish" button | enabled if title+body | enabled if title+body |
| Page title | "Create Post" | "Edit Post" |
| Confirmation modal | "Publish this post?" | "Update and publish this post?" |

---

## Dark Mode Considerations

All colors in light mode have dark mode equivalents in tokens.md. No additional changes needed — system uses `@media (prefers-color-scheme: dark)` automatically.
- Input focus ring: remains `--color-brand-primary` in both modes
- Error messages: `--color-error` remains consistent (red)
- Borders: lighter in light mode (#E2E8F0), darker in dark mode (#334155)

---

## Implementation Dependencies

- [ ] Blog post database schema finalized (posts, post_locales tables)
- [ ] Tag autocomplete API endpoint (`/api/tags/suggest`)
- [ ] Slug uniqueness check endpoint (`/api/posts/check-slug`)
- [ ] Markdown rendering library (remark + rehype)
- [ ] Toast notification system
- [ ] Modal component library
- [ ] Session/auth verification (must be logged in to create)
