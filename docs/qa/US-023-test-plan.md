# Test Plan: US-023 — User Profile Initialization on Registration

## Traceability
US: US-023 — User Profile Initialization on Registration
REQ: REQ-009
Traces to: AC-01 through AC-06

## Test Cases

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-001 | Email registration creates user record | User registers via email | Registration completes | User record inserted with: id, email, name (optional), avatar_url (null), role="user", locale="en", created_at | pending |
| TC-002 | OAuth registration creates user record | User registers via Google OAuth | OAuth callback succeeds | User record inserted with email, name, avatar_url from Google, role="user", locale="en" (or browser locale if vi), created_at | pending |
| TC-003 | Google profile synced to user record | Google user authenticates | User data retrieved from Google | name field populated from Google profile, avatar_url populated from Google profile picture URL | pending |
| TC-004 | Locale defaults to English | User registers (email or OAuth) | Account created | locale field defaults to "en" | pending |
| TC-005 | Locale synced from browser for OAuth | User with browser locale="vi" authenticates via OAuth | Google profile retrieved | locale set to "vi" if browser language is Vietnamese, else "en" | pending |
| TC-006 | Email registration name is optional | User registers with email, no name provided | Registration completes | name field is null or auto-generated from email prefix, no error | pending |
| TC-007 | OAuth registration name required | User authenticates via Google | Google profile has name | name field populated from Google profile, required and not empty | pending |
| TC-008 | User role set to non-admin | User completes registration | Account created | role="user" (not "admin", not "moderator"), verified in DB and session | pending |
| TC-009 | User can view profile page | Newly registered user | User navigates to /user/profile | Profile page displays: name, email, avatar (if set), locale, role, created_at | pending |
| TC-010 | Profile shows all fields | User on /user/profile | Profile page renders | All fields visible: name, email, avatar URL, locale, role, created_at timestamp | pending |
| TC-011 | User can edit name | User on profile page | User updates name field and clicks save | Changes saved to DB, reflected on next profile page load | pending |
| TC-012 | User can edit locale | User on profile page | User changes locale from en to vi and saves | Changes saved to DB, UI language updates on next page reload | pending |
| TC-013 | User can upload avatar | User on profile page | User uploads image file | Image stored in S3-compatible storage, avatar_url updated in user record, displayed in profile | pending |
| TC-014 | Session updated after profile edit | User edits profile | Profile changes saved | Session updated if needed (e.g., if locale changed), reflected on next request | pending |
| TC-015 | Role is immutable | User on profile page | User is not shown option to change role | No edit control for role field, role cannot be changed via API | pending |

## Notes
- User ID: UUID or auto-increment primary key
- Default locale: "en" (English)
- Available locales: "en", "vi"
- Avatar storage: S3-compatible endpoint
- Role values: "user" (default), "admin", "moderator"
- Profile edit endpoint validates and sanitizes input
