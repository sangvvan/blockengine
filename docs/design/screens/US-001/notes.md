# Interaction Notes — US-001: Register with Google OAuth

## Gestures & Interactions

### Desktop
- **Click**: button triggers OAuth flow
- **Tab**: navigate through interactive elements (button → link)
- **Enter**: activates focused button
- **Hover**: button darkens, link underlines

### Mobile / Touch
- **Tap**: button triggers OAuth flow
- **Swipe**: page scrollable if content exceeds viewport
- **Long press**: no special behavior (standard button)
- **Double tap**: standard mobile zoom (browser default)

## Animations & Transitions

### Button interactions
- **Hover**: background color change, 150ms easing
- **Active**: subtle scale(0.98) with --elev-2 shadow, 100ms
- **Loading**: spinner animation, infinite 1s rotation
  - CSS: `animation: spin 1s linear infinite;`
  - **Reduced motion**: static spinner icon, no rotation

### Transitions
- All state changes use 150ms ease-in-out (Tailwind default)
- No abrupt color or layout shifts
- Error banner slides in from top (optional, 200ms)

## Edge Cases

### Text overflow
- **Headline**: max-width constraint ensures no wrap on most screens
- **Description**: wraps naturally at word boundaries
- **Long button text** ("Signing in..."): fits within button height with text-truncate if needed
- **Error message**: wraps at button width, max 2-3 lines

### Small screens (< 640px)
- Padding reduced to 16px (space-4) if viewport < 375px (iPhone SE)
- Font size maintained (16px min for readability)
- Button width: full (100%), no side constraints
- Layout scrolls if total height exceeds viewport

### Internationalization (not in scope for US-001)
- Text is English-only for registration page
- Future: locale param in URL would affect redirect path

### Network / Loading delays
- OAuth redirect: 1-2s typical
- Button shows loading state during redirect
- User can see "Signing in..." feedback
- Timeout: if redirect takes > 10s, show error ("Connection timed out, try again")

### Browser back button
- User clicks back from Google OAuth consent screen
- Returns to registration page with button in ready state (not loading)
- No error shown (user cancelled, not a failure)

### Already logged in
- If user visits /register while logged in: redirect to home (backend behavior)
- Design only covers logged-out user flow

### Error states
1. **Network failure during OAuth flow**
   - Error banner: "Network error. Please check your connection."
   - Button returns to ready state

2. **OAuth consent denied**
   - User clicks "Cancel" on Google consent screen
   - Redirected back to registration page with error: "Sign-up cancelled. Please try again."

3. **OAuth callback error** (malformed request, invalid client)
   - Error banner: "Sign-up failed. Please try again or contact support."

4. **Duplicate email** (user already has account)
   - Backend detects existing email during callback
   - Redirect to login page (OAuth login flow) instead of registration
   - Message: "Account already exists. Logged in." (if auto-login)
   - Or: "Email already registered. Please log in." (if redirect to login)

## Accessibility Considerations

### Screen readers
- Button aria-label: "Sign up with Google"
- Error message: `role="alert"` to announce immediately
- No hidden visual indicators — all information conveyed via text

### Keyboard users
- Tab focus visible at all times (2px outline)
- Tab order: button → login link
- Enter activates button
- No keyboard traps

### Low vision users
- Focus ring: 2px solid, high contrast (blue on white, white on dark)
- Text: 16px minimum, no small caps or decorative-only icons
- Error banner: red with white text, 4.5:1+ contrast

### Motion sensitivity
- Spinner animation: respects `prefers-reduced-motion`
  - With motion: 1s infinite rotation
  - Without motion: static icon (no animation)
- No parallax, no auto-playing animations
- Transition durations capped at 200ms

### Color blindness
- OAuth button identified by icon (Google logo) not just color
- Error banner has text + icon (alert symbol), not just color

## States summary
| State | Button | Error message | Loading indicator |
|-------|--------|---------------|-------------------|
| Default | enabled, blue bg | none | none |
| Hover | darker blue, cursor pointer | — | — |
| Focus | blue outline 2px | — | — |
| Loading | disabled, opacity-50 | none | spinner (animated) |
| Error | enabled, blue bg | red banner + text | none |
| Success | disabled (optional) | none | success message |

## Testing checklist
- [ ] Tab navigation: button → link (focus visible)
- [ ] Enter key: activates button
- [ ] Mouse: click triggers OAuth redirect
- [ ] Touch: tap triggers OAuth redirect
- [ ] Error display: banner appears and dismisses
- [ ] Responsive: mobile (375px) → tablet (768px) → desktop (1280px)
- [ ] Dark mode: colors update correctly
- [ ] Reduced motion: spinner is static, transitions are instant
- [ ] Screen reader: button label + error alert announced
- [ ] Focus ring contrast: visible on both light and dark backgrounds
