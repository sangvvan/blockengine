# TASK-005 — Implement email registration action (password hashing + token)

## Metadata
id           : TASK-005
traces_to    : US-002
assigned_to  : Backend Agent
status       : done_pending_TASK-021
created_at   : 2026-04-20
completed_at : 2026-04-20
estimate     : 2h
note         : Code implementation complete; integration requires TASK-021 schema updates (validation_tokens table)

## Description
Create Remix action in `app/routes/auth/register.tsx` that handles email registration form submission. This action hashes the password using bcrypt (per ADR-002), stores the account with validation pending, generates an email validation token, and sends a validation email.

## Acceptance Criteria
- [ ] Action handler in register.tsx route (or separate file)
- [ ] Validates input using same Zod schema as form (TASK-004)
- [ ] Checks for duplicate email in database
- [ ] Hashes password with bcrypt (cost 12, per ADR-002)
- [ ] Creates user with password_hash and empty google_id
- [ ] Generates validation token (random string, 32 bytes hex)
- [ ] Stores validation token in database (new table or users.validation_token column)
- [ ] Sends validation email with link containing token (TASK-006 handles validation)
- [ ] Returns success message to user (instructs to check email)
- [ ] Handles errors: duplicate email, database errors, email service failures

## Subtasks
- [ ] Import bcryptjs and implement password hashing
- [ ] Create validation_tokens table or add column to users table
- [ ] Implement createUserWithEmail function in app/lib/db/users.ts
- [ ] Implement token generation (crypto.randomBytes)
- [ ] Implement email sending (integrate with email service)
- [ ] Add error handling for all failure scenarios
- [ ] Log validation events (no sensitive data)
- [ ] Test with mock email service

## Definition of Done
- [ ] Password hashing uses bcrypt with cost 12
- [ ] Validation token is cryptographically secure (32 bytes)
- [ ] Token is stored with user_id and expiration (24 hours)
- [ ] Email contains proper validation link: `/auth/validate?token={token}`
- [ ] Duplicate email returns 400 with helpful message
- [ ] No passwords logged or transmitted in plain text
- [ ] Database transaction ensures user and token are created together
- [ ] Ready for integration with TASK-006 (email validation)

## llm_execution
target       : cloud
model_hint   : Claude Sonnet
reason       : Auth/security is HARD rule. Requires password hashing (bcrypt), secure token generation, database transactions, and email service integration
complexity   : high
context_size : 2000 (password hashing, token generation, email templates, database schema, error scenarios)
