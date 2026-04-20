# Test Plan: US-001 — User Registration via Google OAuth

## Traceability
**US**: US-001 — User Registration via Google OAuth  
**REQ**: REQ-001  
**Feature**: User registration and OAuth  
**Status**: Ready for Testing

---

## Test Cases

### AC-01: OAuth callback creates user account

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-001-01 | Happy path: New user via OAuth | A guest is on the registration page with Google OAuth configured | They click "Sign up with Google" and complete OAuth flow with valid credentials | A new user account is created with "user" role and session is established | **PENDING** |
| TC-001-02 | Missing OAuth code | OAuth callback is triggered | The callback URL is missing the authorization code parameter | A redirect occurs to /register with error=missing_code | **PENDING** |
| TC-001-03 | OAuth error response | OAuth provider returns an error | The callback receives error parameter (e.g., access_denied) | A redirect occurs to /register with the error message | **PENDING** |
| TC-001-04 | Missing state parameter | OAuth callback is triggered | The callback URL is missing the state parameter | A redirect occurs to /register with error=missing_state | **PENDING** |
| TC-001-05 | Exchange code fails | Valid code is received but token exchange fails | The exchangeCodeForIdToken function throws an error | A redirect to /register with error message occurs | **PENDING** |

### AC-02: User profile auto-populated from Google

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-002-01 | Profile fields synced | User completes OAuth registration | Account is created from Google OAuth response | User name and picture from Google are stored in user record | **PENDING** |
| TC-002-02 | Fallback name from email | Google profile has no name | User completes OAuth registration | Account is created using email prefix as fallback name | **PENDING** |
| TC-002-03 | Picture URL stored | Google profile includes picture_url | Account is created | The picture_url is stored in avatar_url field | **PENDING** |

### AC-03: Duplicate Google account is handled

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-003-01 | Existing Google ID | A user with the same Google ID already exists | They sign in via OAuth | They are logged into the existing account (no duplicate created) | **PENDING** |
| TC-003-02 | Session created for existing user | An existing user signs in via OAuth | OAuth callback processes the login | A new session is created and they are logged in | **PENDING** |

---

## Test Execution Notes

- **OAuth Configuration**: Requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env
- **Database State**: Test database must have users table with google_id, email, name, avatar_url fields
- **Session Management**: Session creation must work correctly to establish login state
- **Error Handling**: All error paths must redirect to /register with appropriate error messages

---

## Test Results Summary

| Total | Pending | Pass | Fail | Skip |
|-------|---------|------|------|------|
| 8 | 8 | 0 | 0 | 0 |

**Status**: PENDING
