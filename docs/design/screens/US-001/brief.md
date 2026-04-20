# Brief for Claude Design: US-001

## What to design
A registration page where guests can sign up via Google OAuth. The page displays the BlockEngine logo, a headline ("Create an account"), a description, and a prominent "Sign up with Google" button. The design should be welcoming and minimal, emphasizing the single OAuth entry point. The page may also include a link to the login page for returning users.

## Platform
web — responsive design, mobile-first, accessible

## Brand tokens
- Primary color: #2563EB (electric blue)
- Accent color: #7C3AED (violet)
- Background: #FFFFFF (light) / #0F172A (dark)
- Surface: #F8FAFC (light) / #1E293B (dark)
- Text: #0F172A (light) / #F1F5F9 (dark)
- Text muted: #64748B (light) / #94A3B8 (dark)
- Font family: Inter, system-ui, sans-serif
- Radius scale: 8px (cards, buttons)
- Tone: Clean, editorial, developer-friendly

## Screens / states to produce
- Default / loaded: full registration page with OAuth button
- Loading: button shows spinner or "Signing in..." state
- Error: message if OAuth callback fails (network, user denied)
- Success redirect: confirmation before redirecting to home

## Components to include
- Button (primary, filled) for "Sign up with Google"
- Text link to login page
- Optional: branding / logo section at top
- Error message container (if needed)

## Interactions
- Click "Sign up with Google" → redirect to Google OAuth consent → callback
- On successful callback: session created → redirect to home
- Keyboard navigation: tab through button, enter to activate
- Focus ring visible on button (never remove)

## Acceptance from US

### AC-01: OAuth callback creates user account
**Given** a guest is on the registration page
**When** they click "Sign up with Google" and complete OAuth flow
**Then** their account is created with "user" role and they are logged in

### AC-02: User profile auto-populated from Google
**Given** a user completes OAuth registration
**When** their account is created
**Then** their name and profile picture are synced from Google account

### AC-03: Duplicate Google account is handled
**Given** a user with the same Google email already exists
**When** they attempt to sign in via OAuth
**Then** they are logged into the existing account (no duplicate created)
