# TASK-008 — Create avatar upload form and profile component

## Metadata
id           : TASK-008
traces_to    : US-003
assigned_to  : Frontend Agent (Remix)
status       : done
created_at   : 2026-04-20
completed_at : 2026-04-20
estimate     : 1.5h
note         : Components integrated into app/routes/user/profile.tsx

## Description
Create React components for user profile with avatar display and upload form. Includes `app/components/ui/AvatarUpload.tsx` (form component) and `app/components/user/ProfileCard.tsx` (display component). These are pure components with no business logic.

## Acceptance Criteria
- [ ] Component `AvatarUpload.tsx`: file input, preview, upload button
- [ ] Component `ProfileCard.tsx`: displays user info and avatar image
- [ ] AvatarUpload shows validation feedback (file size, type)
- [ ] Preview image displays before upload
- [ ] Upload button disabled during upload (loading state)
- [ ] ProfileCard displays avatar image with alt text
- [ ] Avatar URL is used if present, fallback to default/initials
- [ ] Responsive design for mobile and desktop
- [ ] Accessible: proper labels, ARIA attributes
- [ ] Styled with Tailwind CSS only (no inline styles)

## Subtasks
- [ ] Create AvatarUpload component with form state
- [ ] Implement file input with accept=".jpg,.jpeg,.png,.webp"
- [ ] Add client-side validation (display error messages)
- [ ] Implement image preview using FileReader API
- [ ] Create ProfileCard component with avatar display
- [ ] Add fallback avatar (default image or user initials)
- [ ] Style both components with responsive Tailwind CSS
- [ ] Export components for use in routes

## Definition of Done
- [ ] Components are functional (React), no class components
- [ ] No API calls in components (actions handle this)
- [ ] Props are typed with TypeScript
- [ ] Responsive: works on mobile (320px) and desktop (1920px)
- [ ] Accessible: labels, alt text, semantic HTML
- [ ] No hardcoded text (ready for i18n)
- [ ] Tailwind classes only, no custom CSS
- [ ] Ready for integration with TASK-009 (upload action)

## llm_execution
target       : local
model_hint   : Gemma 4
reason       : Pure React components with no business logic, straightforward UI following Tailwind conventions. No auth/security, basic state management
complexity   : simple
context_size : 1000 (React component structure, form handling, CSS, accessibility)
