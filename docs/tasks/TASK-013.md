# TASK-013 — Blog Post Creation and Management UI

## Metadata
id          : TASK-013
traces_to   : US-016
assigned_to : Frontend Agent
estimate    : 6 hours
status      : pending
created_at  : 2026-04-20

## Description
Build the blog post creation and management UI, including create form, draft list, edit form, and publish button with proper ownership validation and responsive design.

## llm_execution
**target** : local
**model_hint** : google/gemma-4
**complexity** : low
**reason** : Standard Remix form components with basic loader/action; no complex state management or external APIs
**context_size** : 4K

## Subtasks
- [ ] Create app/routes/blog/create.tsx:
  - Loader: redirect unauthenticated users; return existing draft (optional)
  - Action: POST handler validates form, creates/updates draft post, redirects to edit
  - Render: form with title input, body textarea (Markdown), tags input, publish button
- [ ] Create app/routes/blog/_index.tsx:
  - Loader: fetch authenticated user's posts (drafts + published), paginated
  - Render: filter tabs (Drafts | Published), post list with edit/delete buttons, create new button
- [ ] Create app/routes/blog/$locale.$slug.tsx (reader view):
  - Loader: fetch published post by locale+slug; return 404 if not published
  - Render: post title, body (render Markdown), tags, publication date, comments section
  - Meta export: SEO title, description, og: tags, canonical link
- [ ] Create app/routes/blog/$locale.$slug.edit.tsx (author edit):
  - Loader: fetch post, check author ownership
  - Action: PUT handler updates post, keeps draft status until publish action
  - Render: same form as create.tsx but pre-populated
- [ ] Create app/components/blog/PostForm.tsx:
  - TextInput for title
  - Textarea for body (Markdown editor or plain textarea with help text)
  - TagInput component (delegated to US-019)
  - Loading state during submit
  - Error display
- [ ] Create app/components/blog/PostCard.tsx:
  - Display: title, first 100 chars of body, tags, publication date
  - Footer: edit, publish, delete buttons (conditional on status)
- [ ] Implement middleware to check author ownership on edit/delete actions
- [ ] Add Zod validation schema for post form (TASK-019 may enhance with meta_description)

## Definition of Done
- [ ] Routes follow Remix conventions with proper TypeScript types
- [ ] Loader returns 404 for unpublished posts on /blog/{locale}/{slug}
- [ ] Author ownership validated on all edit/delete operations
- [ ] Form validation uses Zod; errors displayed to user
- [ ] Responsive design: mobile-first, works on phone/tablet/desktop
- [ ] No hardcoded locale strings; always from URL params
- [ ] All components render without errors
- [ ] E2E test ready: create draft → edit → publish → visible at /blog/{locale}/{slug}
