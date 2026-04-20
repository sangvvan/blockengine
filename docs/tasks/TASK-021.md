# TASK-021 — Add email validation schema and google_id column

## Metadata
id           : TASK-021
traces_to    : US-001, US-002
assigned_to  : Backend Agent
status       : done
created_at   : 2026-04-20
completed_at : 2026-04-20
estimate     : 1h
note         : Schema already implemented in 001_initial_schema.sql (google_id, activated_at, validation_tokens)

## Description
Create PostgreSQL migration to add missing schema components for email registration and Google OAuth. Add `google_id` column to users table (per ADR-005), `activated_at` column for email account status, and create `validation_tokens` table for email validation token storage.

## Acceptance Criteria
- [ ] Migration file created: `db/migrations/20260420_add_oauth_and_email_validation_schema.sql`
- [ ] Add `google_id VARCHAR(255) UNIQUE NULL` to users table
- [ ] Add `activated_at TIMESTAMP NULL` to users table (tracks email validation completion)
- [ ] Create `validation_tokens` table with: id (UUID), user_id (FK), token (VARCHAR, unique), expires_at (TIMESTAMP), created_at (TIMESTAMP)
- [ ] Add index on validation_tokens.token for fast lookup
- [ ] Add index on validation_tokens.expires_at for cleanup queries
- [ ] Migrations are idempotent (use ALTER TABLE IF NOT EXISTS syntax)
- [ ] Includes rollback/removal comments

## Subtasks
- [ ] Design schema based on ADR-005 and implementation expectations
- [ ] Add google_id column with UNIQUE constraint (allowing NULL for email-only users)
- [ ] Add activated_at column (NULL = not activated, has value = activated)
- [ ] Create validation_tokens table with all required columns
- [ ] Add indexes for token lookup and expiration cleanup
- [ ] Test migration syntax against PostgreSQL 15
- [ ] Verify schema matches expectations in app/lib/db/users.ts and app/lib/db/validation-tokens.ts

## Definition of Done
- [ ] Migration file follows naming convention (YYYYMMDD_description.sql)
- [ ] File is placed in db/migrations/ directory
- [ ] Migrations are idempotent (safe to run multiple times)
- [ ] google_id uniqueness allows NULL values (for email users)
- [ ] activated_at can be NULL (for unactivated email registrations)
- [ ] validation_tokens table supports 24-hour token expiration
- [ ] Ready to be applied to development database
- [ ] Existing data in users table handles new columns (no data loss)

## Dependencies
- Depends on: ADR-005 (OAuth strategy decision)
- Blocks: TASK-003 (OAuth user lookup), TASK-005 (Email registration action), TASK-006 (Email validation)

## llm_execution
target       : local
model_hint   : Gemma 4
reason       : Pure SQL schema migration with no business logic. Straightforward ALTER TABLE and CREATE TABLE following database migration patterns
complexity   : simple
context_size : 800 (schema design, migration pattern, constraints, indexes)

