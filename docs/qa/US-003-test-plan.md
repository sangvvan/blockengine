# Test Plan: US-003 — Avatar Upload to S3

## Traceability
**US**: US-003 — Avatar Upload to S3  
**REQ**: REQ-001  
**Feature**: User registration and OAuth  
**Status**: Ready for Testing

---

## Test Cases

### AC-08: Avatar upload form on user profile

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-008-01 | Upload form visible | Logged-in user visits /user/profile | Page loads | Avatar upload section is visible with file input and button | **PENDING** |
| TC-008-02 | Unauthenticated redirect | Guest visits /user/profile | Request is made without session token | Redirect to /auth/login occurs (403 or 401) | **PENDING** |
| TC-008-03 | File selected and preview shown | User selects image file | File is chosen via file input | Preview of selected image is displayed before upload | **PENDING** |
| TC-008-04 | Presigned URL obtained | User submits file for upload | Avatar upload action is triggered with file metadata | Server returns presignedUrl and timestamp in response | **PENDING** |
| TC-008-05 | File uploaded to S3 | Presigned URL is received | User uploads file directly to S3 using presigned URL | S3 returns 200 OK response | **PENDING** |
| TC-008-06 | Database updated with new URL | File upload to S3 succeeds | Client notifies server with timestamp and extension | User record avatar_url is updated with new S3 URL | **PENDING** |

### AC-09: Image validation before upload

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-009-01 | Valid JPEG accepted | User selects JPEG image | File validation is performed | Validation passes, image/jpeg MIME type accepted | **PENDING** |
| TC-009-02 | Valid PNG accepted | User selects PNG image | File validation is performed | Validation passes, image/png MIME type accepted | **PENDING** |
| TC-009-03 | Valid WebP accepted | User selects WebP image | File validation is performed | Validation passes, image/webp MIME type accepted | **PENDING** |
| TC-009-04 | Non-image rejected | User selects text file or PDF | File validation is performed | Validation fails with "Invalid file type" error | **PENDING** |
| TC-009-05 | File size under 5MB | User selects 3MB image | File validation is performed | Validation passes, file size acceptable | **PENDING** |
| TC-009-06 | File size over 5MB | User selects 6MB image | File validation is performed | Validation fails with "File exceeds 5MB limit" error | **PENDING** |
| TC-009-07 | Zero-byte file rejected | User somehow submits 0-byte file | File validation is performed | Validation fails, file size must be > 0 | **PENDING** |

### AC-10: Avatar displayed in profile and comments

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-010-01 | Avatar shown in profile | User has uploaded avatar | They visit their profile page | Avatar is displayed with correct S3 URL | **PENDING** |
| TC-010-02 | Avatar shown in comments | User has avatar and posts a comment | Comment is displayed | User avatar appears next to comment | **PENDING** |
| TC-010-03 | S3 URL is accessible | Avatar URL is stored | External request to S3 URL is made | Image loads successfully from S3 | **PENDING** |
| TC-010-04 | Avatar displays at correct size | Avatar is uploaded | Profile component displays it | Avatar displays at 24x24 or intended size (rounded, cropped) | **PENDING** |
| TC-010-05 | No avatar shows placeholder | User has no avatar | Profile page is viewed | Placeholder or no image is shown gracefully | **PENDING** |

### AC-11: Avatar update replaces old image

| ID | Scenario | Given | When | Then | Result |
|----|----------|-------|------|------|--------|
| TC-011-01 | Old avatar deleted from S3 | User already has an avatar | They upload a new one | Old avatar object is deleted from S3 | **PENDING** |
| TC-011-02 | New avatar URL stored | User already has an avatar | They upload replacement image | New avatar_url replaces old one in database | **PENDING** |
| TC-011-03 | Multiple uploads succeed | User uploads avatar multiple times | Each upload happens sequentially | Each previous avatar is cleaned up, only latest stored | **PENDING** |
| TC-011-04 | Failed delete doesn't prevent update | Old avatar delete fails | New avatar upload succeeds | Database is updated with new URL (resilient to cleanup failure) | **PENDING** |

---

## Test Execution Notes

- **S3 Configuration**: Requires S3_BUCKET, S3_ENDPOINT, S3_ACCESS_KEY, S3_SECRET_KEY in .env
- **Presigned URLs**: URLs must expire after appropriate time (typically 15-30 minutes)
- **File Validation**: Server-side validation required (not just client-side)
- **Database**: users table must have avatar_url column
- **Authentication**: All avatar operations require valid session
- **MIME Types**: Accept jpeg, png, webp only (validate server-side)
- **File Size**: Enforce 5MB limit server-side

---

## Test Results Summary

| Total | Pending | Pass | Fail | Skip |
|-------|---------|------|------|------|
| 20 | 20 | 0 | 0 | 0 |

**Status**: PENDING
