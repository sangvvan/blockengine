# Interaction Notes — US-002: Register with Email

## Gestures & Interactions

### Desktop
- **Click**: focus input field, type password, requirements update
- **Tab**: navigate through form in order (email → password → button → link)
- **Enter**: submit form if button focused and enabled
- **Shift+Tab**: navigate backward through form
- **Hover**: button darkens, link underlines

### Mobile / Touch
- **Tap**: focus input, keyboard appears
- **Swipe**: page scrollable, soft keyboard slides up (OS handles)
- **Tap password field**: keyboard appears, requirements visible below
- **Tap button**: form submits if enabled (haptic feedback optional)

## Animations & Transitions

### Password requirements
- **Real-time updates**: icon color changes instantly as user types
  - Met requirement: icon becomes green (#16A34A)
  - Unmet requirement: icon stays grey (#94A3B8)
  - No animation delay — immediate visual feedback
- **Update trigger**: on every keystroke in password field

### Form state transitions
- **Button enable**: instant when all requirements met + email valid
- **Button disable**: instant when requirements unmet
- **Hover state**: background color change, 150ms ease
- **Active (click)**: scale(0.98), 100ms
- **Loading**: spinner animation infinite 1s rotation
  - **Reduced motion**: spinner static, no rotation

### Error banner
- **Appear**: fade-in 150ms
- **Dismiss**: fade-out 150ms (if close button)
- **Color transition**: no animation, instant change

### Input focus
- **Border change**: 2px solid color, 150ms
- **Shadow**: subtle elevation added, 150ms
- **No flash**: smooth transition, no jarring color shift

## Edge Cases

### Text overflow
- **Label + input width**: fits at min 375px viewport
- **Requirements text**: wraps naturally at word boundaries
- **Error message**: wraps within banner width, max 2 lines
- **Long email**: truncate in preview if necessary, full value in input
- **Button text during loading**: "Creating account..." fits without wrap

### Small screens (< 640px)
- Form padding: 16px minimum
- Input height: 44px (never reduced)
- Font size: 14px (labels), 16px (input) — never smaller
- Button height: 44px
- Requirements checklist: full width, no horizontal scroll

### Internationalization (future)
- Currently English-only
- Form labels, placeholders, error messages would be localized
- Requirements checklist text varies by language (length considerations)

### Network / Loading delays
- Submit button shows spinner + "Creating account..." for 2-3 seconds
- If request takes > 10 seconds: error "Request took too long, please try again"
- User can try again or change email

### Already has account
- User enters email of existing account
- **Server response** (AC-06): error message displayed in red banner
- User sees: "This email is already registered. Please log in instead."
- Form remains visible for email change

### Weak password
- User types password that doesn't meet requirements
- **Requirements checklist** shows unmet items in grey
- **Submit button** remains disabled (greyed out)
- User cannot submit until requirements met
- On blur: no error message (just visual feedback via checklist)

### Password too long
- No maximum enforced (reasonable limit: 128 characters)
- Requirements checklist still evaluates

### Copy/paste password
- Requirements update correctly if pasted password meets criteria
- Works same as typed password

### Password field autocomplete
- Browser may autofill password field (expected behavior)
- Requirements checklist updates based on filled value
- User may not see typing animation, but checklist will be complete
- Submit button becomes enabled if requirements met

### Email address variations
- Spaces in input: trimmed server-side
- Case-insensitive: normalized server-side
- Multiple @ symbols: format validation rejects
- Already registered differently (john@gmail vs John@Gmail): handled by server

### Success confirmation page
- **Content**: "Check your email — we've sent a verification link to user@email.com"
- **Optional actions**:
  - "Resend email" button: resends verification link (rate-limited, 60s)
  - "Change email?" link: returns to form (pre-fill email, clear password)
  - "Back to home" link: navigates to /
- **Email expiration**: link valid for 24 hours (backend behavior, not shown in UI)

### Verification link click (out of scope, but relevant)
- User clicks link in email
- Server verifies token
- If valid: account activated, redirect to login with "Account activated" message
- If expired: error message, option to resend verification email

## Accessibility Considerations

### Screen readers
- Form title announced: `<h1>`
- Labels announced for each input: `<label for="...">`
- Requirements list announced with changes: `aria-live="polite"`
- Error message announced immediately: `role="alert"`
- Button state announced: "Sign up button, disabled" when disabled

### Keyboard users
- Tab order: logical flow (email → password → button → login link)
- All controls accessible via keyboard
- No keyboard traps
- Focus ring visible at all times (2px outline)
- Enter submits form, does not just trigger button (form-level submit)

### Low vision users
- Text size: 14-16px (readable at arm's length)
- Contrast: 7:1+ for all text
- Focus ring: high contrast blue, 2px width
- Error state: red text + icon (not color-only)
- Requirements: green checkmark + text (not color-only)

### Color blindness (Deuteranopia, Protanopia)
- Requirements met/unmet: identified by checkmark/cross icon, not just color
- Error banner: identified by alert icon + text, not just red color
- Input focus: identified by border outline, not just border color shift

### Motor disabilities
- Touch target minimum: 44x44px (inputs, button)
- Click target: 24x24px (close button on banner, if present)
- No fine motor required (no sliders, no drag/drop in this flow)
- No time limits (form doesn't auto-submit or timeout)
- No double-click required (single click submits)

### Motion sensitivity
- Spinner animation: respects `prefers-reduced-motion`
  - With motion: 1s infinite rotation
  - Without motion: static icon (no animation)
- Focus transitions: respects `prefers-reduced-motion`
  - With motion: 150ms ease transitions
  - Without motion: instant changes
- Avoid: parallax, auto-playing videos, flashing

## Real-time validation feedback

### Password requirements checklist behavior
1. User starts typing password
2. After first character:
   - 8-char requirement: grey ✗ (need 7 more)
   - Uppercase requirement: grey ✗
   - Number requirement: grey ✗
   - Button: disabled
3. User types "Example1"
   - 8-char: green ✓ (8 chars met)
   - Uppercase: green ✓ (E is uppercase)
   - Number: green ✓ (1 is a number)
   - Button: enabled (all requirements met)
4. User deletes last character "Example"
   - Number: grey ✗ (no number)
   - Button: disabled immediately

### Email validation behavior
1. User types in email field
2. On blur (leaves field):
   - Format check: must contain @ and .
   - If invalid: red border, error message "Invalid email address"
   - If valid: border returns to normal
3. On submit (if email not validated):
   - Client-side: show format error
   - Server-side: check if email already registered (duplicate)

## States timeline

```
[Initial load]
Email input: empty, focused
Password input: empty, blurred
Requirements: all grey ✗, visible
Button: disabled

[User types email]
Email input: has text, valid format
Password input: still empty

[User tabs to password]
Email input: blurred
Password input: focused, cursor visible

[User types password "Test1234"]
Password input: has text
Requirements: all green ✓
Button: enabled (highlights)

[User clicks "Sign up"]
Button: "Creating account...", disabled, spinner
All inputs: disabled, opacity-50

[Server response (success)]
→ Redirect to "Check your email" page
Form hidden

[Server response (error: duplicate email)]
Email input: red border, red background
Error banner: displays above form
Button: enabled (for retry)
All other fields: enabled
```

## Testing checklist
- [ ] Tab navigation: email → password → button → link (focus visible)
- [ ] Requirements update real-time as password typed
- [ ] Button disabled until all requirements + valid email
- [ ] Submit button disabled while loading
- [ ] Email format validation on blur (shows error if invalid)
- [ ] Duplicate email error displays in red banner
- [ ] Form scrollable on mobile (< 640px)
- [ ] Touch targets: inputs & button 44x44px minimum
- [ ] Dark mode: colors correct
- [ ] Reduced motion: spinner static, transitions instant
- [ ] Screen reader: labels, requirements, error announced
- [ ] Focus ring contrast: visible light & dark backgrounds
- [ ] Hover states: button darkens, link underlines
- [ ] Loading state: spinner animates, button disabled
- [ ] Success page: confirmation message displays
- [ ] All inputs support paste + autofill
