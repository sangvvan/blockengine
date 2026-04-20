# Brief for Claude Design: US-017 — Translate Blog Post to Vietnamese via AI

## What to design
A post detail page with an action button "Translate to Vietnamese" that triggers an AI translation workflow. When clicked, a loading state appears showing the translation in progress. Once complete, the page updates to show a TranslationDraftBanner notifying the author that the AI draft is ready for review, with an option to view, edit, or publish the Vietnamese version. The translation metadata should be visible (e.g., "Translated by Gemini Flash on 2026-04-20").

## Platform
Web — responsive, follows web conventions

## Brand tokens
**Primary color**      : #2563EB (electric blue)
**Accent color**       : #7C3AED (violet)
**Background**         : #FFFFFF (light), #0F172A (dark)
**Surface**            : #F8FAFC (light), #1E293B (dark)
**Text primary**       : #0F172A (light), #F1F5F9 (dark)
**Warning color**      : #D97706 (for draft banner)
**Success color**      : #16A34A (for completion)
**Font family (UI)**   : Inter, system-ui, sans-serif
**Spacing scale**      : 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64
**Radius**             : 8px (cards, banner), 4px (buttons)
**Tone**               : Clean, editorial, developer-friendly

## Screens / states to produce
1. **Post detail (English, no translation yet)** — standard post view + "Translate to Vietnamese" button below title
2. **Translation in progress** — button becomes disabled, spinner appears, overlay dims the post content slightly
3. **Translation draft received** — TranslationDraftBanner appears ("AI translation draft — review before publishing"), Vietnamese title and body shown side-by-side or in tab, "Publish Vietnamese" button available
4. **Translation error** — banner shows error message, "Retry translation" button appears
5. **Both locales published** — locale switcher in header allows toggling between EN and VI, hreflang links in meta (not visible but present)

## Components to include
- Post detail header (title, author, locale badge showing EN)
- Post body (markdown-rendered)
- "Translate to Vietnamese" action button (primary, below body)
- TranslationDraftBanner (yellow/warning, dismissible)
- Translation preview (Vietnamese title + body, read-only or in edit mode)
- LocaleBadge showing VI
- "Publish Vietnamese" button (primary, violet accent)
- Locale switcher in top nav (EN/VI toggle)
- Loading spinner (centered, with progress text "Translating...")
- Error message with retry button

## Interactions
- **Translate button click** → POST action triggered, button disables, spinner shows
- **Translation completes** → spinner disappears, banner appears with success state
- **Review translation** → author can expand preview, read Vietnamese content, dismiss banner
- **Edit translation** → click "Edit Vietnamese" → redirect to edit route for VI locale
- **Publish Vietnamese** → open confirmation dialog, then set post_locales.locale=vi, published=true
- **Retranslate** → if author clicks "Re-translate", confirm overwrite, trigger translation again
- **Locale toggle** → in top nav, switch between /blog/en/{slug} and /blog/vi/{slug}

## Accessibility
- Button has aria-label ("Translate this post to Vietnamese")
- Loading spinner has aria-live region ("Translating post to Vietnamese, please wait")
- Banner has role="alert" for screen reader announcement
- Focus retained on translate button after interaction completes
- Locale switcher has aria-current="page" on active locale

## Acceptance from US-017
### AC-01: Author initiates translation to Vietnamese
**Given** an author has a published post in English
**When** they click "Translate to Vietnamese" on the post detail page
**Then** the UI shows a loading state while Gemini Flash translates
the title and body to Vietnamese

### AC-02: Translation is stored as separate locale variant
**Given** translation completes successfully
**When** the author is redirected to the post
**Then** a new post_locales entry is created with locale=vi, translated title/body,
and translated_by metadata showing AI service name and timestamp

### AC-03: Both locales are independently accessible
**Given** a post has been translated to Vietnamese
**When** a reader requests /blog/en/{slug} and /blog/vi/{slug}
**Then** both URLs return the correct language version of the post with
proper meta tags (hreflang links for SEO)

### AC-04: Translation can be manually edited
**Given** a translation has been created
**When** the author opens /blog/vi/{slug}/edit
**Then** they can edit the Vietnamese title and body, save changes,
and the translated_by timestamp remains unchanged

### AC-05: Author can retranslate
**Given** a post already has a Vietnamese translation
**When** the author clicks "Re-translate to Vietnamese"
**Then** Gemini Flash translates the latest English version, confirms
overwrite, and replaces the existing Vietnamese content
