# TASK-002 — Implement Google OAuth callback route

## Metadata
id           : TASK-002
traces_to    : US-001
assigned_to  : Frontend Agent (Remix)
status       : done
created_at   : 2026-04-20
completed_at : 2026-04-20
estimate     : 2h

## Description
Create `app/routes/auth/google.callback.tsx` Remix route that handles the OAuth callback from Google. This route exchanges the authorization code for an ID token, extracts user data, creates or retrieves the user, and establishes a session.

## Acceptance Criteria
- [ ] Route file created: `app/routes/auth/google.callback.tsx`
- [ ] Route accepts `?code` and `?state` query parameters
- [ ] Validates state parameter to prevent CSRF attacks
- [ ] Exchanges code for ID token via Google API
- [ ] Extracts user data from ID token (email, name, picture)
- [ ] Creates new user if google_id doesn't exist
- [ ] Handles duplicate google_id (logs in existing user)
- [ ] Sets secure session cookie with user_id
- [ ] Redirects to home page on success
- [ ] Handles errors gracefully (invalid code, network errors)

## Subtasks
- [ ] Create route handler with loader function
- [ ] Implement state token validation (compare with session state)
- [ ] Implement Google API token exchange using fetch
- [ ] Parse JWT ID token (use jsonwebtoken or similar)
- [ ] Write user lookup/creation logic using getUserByGoogleId and createUserFromGoogle
- [ ] Implement session creation (store in database, set cookie)
- [ ] Add error handling and logging
- [ ] Test with mock Google responses

## Definition of Done
- [ ] Route handles all OAuth flow steps
- [ ] Validates security parameters (state, signature)
- [ ] Session is created before redirect
- [ ] No secrets are exposed in logs or errors
- [ ] Uses auth helpers from app/lib/auth/
- [ ] Integration test passes (OAuth flow → redirect to home)

## llm_execution
target       : cloud
model_hint   : Claude Sonnet
reason       : Auth/OAuth is HARD rule for cloud. Complex Remix loader with OAuth, must handle security (CSRF, JWT validation), external API integration, and session creation
complexity   : high
context_size : 2500 (OAuth flow, Google API docs, session management, error scenarios)
