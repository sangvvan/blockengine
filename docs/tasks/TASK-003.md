# TASK-003 — Implement user creation and lookup for Google OAuth

## Metadata
id           : TASK-003
traces_to    : US-001
assigned_to  : Backend Agent
status       : done
created_at   : 2026-04-20
completed_at : 2026-04-20
estimate     : 1h
note         : User helpers implemented in app/lib/db/users.ts (getUserByGoogleId, createUserFromGoogle)

## Description
Create database helper functions in `app/lib/db/users.ts` to support Google OAuth registration. Implement user lookup by google_id and user creation from Google profile data. **Depends on: TASK-021 (adds google_id column to users table)**

## Acceptance Criteria
- [ ] File created: `app/lib/db/users.ts`
- [ ] Function `getUserByGoogleId(googleId: string)` returns user or null
- [ ] Function `createUserFromGoogle(data: { googleId, email, name, picture })` creates user and returns it
- [ ] createUserFromGoogle handles unique constraint on google_id
- [ ] Functions use parameterized queries (no string interpolation)
- [ ] Avatar URL is stored from Google picture URL if provided
- [ ] Default role is 'user'
- [ ] Default locale is 'en'
- [ ] Both functions are async and handle database errors

## Subtasks
- [ ] Create app/lib/db/users.ts file
- [ ] Implement getUserByGoogleId query
- [ ] Implement createUserFromGoogle query with proper error handling
- [ ] Export both functions for use in TASK-002
- [ ] Add TypeScript types for input/output

## Definition of Done
- [ ] Functions follow Micro ORM pattern (pure SQL, parameterized)
- [ ] No ORM framework used (as per CLAUDE.md convention)
- [ ] Queries are properly parameterized (using $1, $2, etc.)
- [ ] Functions handle NULL values correctly
- [ ] Error messages are descriptive for debugging
- [ ] Ready for integration with TASK-002 (google.callback route)

## llm_execution
target       : local
model_hint   : Gemma 4
reason       : Pure SQL queries following established Micro ORM pattern. No security/auth complexity at this layer, straightforward CRUD following CLAUDE.md conventions
complexity   : simple
context_size : 1000 (SQL queries, user schema, error handling)
