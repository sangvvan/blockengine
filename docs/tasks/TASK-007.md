# TASK-007 — Create S3 avatar upload helpers

## Metadata
id           : TASK-007
traces_to    : US-003
assigned_to  : Backend Agent
status       : done
created_at   : 2026-04-20
completed_at : 2026-04-20
estimate     : 1.5h
note         : S3 helpers implemented in app/lib/storage/s3.ts

## Description
Create helper functions in `app/lib/storage/s3.ts` for S3-compatible avatar uploads. Implement presigned URL generation, file validation, and avatar URL storage/deletion logic (per ADR-003).

## Acceptance Criteria
- [ ] File created: `app/lib/storage/s3.ts`
- [ ] Function `getPresignedUploadUrl(userId: UUID, fileExt: string)` generates presigned URL
- [ ] Presigned URL expires in 15 minutes (900 seconds)
- [ ] File path pattern: `avatars/{userId}/{timestamp}.{ext}`
- [ ] Function `validateAvatarFile(file: File)` validates mime type and size
- [ ] Allowed types: image/jpeg, image/png, image/webp
- [ ] File size limit: 5MB (5242880 bytes)
- [ ] Function `deleteOldAvatar(userId: UUID)` removes old avatar from S3
- [ ] Function `updateAvatarUrl(userId: UUID, url: string)` stores URL in database
- [ ] All functions are async and handle S3 errors gracefully

## Subtasks
- [ ] Initialize S3 client with environment variables (S3_BUCKET, S3_ENDPOINT, etc.)
- [ ] Implement getPresignedUploadUrl using AWS SDK
- [ ] Implement file validation with mime-type checking
- [ ] Implement deleteOldAvatar with error handling for missing files
- [ ] Implement updateAvatarUrl query (update users.avatar_url)
- [ ] Add error logging without exposing credentials
- [ ] Export all functions for use in TASK-009 (upload action)

## Definition of Done
- [ ] Presigned URLs are time-limited and S3-signed
- [ ] MIME type validation prevents non-image uploads
- [ ] File size check happens before upload attempt
- [ ] Old avatar deletion is safe (doesn't fail if file missing)
- [ ] Avatar URL follows predictable pattern for consistency
- [ ] No credentials exposed in function signatures or errors
- [ ] Uses environment variables from .env (DATABASE_URL, S3_* vars)
- [ ] Ready for integration with TASK-009 (upload action)

## llm_execution
target       : local
model_hint   : Gemma 4
reason       : Storage utility with pure functions, follows established patterns. File validation and S3 integration are straightforward, no security logic at this layer (auth checked by route)
complexity   : simple
context_size : 1200 (S3 SDK usage, presigned URLs, file validation, error handling)
