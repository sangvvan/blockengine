# TASK-004 — Create email registration form and route

## Metadata
id           : TASK-004
traces_to    : US-002
assigned_to  : Frontend Agent (Remix)
status       : done
created_at   : 2026-04-20
completed_at : 2026-04-20
estimate     : 2h

## Description
Create `app/routes/auth/register.tsx` Remix route with form component and Zod validation for email-based user registration. Form collects email, password, and handles client-side validation with clear feedback.

## Acceptance Criteria
- [ ] Route file created: `app/routes/auth/register.tsx` with default export as register page
- [ ] Form component accepts email and password inputs
- [ ] Client-side validation: email format, password ≥8 chars, 1 uppercase, 1 number
- [ ] Form submits to action via POST (TASK-005 will handle action)
- [ ] Zod schema validates input before sending to action
- [ ] Displays validation errors inline to user
- [ ] Handles server-side validation errors (duplicate email, etc.)
- [ ] Page includes link to login and OAuth sign-up buttons
- [ ] SEO: meta() export with proper title and description

## Subtasks
- [ ] Create loader function that ensures guest is not logged in
- [ ] Create Zod schema for registration input
- [ ] Build form component with email and password fields
- [ ] Implement client-side validation feedback
- [ ] Add form submission handling (POST to action)
- [ ] Add link to login page
- [ ] Add OAuth buttons (sign up with Google)
- [ ] Style with Tailwind CSS (responsive mobile-first)

## Definition of Done
- [ ] Form validates password requirements: ≥8 chars, 1 uppercase, 1 number
- [ ] Form prevents submission if validation fails
- [ ] Error messages are helpful (e.g., "Password must contain uppercase letter")
- [ ] Accessible HTML: proper labels, ARIA attributes
- [ ] Responsive design works on mobile and desktop
- [ ] SEO meta tags are present
- [ ] No hardcoded text (all strings are i18n ready)
- [ ] Ready for integration with TASK-005 (registration action)

## llm_execution
target       : cloud
model_hint   : Claude Sonnet
reason       : Auth/security is HARD rule for cloud. This is an authentication form with client-side validation, password requirements enforcement, and error handling from upstream action
complexity   : medium
context_size : 1500 (form design, Zod schema, validation rules, error states, SEO)
