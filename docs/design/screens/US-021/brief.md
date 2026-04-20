# Brief for Claude Design: US-021

## What to design
The registration page with an added "Sign up with Google" button. This button should be prominently displayed alongside the email registration form, offering users an alternative way to register without creating a password. The button should use Google's standard branding, trigger the OAuth flow, and handle error states gracefully (e.g., user denies consent, network failure).

## Platform
web — responsive design, Tailwind CSS, follows web OAuth button conventions

## Brand tokens
Primary color   : #2563EB (electric blue)
Accent color    : #7C3AED (violet)
Background      : #FFFFFF (light) / #0F172A (dark)
Surface         : #F8FAFC (light cards) / #1E293B (dark cards)
Text primary    : #0F172A (light) / #F1F5F9 (dark)
Text muted      : #64748B (light) / #94A3B8 (dark)
Error           : #DC2626
Font family     : Inter, system-ui, sans-serif
Radius scale    : 8px buttons
Tone            : Clean, developer-friendly, trustworthy

## Screens / states to produce
- Default / loaded (OAuth button visible below email form, divider with "or" label)
- Loading (button shows spinner, disabled)
- Redirecting (browser redirects to Google consent screen)
- Callback processing (loading state while exchanging auth code)
- Error (error message with "Try again" button for OAuth failures: user denied consent, network error, etc.)
- Success (redirect to home or referrer URL after account creation/login)

## Components to include
- GoogleOAuthButton (branded button with Google logo)
- Divider with centered "or" text between email form and OAuth button
- ErrorMessage (for OAuth failures: consent denied, network errors, account collision)
- LoadingSpinner (in button during callback processing)
- AlertBanner (explains what happens: "You'll be redirected to Google")

## Interactions
- Google OAuth button: click → redirect to Google's OAuth consent screen (with app name, requested scopes: email, profile)
- After user grants consent: browser redirects back to /auth/google.callback
- Callback handler: exchange auth code for token, fetch user info (email, name, picture), create/retrieve account, create session
- On success: redirect to home or referrer URL (transparent to user)
- On error (user denies consent): show error banner with option to retry or use email registration instead
- On error (network/server error): show error with retry button

## Accessibility
- Button has clear label: "Sign up with Google"
- Google logo is decorative (img role="presentation" or icon without aria-label if redundant)
- Error messages have `aria-live="polite"` for announcements
- Focus ring visible on button (2px outline)
- Keyboard navigation: Tab to button, Enter/Space to click
- Success/error states announced to screen readers

## Additional notes
- Google OAuth button should follow Google's OAuth design guidelines (Google logo + text)
- Callback URL: https://{domain}/auth/google.callback (configured in Google Cloud Console)
- Session created after successful OAuth (user is logged in immediately)
- Duplicate accounts prevented: if email already exists, login instead of create
- No separate "Sign up with Google" vs "Sign in with Google" — use consistent label

## Acceptance from US

### AC-01: OAuth button on registration page
**Given** a user is on the registration page
**When** they see the "Sign up with Google" button
**Then** clicking it redirects to Google's OAuth consent screen

### AC-02: Google OAuth flow completes
**Given** a user completes Google OAuth consent
**When** they are redirected back to the app callback URL
**Then** the callback endpoint exchanges the auth code for an access token, retrieves user info (email, name, profile picture)

### AC-03: New Google user account created
**Given** a Google user authenticates for the first time
**When** their email doesn't exist in the DB
**Then** a new user account is created with role="user", status="verified", name and avatar synced from Google profile

### AC-04: Duplicate Google account prevented
**Given** a user with the same Google email already exists
**When** they authenticate via Google OAuth
**Then** they are logged into the existing account (no duplicate user created)

### AC-05: Session created and user logged in
**Given** an OAuth callback succeeds
**When** user account is created or retrieved
**Then** a session is created, user is logged in, redirected to home page or referrer URL

### AC-06: OAuth errors are handled
**Given** OAuth flow fails (user denies consent, network error, etc.)
**When** error is returned
**Then** user sees error message, option to retry or use alternative method
