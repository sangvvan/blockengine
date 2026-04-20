# TASK-009 — Implement avatar upload action (presigned URL + cleanup)

## Metadata
id           : TASK-009
traces_to    : US-003
assigned_to  : Frontend Agent (Remix)
status       : done
created_at   : 2026-04-20
completed_at : 2026-04-20
estimate     : 2h

## Description
Create Remix route `app/routes/user/profile.tsx` with loader and action for avatar upload. The action generates a presigned URL for client-side S3 upload, validates the file, and handles old avatar deletion with database update.

## Acceptance Criteria
- [ ] Route created: `app/routes/user/profile.tsx` with loader and action
- [ ] Loader requires authentication (redirect to login if not logged in)
- [ ] Loader returns user profile data including current avatar_url
- [ ] Action validates file metadata (size, type) via TASK-007 helpers
- [ ] Action calls getPresignedUploadUrl to generate S3 upload URL
- [ ] Action returns presigned URL to client for direct upload
- [ ] After client completes S3 upload, action receives final S3 URL
- [ ] Action deletes old avatar from S3 using deleteOldAvatar helper
- [ ] Action updates user.avatar_url in database atomically
- [ ] Returns updated user data with new avatar_url
- [ ] Handles errors: not authenticated, invalid file, S3 errors

## Subtasks
- [ ] Create route with loader (requires user session)
- [ ] Create Zod schema for file metadata validation
- [ ] Implement action handler for presigned URL generation
- [ ] Add file validation (delegated to TASK-007 helpers)
- [ ] Implement old avatar deletion logic
- [ ] Add database update for avatar_url
- [ ] Handle errors gracefully with helpful messages
- [ ] Add loading/success states for UX feedback
- [ ] Test with mock S3 responses

## Definition of Done
- [ ] Loader checks authentication (redirects if not logged in)
- [ ] Action validates input before S3 operations
- [ ] Presigned URL is returned with correct format for client upload
- [ ] Old avatar is deleted before new one is stored
- [ ] Database and S3 remain consistent (no orphaned files)
- [ ] Error handling covers: auth, file validation, S3 errors, DB errors
- [ ] Uses helpers from TASK-007 (S3 functions)
- [ ] Uses component from TASK-008 (AvatarUpload)
- [ ] Ready for E2E test in TASK-011

## llm_execution
target       : cloud
model_hint   : Claude Sonnet
reason       : Requires authentication (hard rule for cloud), complex file handling with S3 integration, transaction coordination (delete old + update DB), error scenarios
complexity   : high
context_size : 2000 (auth checking, file validation, S3 operations, database transactions, error handling)
