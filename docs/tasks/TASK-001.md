# TASK-001 — Create users and sessions tables migration

## Metadata
id           : TASK-001
traces_to    : US-001, US-002
assigned_to  : Backend Agent
status       : pending
created_at   : 2026-04-20
estimate     : 1h

## Description
Create initial PostgreSQL migration file for users and sessions tables. This migration establishes the core authentication schema needed for both Google OAuth and email registration flows.

## Acceptance Criteria
- [ ] Migration file created: `db/migrations/20260420_create_users_and_sessions_tables.sql`
- [ ] `users` table has: id (UUID), email (unique), name, password_hash (nullable), avatar_url, role (default 'user'), locale (default 'en'), google_id (nullable, unique), created_at, updated_at
- [ ] `sessions` table has: id (UUID), user_id (FK to users), token (unique), expires_at, created_at
- [ ] Proper indexes on email, google_id, user_id (FK)
- [ ] Migration is idempotent (CREATE IF NOT EXISTS)
- [ ] Constraints: email not null, role check constraint, unique (email) where google_id is null (allow duplicates if OAuth only)

## Subtasks
- [ ] Design schema based on CLAUDE.md and ADR-001
- [ ] Write CREATE TABLE users with all required columns and constraints
- [ ] Write CREATE TABLE sessions with TTL index on expires_at
- [ ] Add indexes for fast lookups (email, google_id, sessions.user_id)
- [ ] Test migration syntax is valid PostgreSQL 15

## Definition of Done
- [ ] Migration file follows naming convention (YYYYMMDD_description.sql)
- [ ] File is placed in db/migrations/ directory
- [ ] No hardcoded values or passwords
- [ ] Includes rollback comments (DROP TABLE IF EXISTS)
- [ ] Ready to be applied to development database

## llm_execution
target       : local
model_hint   : Gemma 4
reason       : Pure SQL schema with no business logic, follows standard migration pattern
complexity   : simple
context_size : 500 (schema design only)
