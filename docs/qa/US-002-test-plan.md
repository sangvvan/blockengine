# Test Plan: US-002 — User Registration via Email + Validation

## Traceability
**US**: US-002 — User Registration via Email + Validation  
**REQ**: REQ-001  
**Feature**: User registration and OAuth  
**Status**: Ready for Testing

---

## Test Cases

### AC-04: Email registration form accepts input

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-004-01 | Valid registration | Guest on registration page | They enter valid email and strong password and click "Sign up" | Validation succeeds, email is sent, success response returned | **PENDING** |
| TC-004-02 | Invalid email format | Guest on registration page | They enter malformed email address | Validation fails with "Invalid email address" error | **PENDING** |
| TC-004-03 | Email too long | Guest on registration page | They enter email > 255 characters | Validation fails with "Email must be less than 255 characters" error | **PENDING** |
| TC-004-04 | Password too short | Guest on registration page | They enter password with < 8 characters | Validation fails with "Password must be at least 8 characters" error | **PENDING** |
| TC-004-05 | Missing uppercase letter | Guest on registration page | They enter password without uppercase letters | Validation fails with "Password must contain at least one uppercase letter" error | **PENDING** |
| TC-004-06 | Missing number | Guest on registration page | They enter password without numbers | Validation fails with "Password must contain at least one number" error | **PENDING** |

### AC-05: Email validation link activates account

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-005-01 | Valid validation token | User receives validation email with token | They click the validation link | Account is activated (activated_at set), token is deleted, redirect to login | **PENDING** |
| TC-005-02 | Invalid token | User has validation email | They click with invalid/expired token | Validation fails with "Invalid or expired token" error message | **PENDING** |
| TC-005-03 | Already verified account | User attempts to validate with valid token | But account was already activated | Redirect to /auth/login with message=account_already_verified | **PENDING** |
| TC-005-04 | Token not found in URL | Validation endpoint is accessed | But token parameter is missing | Returns 400 error with "Missing validation token" message | **PENDING** |
| TC-005-05 | User not found | Valid token exists but user was deleted | User tries to validate | Returns 404 with "User account not found" error | **PENDING** |

### AC-06: Duplicate email registration is rejected

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-006-01 | Email already exists | A user with the email already exists | Another user tries to register with same email | Returns 400 with "This email is already registered" error | **PENDING** |
| TC-006-02 | Case-insensitive duplicate check | Email exists as lowercase | User tries to register with uppercase version | Should be rejected (email comparison is case-insensitive) | **PENDING** |

### AC-07: Password requirements enforced

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-007-01 | Password requirements checklist | User on registration page | They type password character by character | Real-time validation feedback shows which requirements are met | **PENDING** |
| TC-007-02 | Submit disabled until valid | User on registration page | Password doesn't meet requirements | Submit button remains disabled | **PENDING** |
| TC-007-03 | Submit enabled when valid | User on registration page | Password meets all requirements (8+ chars, uppercase, number) | Submit button becomes enabled | **PENDING** |
| TC-007-04 | Password hashing on server | Valid registration submitted | Server receives password | Password is hashed with bcrypt (cost factor 12), never stored plain text | **PENDING** |

---

## Test Execution Notes

- **Email Service**: Requires SMTP/email provider configured for sending validation emails
- **Database State**: Test database must have users and validation_tokens tables
- **Zod Validation**: Client and server-side validation must match
- **Bcrypt Hashing**: All passwords must be hashed before storage
- **Validation Token**: Must be randomly generated and securely stored with user_id

---

## Test Results Summary

| Total | Pending | Pass | Fail | Skip |
|-------|---------|------|------|------|
| 13 | 13 | 0 | 0 | 0 |

**Status**: PENDING
