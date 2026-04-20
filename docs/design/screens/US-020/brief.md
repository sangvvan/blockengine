# Brief for Claude Design: US-020

## What to design
A registration form where new users can create an account with email and password. The form includes email validation, password strength feedback, and submission states (loading, error, success). Users enter their email address, choose a strong password, confirm it, and see real-time validation feedback. After submission, they should see a success message indicating they need to verify their email (which they'll receive).

## Platform
web — responsive design, Tailwind CSS, accessible form patterns

## Brand tokens
Primary color   : #2563EB (electric blue — buttons, links)
Accent color    : #7C3AED (violet — optional highlights)
Background      : #FFFFFF (light) / #0F172A (dark)
Surface         : #F8FAFC (light cards) / #1E293B (dark cards)
Text primary    : #0F172A (light) / #F1F5F9 (dark)
Text muted      : #64748B (light) / #94A3B8 (dark)
Success         : #16A34A
Error           : #DC2626
Font family     : Inter, system-ui, sans-serif
Radius scale    : 8px cards, 4px inputs
Tone            : Clean, trustworthy, accessible

## Screens / states to produce
- Default / loaded (empty form, ready for input)
- Loading (submit button spinning, form disabled)
- Error (validation messages below each field, red border on invalid field)
- Success (confirmation message, redirect notice, optional resend button)
- Password strength feedback (weak/medium/strong indicator below password field)

## Components to include
- TextInput (email, with validation on blur)
- PasswordInput (password, with show/hide toggle)
- PasswordInput (confirm password)
- PasswordStrengthIndicator (visual meter + text: weak/medium/strong)
- Button (primary, for submit)
- ErrorMessage (below form or per-field)
- SuccessMessage (green banner after submission)
- HelperText (password requirements: min 8 chars, 1 uppercase, 1 number, 1 symbol)

## Interactions
- Email field: validate format on blur, show error inline if invalid (red border + error text)
- Password field: show strength meter in real-time as user types, indicate requirements
- Show/hide password: toggle button/icon in password field
- Confirm password: validate match on blur, show error if mismatch
- Submit button: disabled until form valid, show spinner while loading
- Error state: focus returns to first invalid field, error highlighted in red
- Success state: show checkmark icon, brief success message, countdown to redirect, "Resend email" link

## Accessibility
- Form uses semantic `<form>` with `<fieldset>` and `<legend>`
- All inputs have associated `<label>` (not placeholder-only)
- Error messages have `aria-live="polite"` for screen readers
- Password strength meter has `aria-live="assertive"` to announce changes
- Focus rings visible on all inputs and buttons (2px outline)
- Keyboard navigation: Tab through fields, Enter to submit
- Success banner has role="alert" for announcements

## Acceptance from US

### AC-01: Registration form accepts email
**Given** a user is on the registration page
**When** they enter a valid email and password, then click "Sign Up"
**Then** their email is validated (format check), password stored securely (hashed), account created with role="user", status="unverified"

### AC-02: Verification email is sent
**Given** an account is created
**When** the registration completes
**Then** a verification email is sent to the registered email address with a unique, time-limited verification link

### AC-04: Expired verification link
**Given** a verification link has expired (>24 hours)
**When** a user clicks it
**Then** they see error message, option to request new verification email
