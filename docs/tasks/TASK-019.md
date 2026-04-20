# TASK-019 — Tag Input Component and SEO Meta Tag Rendering

## Metadata
id          : TASK-019
traces_to   : US-019
assigned_to : Frontend Agent
estimate    : 5 hours
status      : pending
created_at  : 2026-04-20

## Description
Build the tag input component with autocomplete and implement SEO meta tag rendering in Remix route meta() exports for blog posts.

## llm_execution
**target** : local
**model_hint** : google/gemma-4
**complexity** : low
**reason** : Standard React component with form input; Remix meta() export is straightforward
**context_size** : 4K

## Subtasks
- [ ] Create app/components/blog/TagInput.tsx:
  - Input: TextInput for typing tags
  - Fetch: on user type, call loader action for autocomplete suggestions
  - Dropdown: show suggestions below input, click to select
  - Selected tags: display as removable chips above input
  - Max tags: 10 tags allowed per post
  - Validation: tag length 2-50 characters
  - Props: value (string[]), onChange (callback), suggestions (string[]), loading (bool)
  - Keyboard: Enter to add, Backspace to remove last tag
- [ ] Update app/routes/blog/create.tsx and edit.tsx:
  - Loader: fetch tag autocomplete suggestions
  - Pass tags and suggestions to PostForm
  - PostForm uses TagInput component
  - Form validation: enforce max 10 tags
- [ ] Create app/components/blog/MetaDescriptionInput.tsx (simple textarea):
  - Textarea with 160 character limit
  - Character counter below input: "120 / 160"
  - Placeholder: "Optional. Improves SEO. Auto-generated from post body if empty."
  - Props: value (string), onChange (callback)
- [ ] Add meta tag rendering to app/routes/blog/$locale.$slug.tsx:
  - Import generateMetaTags, generateHrefLangLinks from app/lib/seo/meta.ts
  - meta() export returns:
    - title: from generateMetaTags
    - description: from generateMetaTags
    - og:title, og:description, og:url, og:type, og:image: from generateMetaTags
    - hreflang links: from generateHrefLangLinks
    - canonical link
  - Remix will render these in <head>
- [ ] Add meta tags to post list (blog/_index.tsx):
  - title: "Blog - BlockEngine"
  - description: "Discover stories in English and Vietnamese"
  - og:title, og:description, og:type: "website"
  - canonical: https://blockengine.com/blog
- [ ] Styling (Tailwind):
  - TagInput: pills/chips with blue background, white text, 'x' remove button
  - Autocomplete dropdown: white bg, shadow, rounded corners, hover highlight
  - MetaDescriptionInput: border, rounded, focus ring
  - Character counter: gray text, turns orange at 80% capacity
- [ ] Accessibility:
  - TagInput: label, ARIA attributes for combobox pattern
  - MetaDescriptionInput: label with character limit info
  - Error messages: role="alert"

## Definition of Done
- [ ] TagInput renders with selected tags as chips
- [ ] Autocomplete dropdown appears on user input
- [ ] Max 10 tags enforced; visual feedback at limit
- [ ] MetaDescriptionInput shows character count and limit
- [ ] Meta tags render in HTML head (view source in browser)
- [ ] hreflang links present for both en and vi variants
- [ ] Canonical link points to correct locale variant
- [ ] Mobile: tags wrap, input full-width
- [ ] Desktop: tags inline, autocomplete dropdown aligned
- [ ] No flickering or layout shift during autocomplete load
- [ ] E2E test: user adds tags → suggestions appear → tag selected → saved correctly
- [ ] E2E test: user views published post → meta tags visible in head
