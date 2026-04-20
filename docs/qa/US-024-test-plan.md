# Test Plan: US-024 — Email Verification and Resend Logic

## Traceability
US: US-024 — Email Verification and Resend Logic
REQ: REQ-009
Traces to: AC-01 through AC-06

## Test Cases

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-001 | Verification token generated | User registers via email | Account creation completes | Unique, cryptographically secure token generated (32+ bytes), stored in DB with user_id, expires_at (24 hours), created_at | pending |
| TC-002 | Token stored securely in DB | Token generated | Token stored in database | Token stored as hashed value (not plain text), unhashable for security | pending |
| TC-003 | Verification email sent | Account created | Registration completes | Verification email sent to registered email address | pending |
| TC-004 | Verification email contains link | Verification email sent | Email received | Email contains verification link with token parameter (e.g., /auth/verify?token=...) | pending |
| TC-005 | Verification link valid for 24 hours | Token created | 23 hours pass | Verification link still valid and clickable | pending |
| TC-006 | Token expired after 24 hours | Token created | 24+ hours pass | Token considered expired, verification link no longer works | pending |
| TC-007 | Verification email contains instructions | Email sent | User receives email | Email includes clear instructions: "Click the link below to verify your email" | pending |
| TC-008 | Token validated on click | User clicks verification link | /auth/validate endpoint called with token | Token validated: exists in DB, not expired, matches user | pending |
| TC-009 | User status updated to verified | Token valid and not expired | /auth/validate called | User.status changed to "verified", verified_at timestamp set, DB persisted | pending |
| TC-010 | Verification success message shown | Verification succeeds | /auth/validate completes | User sees success message "Email verified successfully" | pending |
| TC-011 | User redirected to login after verification | Token validated successfully | Verification completes | User redirected to login page or onboarding flow | pending |
| TC-012 | Expired token rejected | Token expired (24+ hours) | User clicks verification link | User sees error "verification link expired" | pending |
| TC-013 | Resend option shown on expired link | Verification link expired | User clicks expired link | User sees error with option to "Resend verification email" | pending |
| TC-014 | Resend generates new token | User clicks resend | New token generation | New token created, old token invalidated, stored in DB | pending |
| TC-015 | Resend email sent | New token generated | Email service called | New verification email sent with fresh token and link | pending |
| TC-016 | Already verified user re-verifies | User already verified | Clicks old verification link | User sees success message "Already verified", no status change | pending |
| TC-017 | Resend rate limited | User requests resend multiple times | Resend endpoint called > 3 times in 1 hour | Request rejected with message "Too many resend requests, try again in X minutes" | pending |
| TC-018 | Unverified user cannot login | Account created, not verified | User enters email/password on login | Login fails with message "Please verify your email to continue" | pending |
| TC-019 | Verified user can login | Account verified | User enters email/password on login | Login succeeds, session created | pending |
| TC-020 | Token not exposed in error messages | Invalid token provided | /auth/validate called with invalid token | Error message does not contain or hint at token value | pending |

## Notes
- Token generation: use crypto.randomBytes (Node.js) or equivalent secure random
- Token hashing: bcrypt or Argon2 (same algorithm as password hashing)
- Token length: 32+ bytes (256+ bits entropy)
- Verification token storage: separate table (verification_tokens) with user_id FK
- Expiration window: exactly 24 hours from creation
- Resend rate limit: per-user, max 3 requests per 60 minutes
- Verification endpoint: /auth/verify or /auth/validate (check implementation)
