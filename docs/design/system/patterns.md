# Interaction Patterns — BlockEngine Web

## Navigation
- Top nav: logo, main links, locale switcher (EN/VI), auth button
- Mobile: hamburger → slide-in drawer
- Breadcrumbs: on blog/album detail pages

## Locale switching
- Toggle between /blog/en/slug ↔ /blog/vi/slug
- If translation doesn't exist: show "Auto-translate available" button
- URL always reflects active locale

## Auth flow
- Google OAuth: redirect → callback → session → home
- Email: register form → "check your email" page → verify link → home
- Logged-out user tries protected action → redirect to login → back

## Comments
- Inline on every page, below main content
- Quote: click quote icon on any comment → composer prefills with quote
- Markdown preview toggle in composer

## Admin
- Sidebar layout: channels list | user table
- Inline editing: click cell to edit role, save on blur
- Confirm dialog before destructive actions

## Loading states
- Skeleton cards for lists
- Inline spinner for form submit
- Optimistic UI for comment post (show immediately, revert on error)

## Accessibility
- Focus rings on all interactive elements (never remove)
- Skip to main content link
- aria-labels on icon buttons
- Semantic HTML: article, nav, main, aside
