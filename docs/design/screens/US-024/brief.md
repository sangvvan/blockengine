# Brief for Claude Design: US-024

## What to design
An email verification page where users verify their email address by clicking a link or entering a token. The page confirms successful verification, provides a resend option if the link expired or user didn't receive the email, and handles error states clearly. After successful verification, the user is redirected to login to create their session.

## Platform
web — responsive design, Tailwind CSS, accessible form patterns

## Brand tokens
Primary color   : #2563EB (electric blue)
Accent color    : #7C3AED (violet)
Background      : #FFFFFF (light) / #0F172A (dark)
Surface         : #F8FAFC (light cards) / #1E293B (dark cards)
Text primary    : #0F172A (light) / #F1F5F9 (dark)
Text muted      : #64748B (light) / #94A3B8 (dark)
Success         : #16A34A
Error           : #DC2626
Warning         : #D97706
Font family     : Inter, system-ui, sans-serif
Radius scale    : 8px cards, 4px buttons
Tone            : Reassuring, clear, helpful

## Screens / states to produce
- Loading (verification in progress, spinner + "Verifying your email...")
- Success (checkmark icon, success message, "Email verified!", auto-redirect countdown to login)
- Error: Expired link (red warning, explanation, "Resend verification email" button)
- Error: Invalid/missing token (red error, explanation, "Back to registration" link)
- Error: Already verified (blue info, "Your email is already verified", "Go to login" button)
- Resend loading (button shows spinner, disabled, "Sending...")
- Resend success (toast notification "Verification email sent", brief countdown)

## Components to include
- Icon (checkmark for success, exclamation for error, info circle for already verified)
- Heading (clear status message: "Email verified!" / "Link expired" / "Invalid link")
- BodyText (explanation of what to do next)
- Button (primary: "Resend verification email" or "Go to login", secondary: "Back to registration")
- Toast (success notification after resend)
- ErrorMessage (inline, explaining why verification failed)
- LoadingSpinner (during initial verification and resend)
- CountdownTimer (optional, shows "Redirecting to login in X seconds")

## Interactions
- Page loads with token from URL (query param: ?token=xyz)
- Automatic verification: exchange token for account status update
- Success: show checkmark, message, auto-redirect to login after 3 seconds (or manual "Go to login" button)
- Expired/invalid: show error, explain the issue, offer resend or retry
- Resend button: click → generate new token, send new email, show success toast, disable button for 60s (rate-limit)
- Already verified: show friendly message, offer login link

## Accessibility
- Page title reflects status (e.g., "Email verified" in `<title>`)
- Success/error icons have alt text or aria-label
- Status message has role="alert" for screen reader announcements
- Focus management: on error, focus moves to "Resend" button
- Keyboard navigation: Tab through buttons, Enter/Space to activate
- Color not sole indicator: use icons + text

## Responsive design
- Mobile: centered card (max-width 400px), larger touch targets
- Desktop: centered in viewport, same max-width
- All text responsive (adjusts for readability)

## Rate limiting
- Resend button: disabled for 60s after click (countdown timer shown)
- Max 3 resend requests per user per hour (backend enforces, frontend shows "Too many requests" error if exceeded)

## Additional notes
- Token validation happens server-side (no client-side token verification)
- Verification link format: `https://{domain}/auth/verify?token={secure_token}`
- Already-verified flow: if user clicks verified link again, show friendly message (not error)
- Session NOT created on verification (user must login separately to create session)
- Resend email sends from same email service as initial registration email

## Acceptance from US

### AC-02: Verification email with link sent
**Given** a verification token is generated
**When** the registration completes
**Then** an email is sent to the registered address containing: unique verification link (contains token), link valid for 24 hours, clear instructions

### AC-03: Token validated on verification
**Given** a user clicks verification link
**When** the /auth/validate endpoint is called with the token
**Then** token is validated (exists, not expired, matches user), user status changed to "verified", DB record updated with verified_at timestamp

### AC-04: Expired token rejected
**Given** a verification token has expired (>24 hours old)
**When** a user clicks the verification link
**Then** user sees error message, option to request a new verification email

### AC-05: Resend verification email
**Given** a user hasn't verified their email
**When** they click "Resend verification email" (on login error or from email)
**Then** a new token is generated, old token invalidated, new email sent with fresh verification link

### AC-06: Verified user cannot re-verify
**Given** a user is already verified
**When** they click an old verification link
**Then** they see success message (already verified), redirected appropriately
