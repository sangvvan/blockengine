# TASK-006 — Implement email validation endpoint

## Metadata
id           : TASK-006
traces_to    : US-002
assigned_to  : Backend Agent
status       : done_pending_TASK-021
created_at   : 2026-04-20
completed_at : 2026-04-20
estimate     : 1.5h
note         : Code implementation complete; integration requires TASK-021 schema updates (activated_at column)

## Description
Create `app/routes/auth/validate.tsx` route that validates email tokens sent in registration emails. When user clicks validation link, this route activates the account and redirects to login.

## Acceptance Criteria
- [ ] Route created: `app/routes/auth/validate.tsx` with loader (GET only)
- [ ] Accepts `?token` query parameter
- [ ] Looks up validation token in database
- [ ] Validates token exists and is not expired (< 24 hours old)
- [ ] Updates user.activated_at timestamp (marks account as active)
- [ ] Clears validation token from database
- [ ] Redirects to login page with success message
- [ ] Handles errors: invalid token, expired token, already validated
- [ ] Errors show helpful messages (don't expose internal details)

## Subtasks
- [ ] Create route handler with loader function
- [ ] Implement validateToken function in app/lib/db/users.ts
- [ ] Check token existence and expiration
- [ ] Update user account status to active
- [ ] Delete validation token record
- [ ] Implement error responses (invalid/expired token)
- [ ] Add logging for validation events
- [ ] Test with expired/invalid tokens

## Definition of Done
- [ ] Token lookup is performant (indexed query)
- [ ] Expiration check prevents old tokens from working
- [ ] Account activation is atomic (transaction)
- [ ] User can immediately log in after validation
- [ ] Error messages are user-friendly but not revealing
- [ ] Prevents double-validation (second validation attempt shows appropriate message)
- [ ] Integrates with TASK-005 (receives token from email)
- [ ] Ready for E2E test in TASK-011

## llm_execution
target       : cloud
model_hint   : Claude Sonnet
reason       : Auth/security is HARD rule. Requires secure token validation, timestamp comparison, transaction handling, and authentication state management
complexity   : medium
context_size : 1500 (token validation logic, time checks, account activation, error handling)
