# Brief for Claude Design: US-002

## What to design
A registration form where guests can sign up with email and password. The page displays a headline, form fields for email and password, real-time password validation feedback (minimum 8 characters, uppercase letter required, number required), and a "Sign up" button. Below the form is a link to the login page for returning users. On successful submission, display a "Check your email" confirmation message.

## Platform
web — responsive design, mobile-first, accessible

## Brand tokens
- Primary color: #2563EB (electric blue)
- Accent color: #7C3AED (violet)
- Background: #FFFFFF (light) / #0F172A (dark)
- Surface: #F8FAFC (light) / #1E293B (dark)
- Text: #0F172A (light) / #F1F5F9 (dark)
- Border: #E2E8F0 (light) / #334155 (dark)
- Error: #DC2626
- Success: #16A34A
- Font family: Inter, system-ui, sans-serif
- Radius scale: 8px (inputs, buttons, cards)
- Tone: Clean, editorial, developer-friendly

## Screens / states to produce
- Default / loaded: empty form, all fields ready
- Focused input: focus ring visible, label slightly emphasized
- Password validation feedback: inline checklist (8 chars ✓/✗, uppercase ✓/✗, number ✓/✗)
- Error state: duplicate email error message in red banner
- Loading: submit button shows spinner or "Creating account..." text
- Success: "Check your email to verify your account" confirmation page
- Form submission disabled: when password requirements not met

## Components to include
- Text input (email) with label
- Password input with label
- Password requirements checklist (real-time validation)
- Error message container (for duplicate email)
- Submit button (primary, filled)
- Text link to login page

## Interactions
- Type in email field → focus ring visible
- Type in password field → requirements checklist updates in real-time (green ✓ for met, grey ✗ for unmet)
- Submit button enabled only when all requirements met and email is valid format
- On submit: show loading state → validation email sent → redirect to "Check your email" page
- If duplicate email: show error banner, form stays visible for retry
- Keyboard navigation: tab through fields and button, enter to submit
- Blur on password field triggers final validation

## Acceptance from US

### AC-04: Email registration form accepts input
**Given** a guest is on the registration page
**When** they enter email and password and click "Sign up"
**Then** a validation email is sent to their inbox

### AC-05: Email validation link activates account
**Given** a user receives a validation email
**When** they click the validation link
**Then** their account is activated and they can log in

### AC-06: Duplicate email registration is rejected
**Given** a user tries to register with an existing email
**When** they submit the form
**Then** they receive an error message and account is not created

### AC-07: Password requirements enforced
**Given** a user enters a weak password
**When** they submit the form
**Then** they receive validation feedback (min 8 chars, uppercase, number)
