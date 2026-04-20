# TASK-011 — Create QA test plan and E2E tests for registration flows

## Metadata
id           : TASK-011
traces_to    : US-001, US-002, US-003
assigned_to  : QA Agent
status       : pending
created_at   : 2026-04-20
estimate     : 3h
depends_on   : TASK-001 (schema), TASK-002, TASK-003, TASK-004, TASK-005, TASK-006, TASK-007, TASK-008, TASK-009, TASK-010

## Description
Create comprehensive QA test plan in `docs/qa/REQ-001-test-plan.md` and implement E2E tests using Playwright covering all registration and avatar upload flows. Tests verify acceptance criteria for all three user stories.

## Acceptance Criteria
- [ ] Test plan document created with test cases for each AC
- [ ] E2E tests cover: Google OAuth flow, email registration + validation, email login, avatar upload
- [ ] Tests use Playwright fixtures for database and test user setup
- [ ] Tests verify user is logged in after successful registration
- [ ] Tests verify validation email is sent and link works
- [ ] Tests verify avatar upload updates profile and avatar displays
- [ ] Tests cover error scenarios: duplicate email, invalid password, invalid token
- [ ] Test data is isolated (no cross-test pollution)
- [ ] Tests run in CI/CD pipeline (GitHub Actions)

## Subtasks
- [ ] Create test plan document with test case table
- [ ] Write Playwright E2E tests for Google OAuth registration
- [ ] Write Playwright E2E tests for email registration flow
- [ ] Write Playwright E2E tests for email validation
- [ ] Write Playwright E2E tests for login (email/password)
- [ ] Write Playwright E2E tests for avatar upload
- [ ] Add error scenario tests (duplicate email, invalid token, etc.)
- [ ] Set up test database fixtures and cleanup
- [ ] Configure Playwright for CI/CD
- [ ] Document test execution instructions

## Definition of Done
- [ ] All AC from US-001, US-002, US-003 have at least one test case
- [ ] Tests are deterministic (no flaky tests)
- [ ] Tests clean up after themselves (delete test users, files)
- [ ] Error scenarios are covered with negative tests
- [ ] Test data is realistic (proper emails, passwords)
- [ ] Playwright config includes headless and headed modes
- [ ] Tests run in under 2 minutes total
- [ ] CI/CD integration ready (can be run on every PR)
- [ ] Test failure messages are clear and actionable

## Test Cases (examples from AC)
- TC-001a: Google OAuth registration creates user and session
- TC-001b: Google OAuth with duplicate google_id logs in existing user
- TC-002a: Email registration sends validation email
- TC-002b: Email validation link activates account
- TC-002c: Duplicate email registration rejected
- TC-002d: Password requirements enforced on registration
- TC-003a: Avatar upload creates S3 file and updates profile
- TC-003b: Avatar update replaces old image
- TC-003c: File validation rejects non-images and oversized files

## llm_execution
target       : local
model_hint   : Gemma 4
reason       : Pure test writing following established Playwright patterns. No auth/security complexity; tests call public endpoints and verify behavior
complexity   : medium
context_size : 1800 (test structure, fixtures, test cases per AC, error scenarios)
