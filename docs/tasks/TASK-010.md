# TASK-010 — Create login form and session management route

## Metadata
id           : TASK-010
traces_to    : US-001, US-002
assigned_to  : Frontend Agent (Remix)
status       : done
created_at   : 2026-04-20
completed_at : 2026-04-20
estimate     : 1.5h

## Description
Create `app/routes/auth/login.tsx` Remix route with form for email/password login. This route handles existing user authentication, establishing sessions for both OAuth and email-registered users.

## Acceptance Criteria
- [ ] Route file created: `app/routes/auth/login.tsx`
- [ ] Form collects email and password
- [ ] Form submits via POST to action (handler in same route)
- [ ] Action looks up user by email
- [ ] Action validates password against stored hash using bcrypt.compare()
- [ ] Action checks user.activated_at is not null (email registration only)
- [ ] Action creates session and sets secure cookie (per ADR-001)
- [ ] Redirects to home page on successful login
- [ ] Shows error for invalid email or password (generic "Invalid credentials")
- [ ] Shows link to register and OAuth buttons

## Subtasks
- [ ] Create loader to redirect if already logged in
- [ ] Create form component with email and password fields
- [ ] Implement Zod validation schema
- [ ] Create action handler for login
- [ ] Implement user lookup by email
- [ ] Implement password verification using bcryptjs
- [ ] Implement session creation and cookie setting
- [ ] Add error handling and logging
- [ ] Style with Tailwind (responsive)
- [ ] Add SEO meta tags

## Definition of Done
- [ ] Password verification uses bcrypt.compare()
- [ ] Sessions created per ADR-001 (HTTP-only cookie)
- [ ] Error message is generic (doesn't reveal if email exists)
- [ ] Activated check prevents login of unvalidated email accounts
- [ ] Accessible form with proper labels
- [ ] Responsive design for mobile/desktop
- [ ] No passwords logged or exposed in errors
- [ ] Ready for integration with TASK-011 (E2E tests)

## llm_execution
target       : cloud
model_hint   : Claude Sonnet
reason       : Auth/security is HARD rule. Requires password verification (bcrypt), session creation, error handling for security concerns
complexity   : medium
context_size : 1500 (login flow, password verification, session management, error scenarios)
