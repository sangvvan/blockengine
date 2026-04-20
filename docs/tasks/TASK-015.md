# TASK-015 — Blog Post Translation UI and Locale Variants

## Metadata
id          : TASK-015
traces_to   : US-017
assigned_to : Frontend Agent
estimate    : 6 hours
status      : pending
created_at  : 2026-04-20

## Description
Build the UI for initiating translations, rendering locale variants independently, editing translations, and managing multi-language SEO (hreflang links).

## llm_execution
**target** : local
**model_hint** : google/gemma-4
**complexity** : low
**reason** : Standard Remix loader/action with locale-based routing; no complex state management
**context_size** : 4K

## Subtasks
- [ ] Update app/routes/blog/$locale.$slug.tsx loader:
  - Fetch post by (locale, slug)
  - Fetch all post_locales for that post
  - Return both primary post and available translations
- [ ] Add "Translate to Vietnamese" button on post detail:
  - Button appears only if: user is author AND no Vietnamese translation exists
  - On click: submit form to .translate action, show loading spinner
  - On success: redirect to /blog/vi/{slug} (same slug, different locale)
- [ ] Create app/routes/blog/$locale.$slug.edit.tsx for translation edit:
  - Loader: check if post has translation in this locale; if not, redirect to primary
  - Action: PUT handler updates post_locales title/body, keeps translated_by unchanged
  - Form: same as create (title + body textarea)
  - Note: translated_at timestamp does NOT update on manual edits
- [ ] Add "Re-translate" button:
  - Appears if translation already exists
  - On click: show confirmation dialog
  - Confirmation: "This will replace the existing Vietnamese translation with the latest from English"
  - Submit to .translate action, update existing post_locales record
- [ ] Update app/routes/blog/$locale.$slug.tsx meta() export:
  - Add hreflang links for all available locales
  - Example: `<link rel="alternate" hreflang="en" href="...{canonical}/en/..."/>`
  - Include `hreflang="x-default"` pointing to primary locale
- [ ] Create app/components/blog/LocaleSelector.tsx:
  - Dropdown or tabs showing available locales
  - Display: "en (Original)" and "vi (Translated)" with translation status
  - On selection: navigate to /blog/{selected_locale}/{slug}
- [ ] Update PostCard to show locale label:
  - "English" vs. "Vietnamese (AI Translated)" or "Vietnamese (Manually Edited)"

## Definition of Done
- [ ] Loader fetches post and all locales in single query (no N+1)
- [ ] hreflang links render correctly for both en and vi
- [ ] Author can only edit translations for their own posts
- [ ] Loading state visible during translation (spinner or disable button)
- [ ] Locale selector appears on all post detail pages
- [ ] Translated_by metadata displayed to readers (optional, nice-to-have)
- [ ] Both /blog/en/{slug} and /blog/vi/{slug} load correctly
- [ ] Responsive design: tabs for mobile, dropdown for desktop
- [ ] E2E test: user clicks "Translate" → loading → redirected to /blog/vi/{slug} → post visible
