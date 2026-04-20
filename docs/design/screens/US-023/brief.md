# Brief for Claude Design: US-023

## What to design
A user profile page where newly registered users can view and edit their profile information. The page should display their name, email, avatar, language preference (locale), role (read-only), and account creation date. Users should be able to edit their name, upload/change their avatar, and switch their preferred language (English or Vietnamese). Changes should be saved immediately and reflected across the app.

## Platform
web — responsive design, Tailwind CSS, accessible form patterns

## Brand tokens
Primary color   : #2563EB (electric blue)
Accent color    : #7C3AED (violet)
Background      : #FFFFFF (light) / #0F172A (dark)
Surface         : #F8FAFC (light cards) / #1E293B (dark cards)
Text primary    : #0F172A (light) / #F1F5F9 (dark)
Text muted      : #64748B (light) / #94A3B8 (dark)
Success         : #16A34A
Error           : #DC2626
Font family     : Inter, system-ui, sans-serif
Radius scale    : 12px avatar, 8px cards
Tone            : Clean, professional, accessible

## Screens / states to produce
- Default / loaded (view mode: all fields displayed, edit buttons visible)
- Edit mode (inline editing for name and locale; avatar upload zone)
- Loading (submit button spinner, form disabled during save)
- Success (toast notification "Profile updated", fields revert to view mode)
- Error (validation/save error, stays in edit mode, error message displayed)
- Avatar uploading (preview image before save, drag/drop zone, progress indicator)

## Components to include
- AvatarDisplay (circular, large: 120px, with initials fallback if no image)
- AvatarUpload (drag/drop zone, max 2MB, image preview before save)
- TextInput (name, editable)
- Select/Dropdown (locale: EN / VI)
- ReadOnlyField (email, role, created_at — display only, no edit)
- Button (primary: Save Changes, secondary: Cancel, minimal: Edit)
- SuccessToast (top-right, auto-dismiss after 3s)
- ErrorMessage (inline, below failed field or form-level)
- FormSection (grouping: Avatar | Personal Info | Preferences)

## Interactions
- View mode: "Edit" button → enables edit mode
- Edit mode: name and locale fields become editable, avatar shows upload zone
- Avatar upload: drag image or click to select, preview appears, save on form submit
- Locale selector: dropdown with EN / VI, visual indicator (English / Tiếng Việt)
- Save button: click → validates form, uploads avatar (if changed), updates DB, shows success toast, reverts to view mode
- Cancel button: discards unsaved changes, reverts to view mode
- On success: session updated if locale changed (for i18n on next page load)

## Accessibility
- Form uses semantic `<form>` with `<fieldset>` for sections
- All inputs have associated `<label>` elements
- Edit buttons have aria-label: "Edit name" / "Edit locale"
- Avatar upload has aria-label: "Upload new profile picture"
- Readonly fields marked with aria-disabled="true"
- Focus rings visible on all interactive elements
- Success/error toasts have role="alert" for announcements
- Color not sole indicator: use icons + text (e.g., green checkmark + "Saved")

## Responsive design
- Mobile (< 640px): single column layout, larger touch targets (48px min)
- Tablet (640px–1024px): two-column layout for fields
- Desktop (> 1024px): three-column layout with avatar on left
- Avatar: scales from 80px (mobile) to 120px (desktop)

## Additional notes
- Email field is display-only (cannot change registered email, would need separate flow)
- Role is display-only (always "user" for newly registered users)
- created_at displayed in readable format (e.g., "Joined April 20, 2026")
- Avatar upload integrated with S3-compatible storage (backend handles)
- Locale change affects URL on next navigation (/blog/en/slug → /blog/vi/slug)
- Save is optimistic: form updates immediately, session updated on next request

## Acceptance from US

### AC-01: User record created with defaults
**Given** a user completes registration (email or OAuth)
**When** their account is created
**Then** a user record is inserted with: id, email, name, avatar_url, role="user", locale="en" (default), created_at

### AC-05: User can view their profile
**Given** a newly registered user
**When** they navigate to /user/profile
**Then** their profile page displays: name, email, avatar, locale, role, created_at, edit options

### AC-06: User can edit profile (name, locale, avatar)
**Given** a registered user is on their profile page
**When** they update name or locale
**Then** changes are saved to DB, reflected on next page load, session updated if needed
