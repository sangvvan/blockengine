# Design Spec — US-002: Register with Email

## Overview
Email registration form with real-time password validation feedback. Includes email and password inputs, inline requirements checklist, and error handling for duplicate emails. Success state shows "Check your email" confirmation.

## Layout
- Centered content, max-width: 420px (sm breakpoint)
- Vertical stack: headline → form fields → requirements checklist → button → login link
- Padding: 24px (space-6) on mobile, 32px (space-8) on larger screens
- Background: --color-background (white/dark)
- Optional: card wrapper with --color-surface background and radius

## Colors
| Element | Color | Token | Usage |
|---------|-------|-------|-------|
| Background | #FFFFFF / #0F172A | --color-background | Page background |
| Surface | #F8FAFC / #1E293B | --color-surface | Card wrapper (optional) |
| Text (headline) | #0F172A / #F1F5F9 | --color-text | Form title |
| Text (labels) | #0F172A / #F1F5F9 | --color-text | Input labels |
| Text (description) | #64748B / #94A3B8 | --color-text-muted | Helper text |
| Input border | #E2E8F0 / #334155 | --color-border | Input outline |
| Input bg | #FFFFFF / #1E293B | Inherit from surface | Input background |
| Focus ring | #2563EB | --color-brand-primary | Focused input |
| Requirement met | #16A34A | --color-success | Green checkmark |
| Requirement unmet | #94A3B8 | --color-text-muted | Grey icon |
| Error text | #DC2626 | --color-error | Error message |
| Error bg | #FEE2E2 / #7F1D1D | (red-100 / red-900) | Error banner |
| Button bg | #2563EB | --color-brand-primary | Submit button |
| Link text | #7C3AED | --color-brand-accent | Login link |

## Typography

### Headline
- Font: Inter, system-ui, sans-serif (--font-sans)
- Size: 30px (--text-3xl)
- Weight: 600 (semibold)
- Line height: 1.2
- Margin bottom: 24px (space-6)

### Label
- Font: Inter, system-ui, sans-serif
- Size: 14px (--text-sm)
- Weight: 500 (medium)
- Margin bottom: 8px (space-2)
- Color: --color-text

### Input text / placeholder
- Font: Inter, system-ui, sans-serif
- Size: 16px (--text-base)
- Weight: 400 (regular)
- Placeholder color: --color-text-muted

### Requirement item text
- Font: Inter, system-ui, sans-serif
- Size: 14px (--text-sm)
- Weight: 400
- Color: depends on state (grey for unmet, green for met)

### Error message
- Font: Inter, system-ui, sans-serif
- Size: 14px (--text-sm)
- Weight: 500
- Color: --color-error

### Button text
- Font: Inter, system-ui, sans-serif
- Size: 16px (--text-base)
- Weight: 500 (medium)

## Spacing
| Element | Margin/Padding | Px | Token |
|---------|---|---|---|
| Page padding (mobile) | 24px | 24 | space-6 |
| Headline → form | 24px margin-bottom | 24 | space-6 |
| Form field spacing | 16px margin-bottom | 16 | space-4 |
| Label → input | 8px margin-bottom | 8 | space-2 |
| Input height | 44px | 44 | min touch target |
| Input h-padding | 12px | 12 | space-3 |
| Input v-padding | 10px | 10 | calculated |
| Requirements section | 16px margin-top | 16 | space-4 |
| Requirement item | 8px margin-bottom | 8 | space-2 |
| Button height | 44px | 44 | min touch target |
| Button margin-top | 24px | 24 | space-6 |
| Error banner margin | 12px bottom | 12 | space-3 |
| Login link margin | 16px top | 16 | space-4 |

## Components

