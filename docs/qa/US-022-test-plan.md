# Test Plan: US-022 — Session Management and Login Persistence

## Traceability
US: US-022 — Session Management and Login Persistence
REQ: REQ-009
Traces to: AC-01 through AC-06

## Test Cases

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-001 | Session created on email login | User completes email login | Login endpoint processes credentials | Session created with user ID, role, created_at, expires_at in secure storage (signed cookie or DB) | pending |
| TC-002 | Session created on OAuth | User completes OAuth flow | OAuth callback succeeds | Session created with user ID, role, created_at, expires_at | pending |
| TC-003 | Session persists across page navigation | User is logged in | User navigates to /blog, /forum, /user/profile | Session maintained on each page, user ID available in Remix loaders without re-authentication | pending |
| TC-004 | User info accessible in loader | User is logged in | Remix loader executes | getSession() returns user ID, role, and metadata | pending |
| TC-005 | Session persists across browser restart | User logs in | Browser closed and reopened | Session cookie/token still valid, user still logged in without re-entering credentials | pending |
| TC-006 | Session expiration check | Session created 30 days ago with no activity | User makes request (page load or API call) | Session is invalid, user logged out, redirected to login page | pending |
| TC-007 | Active session not expired early | Session created 15 days ago with recent activity | Time passes | Session remains valid until 30-day inactivity threshold | pending |
| TC-008 | Logout destroys session | User is logged in | User clicks "Log Out" button | Session destroyed in storage, session cookie cleared, user redirected to home | pending |
| TC-009 | Post-logout not authenticated | User just logged out | User tries to access protected route | Session invalid, redirect to login required | pending |
| TC-010 | Session secret configured | Application starts | SESSION_SECRET env var checked | SESSION_SECRET is set and non-empty, used for session signing | pending |
| TC-011 | Session data immutable by client | User has valid session | User attempts to modify session cookie/token | Tampered session rejected, user logged out | pending |
| TC-012 | Concurrent sessions handled | User logs in from 2 different devices | Both sessions active | Both sessions valid, either can be used to access app independently | pending |
| TC-013 | Session timeout on inactivity | User has inactive session 30 days old | User makes next request | Session expired, user redirected to login, must re-authenticate | pending |

## Notes
- Session storage: signed Remix session cookie or DB-backed with secure tokens
- Session timeout default: 30 days of inactivity
- SESSION_SECRET: min 32 characters, random, not in version control
- Logout endpoint: destroy session and clear all related cookies
- Session validation: check on every request via Remix middleware
