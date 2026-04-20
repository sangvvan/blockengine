# TASK-014 — AI Translation Integration and Post Locale Management

## Metadata
id          : TASK-014
traces_to   : US-017
assigned_to : Backend Agent
estimate    : 5 hours
status      : done
created_at  : 2026-04-20
completed_at: 2026-04-20

## Description
Integrate Gemini Flash AI for blog post translation, implement post_locales queries, and create translation action handler in Remix loader.

## llm_execution
**target** : cloud
**model_hint** : claude-sonnet-4-5
**complexity** : medium
**reason** : External service integration (Gemini Flash API); error handling and retries required; streaming vs. batch tradeoffs
**context_size** : 6K

## Subtasks
- [ ] Implement app/lib/translation/gemini.ts:
  - `translateText(text: string, targetLocale: 'vi'): Promise<string>`
    - Call Gemini Flash API with prompt: "Translate to {locale}: {text}"
    - Return translated text or throw error with retry guidance
  - `translatePost(postId, locale): Promise<string>` (fetches post, translates, returns)
  - Error handling: API rate limit, timeout, invalid language code
- [ ] Implement app/lib/db/posts.ts additions:
  - `createPostLocale(postId, locale, translatedBy): PostLocale`
  - `getPostLocale(postId, locale): PostLocale | null`
  - `updatePostLocale(postId, locale, title, body, translatedBy): PostLocale`
  - `getAllPostLocales(postId): PostLocale[]`
- [ ] Create app/routes/blog/$locale.$slug.translate.tsx action:
  - Action: POST handler for translate request
  - Validate: post is published, author is owner, no existing translation
  - Call Gemini to translate title and body
  - Save to post_locales with translated_by='gemini-flash-v1'
  - Return success with redirect to /blog/vi/{slug}
  - Handle errors: retry button, user-friendly message
- [ ] Implement retry logic:
  - If translation fails, store partial state (timestamp, error)
  - Allow user to re-initiate translate action
- [ ] Add environment variable: GEMINI_API_KEY in .env.example

## Definition of Done
- [ ] Gemini Flash integration tested with sample posts
- [ ] Translation queries are parameterized; no SQL injection risk
- [ ] post_locales table populated correctly with translated_by metadata
- [ ] Error handling prevents duplicate translations or orphaned records
- [ ] Action validates author ownership before initiating translate
- [ ] API rate limiting handled gracefully (show user-friendly error)
- [ ] Timeout set to 30 seconds per translation
- [ ] No secrets committed to repo; GEMINI_API_KEY in .env only
