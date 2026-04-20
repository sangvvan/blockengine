# Test Plan: US-020 — Email Registration with Validation

## Traceability
US: US-020 — Email Registration with Validation
REQ: REQ-009
Traces to: AC-01 through AC-05

## Test Cases

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-001 | Valid email and password registration | User is on registration page | User enters valid email (e.g., test@example.com) and password, clicks "Sign Up" | Email format validated, password hashed, account created with role="user", status="unverified" | pending |
| TC-002 | Invalid email format rejected | User is on registration page | User enters invalid email (e.g., "notanemail"), clicks "Sign Up" | Form shows validation error, account not created | pending |
| TC-003 | Weak password rejected | User is on registration page | User enters valid email and weak password (< 8 chars), clicks "Sign Up" | Form shows password strength error, account not created | pending |
| TC-004 | Email already registered | User is on registration page | User enters email that already exists in DB, clicks "Sign Up" | Form shows "email already registered" error, no duplicate created | pending |
| TC-005 | Verification email sent | Account created successfully | Registration completes | Verification email is sent to registered email with unique token and verification link | pending |
| TC-006 | Verification email contains valid link | Verification email received | User checks email | Email contains valid, time-limited (24 hours) verification link with unique token | pending |
| TC-007 | Email verification success | User has received verification email | User clicks verification link in email | Account status changes to "verified", user sees success message, redirected to login page | pending |
| TC-008 | Expired verification link rejected | Verification link created 24+ hours ago | User clicks expired verification link | User sees error "link expired", option to request new verification email shown | pending |
| TC-009 | Resend verification email | User has unverified account | User clicks "Resend verification email" | New verification email sent with fresh token, old token invalidated | pending |
| TC-010 | Login with verified email | Account is verified | User enters verified email and correct password on login page | Credentials validated, session created, user logged in successfully | pending |
| TC-011 | Login with unverified email blocked | Account exists but status="unverified" | User enters email and password on login page | Login fails with message "Please verify your email first" | pending |
| TC-012 | Login with wrong password | Account exists and verified | User enters correct email and wrong password | Login fails with message "invalid credentials" | pending |

## Notes
- Password strength minimum: 8 characters
- Email validation: RFC 5322 compliant
- Verification token: cryptographically secure, 32+ bytes
- Verification link expiration: 24 hours
- Resend rate limit: max 3 requests per hour per user