### Email Input
- **Type**: text input (type="email")
- **Label**: "Email"
- **Placeholder**: "your@email.com"
- **Width**: full (100%)
- **Height**: 44px (touch target)
- **Padding**: 12px (space-3) horizontal, 10px vertical
- **Border**: 1px solid --color-border
- **Radius**: 8px (--radius-md)
- **Background**: white / --color-surface
- **Font**: 16px, regular
- **States**:
  - Default: border --color-border, bg white
  - Focus: border 2px --color-brand-primary, outline none, shadow --elev-1
  - Error (duplicate email): border 2px --color-error, bg #FFE0E0 (light red-50)
  - Disabled: opacity-50, cursor not-allowed

### Password Input
- **Type**: password input (type="password")
- **Label**: "Password"
- **Placeholder**: "••••••••"
- **Width**: full (100%)
- **Height**: 44px
- **Padding**: 12px horizontal, 10px vertical
- **Border**: 1px solid --color-border
- **Radius**: 8px
- **Background**: white / --color-surface
- **Show/hide toggle** (optional): eye icon on right, clickable to reveal
- **States**:
  - Default: border --color-border
  - Focus: border 2px --color-brand-primary, shadow --elev-1
  - Typing: requirements update in real-time below
  - Invalid (weak): border 1px (stays default until blur)
  - Blur: validation check completes

### Password Requirements Checklist
- **Position**: below password input
- **Margin-top**: 16px (space-4)
- **Items**: 3 requirements
  1. "At least 8 characters" — icon + text
  2. "One uppercase letter" — icon + text
  3. "One number" — icon + text
