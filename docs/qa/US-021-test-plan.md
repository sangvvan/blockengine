# Test Plan: US-021 — Google OAuth Registration and Callback

## Traceability
US: US-021 — Google OAuth Registration and Callback
REQ: REQ-009
Traces to: AC-01 through AC-06

## Test Cases

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-001 | OAuth button visible on registration page | User is on registration page | Page renders | "Sign up with Google" button is visible and clickable | pending |
| TC-002 | OAuth button redirects to Google consent | User is on registration page | User clicks "Sign up with Google" button | Browser redirected to Google OAuth consent screen with correct client_id and redirect_uri | pending |
| TC-003 | OAuth callback exchanges code for token | User completes Google OAuth consent | Authorization code returned to callback URL | Backend exchanges code for access token via Google API | pending |
| TC-004 | User info retrieved from Google | OAuth token obtained | Token exchange succeeds | Backend retrieves user email, name, and profile picture from Google | pending |
| TC-005 | New Google user account created | First-time Google OAuth login | User email doesn't exist in DB | New user record created with: email, name from Google, avatar_url from Google, role="user", status="verified" | pending |
| TC-006 | Duplicate Google email prevented | User with same email already exists in DB | Same Google email attempts to authenticate | Existing user account retrieved (no duplicate created), user logged into existing account | pending |
| TC-007 | Session created after OAuth | User account created or retrieved | OAuth callback completes successfully | Session created with user ID and metadata, user logged in | pending |
| TC-008 | User redirected to home after OAuth | Session created | OAuth flow completes | User redirected to home page or referrer URL, session valid | pending |
| TC-009 | OAuth consent denied handled | User on Google consent screen | User clicks "Cancel" or denies scope | Error message shown to user, option to retry or use alternative method | pending |
| TC-010 | OAuth network error handled | Google API fails | OAuth token exchange request fails | Error message shown to user, option to retry or contact support | pending |
| TC-011 | Invalid auth code rejected | Callback executed | Auth code is invalid or expired | OAuth token exchange fails, error shown to user | pending |
| TC-012 | Missing scope permissions handled | User approves minimal scopes | Consent granted but email/profile scopes missing | Error shown, user prompted to re-authenticate with required scopes | pending |
| TC-013 | Google profile picture set as avatar | Google OAuth user created | User has profile picture in Google account | Avatar URL from Google stored in user.avatar_url, accessible in profile | pending |

## Notes
- Google Client ID and Secret configured in .env
- OAuth consent screen includes required scopes: email, profile
- Callback URL must match registered URI in Google Cloud Console
- Token expiration handling: refresh token stored if provided
- Avatar URLs verified to be valid and accessible