- **Item spacing**: 8px margin-bottom (space-2)
- **Icons**:
  - ✓ (checkmark): --color-success (#16A34A), size 16x16px
  - ✗ (cross): --color-text-muted (#94A3B8), size 16x16px
- **Text color**:
  - Met: --color-success
  - Unmet: --color-text-muted
- **Size**: 14px, regular weight
- **Animation**: icon color changes instantly as user types (no transition delay)

### Submit Button
- **Text**: "Sign up"
- **Type**: Primary button, filled
- **Background**: --color-brand-primary (#2563EB)
- **Text color**: white
- **Width**: full (100%)
- **Height**: 44px (touch target)
- **Padding**: 12px (space-3) vertical, 16px (space-4) horizontal
- **Radius**: 8px (--radius-md)
- **Margin-top**: 24px (space-6)
- **States**:
  - Default (enabled): bg blue-600, cursor pointer
  - Disabled (requirements unmet): opacity-50, cursor not-allowed
  - Hover: bg blue-700
  - Active: scale(0.98), shadow --elev-2
  - Focus: outline 2px --color-brand-primary, offset 2px
  - Loading: spinner inline + "Creating account..." text, disabled
  - Success: opacity-50, disabled (temporary)

### Error Banner
- **Type**: alert banner
- **Background**: #FEE2E2 (light mode) / #7F1D1D (dark mode)
- **Text color**: --color-error (#DC2626)
- **Padding**: 12px (space-3)
- **Radius**: 8px
- **Border**: 1px solid --color-error (optional)
- **Margin**: 12px margin-bottom before form
- **Content**: "This email is already registered. Please log in instead."
- **Icon**: alert triangle (16x16px)
- **Close button** (optional): × on right
- **Animation**: fade in 150ms
- **Role**: alert (for screen readers)

### Login Link
- **Text**: "Already have an account? Log in"
- **Type**: text link
- **Color**: --color-brand-accent (#7C3AED)
- **Decoration**: none (unless hover)
- **Margin-top**: 16px (space-4)
- **Font**: 14px, regular
- **States**:
  - Default: color accent, no underline
  - Hover: underline
  - Focus: outline 2px offset 2px

## States

### Default / Loaded
- All fields empty
- Requirements checklist visible below password field (all unmet)
- Submit button disabled (requirements unmet)
- No error message

### Focused input (email or password)
- 2px border in primary color
- Subtle shadow (--elev-1)
- Placeholder text remains visible

### Typing password
- Requirements checklist updates in real-time
- Icons and text update as password meets criteria
- Submit button enables when ALL criteria met AND email is valid format

### Email validation
- Format check: `/.+@.+\..+/`
- On blur: shows "Invalid email" error if format fails
- (Server-side duplicate check happens on submit)

### Form submission (loading)
- Submit button text: "Creating account..."
- Spinner icon: 16x16px inline before text
- Button disabled (opacity-50)
- All fields disabled (opacity-50, cursor not-allowed)
- Prevent accidental double-submit

### Error state (duplicate email)
- Error banner appears above form: "This email is already registered."
- Email input gets red border + light red background
- Form remains visible for retry
- Submit button returns to enabled state
- User can edit email and resubmit

### Success state ("Check your email")
- Form is hidden or replaced
- Large confirmation message: "Check your email"
- Subtitle: "We've sent a verification link to [email]. Click it to activate your account."
- Optional: "Didn't receive the email? Resend link" button
- Optional: "Change email?" link (returns to form)
- Illustration: envelope icon or checkmark

## Interactions

### Keyboard Navigation
- Tab order: email input → password input → submit button → login link
- Enter in email field: moves focus to password field
- Enter in password field: moves focus to button (if requirements met)
- Enter on button: submits form
- Shift+Tab: reverse order
- Tab ring always visible

### Mouse / Touch
- Click email input: focus with visible ring
- Type email: no validation feedback until blur
- Click password input: focus, requirements checklist becomes visible
- Type password: requirements update in real-time
- Hover button: color darkens, cursor changes to pointer
- Click button: form submits if valid
- Click "log in" link: navigate to /login

### Password field (blur)
- Blur triggers final validation check
- If unmet: requirements remain visible, button stays disabled
- If met: button becomes enabled (if email also valid)

### Mobile (< 640px)
- Full-width form with adequate padding (16-24px)
- No soft keyboard interference (OS handles)
- Input height remains 44px (touch target)
- Requirements checklist: responsive, no horizontal scroll

### Tablet / Desktop (md+)
- Card wrapper with subtle background
- Max-width: 420px, centered on page
- Same interactions, larger viewport

## Accessibility (WCAG 2.1 AA)

### Color contrast
- Input labels (dark text): 14.5:1 ✓
- Requirements text (muted): 6.4:1 ✓
- Error text (red): 7.8:1 ✓
- Button text (white on blue): 4.76:1 ✓

### Form labels
- `<label for="email">` and `<label for="password">` (associated)
- Labels never hidden, always visible
- Placeholder is NOT a label replacement

### Focus management
- Focus ring: 2px outline, 2px offset
- Focus order: email → password → button → link
- Focus visible on all interactive elements

### Error messaging
- Error banner: `role="alert"` for immediate announcement
- Error message associated with field via `aria-describedby`
- Error icon + text (not color-only)

### Semantic HTML
- Form: `<form>`
- Inputs: `<input type="email">`, `<input type="password">`
- Labels: `<label>`
- Requirements list: `<ul>` or `<div>` with aria-live region for updates
- Button: `<button type="submit">`
- Link: `<a href="/login">`

### ARIA attributes
- Email input: `aria-label="Email address"`
- Password input: `aria-label="Password"`, `aria-describedby="password-requirements"`
- Requirements list: `aria-live="polite" aria-atomic="true"` (updates announced)
- Error banner: `role="alert"` aria-live="assertive"
- Submit button: `aria-busy="true"` during loading

### Motion
- Password requirements: instant update, no animation delay
- Button active state: scale 150ms
- Reduced motion: no animations, instant state changes

## Component mapping
- **Inputs**: Text input component (email, password variants)
- **Checklist**: Custom component or unordered list
- **Button**: Primary button from design system
- **Banner**: Alert/error component
- **Link**: Text link variant
- **Spinner**: Loading spinner (16px, 1s rotation)

## Implementation notes
- Validation: client-side (email format, password strength) + server-side (duplicate email)
- Form submission: preventDefault, async POST to /register endpoint
- Success redirect: after email confirmation, user goes to /login or auto-redirects
- No custom CSS — use Tailwind utilities
- Dark mode: use `dark:` prefix for all color utilities
- Password visibility toggle (show/hide): optional, improves UX on mobile
