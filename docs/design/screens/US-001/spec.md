# Design Spec — US-001: Register with Google OAuth

## Overview
Registration page with Google OAuth as the primary sign-up method. Minimal, welcoming design emphasizing single entry point.

## Layout
- Centered content, max-width: 400px (sm breakpoint)
- Vertical stack: logo → headline → description → button → login link
- Padding: 24px (space-6) on mobile, 32px (space-8) on larger screens
- Background: --color-background (white/dark)

## Colors
| Element | Color | Token | Usage |
|---------|-------|-------|-------|
| Background | #FFFFFF / #0F172A | --color-background | Page background |
| Card/Surface | #F8FAFC / #1E293B | --color-surface | Optional card wrapper |
| Text (headline) | #0F172A / #F1F5F9 | --color-text | Primary heading |
| Text (description) | #64748B / #94A3B8 | --color-text-muted | Secondary text |
| Button bg | #2563EB | --color-brand-primary | Google OAuth button |
| Button hover | #1D4ED8 | (lightened for dark mode) | Hover state |
| Link text | #7C3AED | --color-brand-accent | Login link |

## Typography

### Headline
- Font: Inter, system-ui, sans-serif (--font-sans)
- Size: 30px (--text-3xl from scale 12/14/16/18/20/24/30/36/48px)
- Weight: 600 (semibold)
- Line height: 1.2
- Margin bottom: 12px (space-3)

### Description
- Font: Inter, system-ui, sans-serif
- Size: 16px (--text-base)
- Weight: 400 (regular)
- Line height: 1.6
- Color: --color-text-muted
- Margin bottom: 24px (space-6)

### Button text
- Font: Inter, system-ui, sans-serif
- Size: 16px (--text-base)
- Weight: 500 (medium)

### Login link
- Font: Inter, system-ui, sans-serif
- Size: 14px (--text-sm)
- Weight: 400
- Decoration: underline on hover
- Margin top: 16px (space-4)

## Spacing
| Element | Margin/Padding | Px | Token |
|---------|---|---|---|
| Page padding (mobile) | 24px | 24 | space-6 |
| Page padding (md+) | 32px | 32 | space-8 |
| Headline → description | 12px margin-bottom | 12 | space-3 |
| Description → button | 24px margin-bottom | 24 | space-6 |
| Button → login link | 16px margin-top | 16 | space-4 |
| Button height | 44px | 44 | min touch target |
| Button h-padding | 16px | 16 | space-4 |

## Components

### Google OAuth Button
- **Type**: Primary button, filled
- **Background**: --color-brand-primary (#2563EB)
- **Text color**: white
- **Radius**: 8px (--radius-md from components.md)
- **Height**: 44px (touch target)
- **Width**: full (100%)
- **Padding**: 12px (space-3) vertical, 16px (space-4) horizontal
- **Icon**: Google logo 20x20px, left-aligned
- **Icon spacing**: 8px (space-2) between icon and text
- **States**:
  - Default: bg-blue-600
  - Hover: bg-blue-700, cursor pointer
  - Active: scale(0.98), shadow --elev-2
  - Focus: outline 2px solid --color-brand-primary, offset 2px (visible focus ring)
  - Disabled: opacity-50, cursor not-allowed

### Login Link
- **Text**: "Already have an account? Log in"
- **Decoration**: none by default
- **States**:
  - Hover: underline
  - Focus: outline 2px solid --color-brand-accent, offset 2px

### Logo Section (optional)
- **Size**: 48px × 48px
- **Margin**: 0 auto, margin-bottom 32px (space-8)
- **Display**: centered

## States

### Default / Loaded
- All elements visible
- Button enabled and interactive
- No error message

### Loading
- Button shows inline spinner (16px × 16px) or text "Signing in..."
- Button disabled (opacity-50, cursor not-allowed)
- Spinner animation: 1s rotation loop

### Error (OAuth callback failed)
- Error banner appears above button
- Background: #FEE2E2 (light) / #7F1D1D (dark) — red-100/red-900
- Text: --color-error (#DC2626)
- Padding: 12px (space-3)
- Radius: 8px (--radius-md)
- Margin bottom: 16px (space-4)
- Message example: "Sign-up failed. Please try again."
- Close button (×) on right, if dismissible

### Success (before redirect)
- Optional: "Redirecting to BlockEngine..." message
- Subtle success indicator or animation

## Interactions

### Keyboard Navigation
- Tab order: button → login link (if visible)
- Enter on button: triggers OAuth flow
- Tab ring always visible (never remove)

### Mouse / Touch
- Click button: redirect to Google OAuth consent screen
- OAuth callback completes → backend creates account → redirect to home
- Browser back button from OAuth: return to registration page

### Mobile (< 640px)
- Full width button with adequate padding
- Text size remains 16px (no reduction below min readable size)
- No fixed positioning, scrollable content

### Responsive (640px+)
- Centered card layout maintained
- Max-width constraint preserved

## Accessibility (WCAG 2.1 AA)

### Color contrast
- Button text (white) on blue: 4.76:1 ✓
- Headline (dark text) on white: 14.5:1 ✓
- Description (muted) on white: 6.4:1 ✓
- Link (accent) on white: 7.2:1 ✓

### Focus management
- Focus ring: 2px outline, 2px offset
- Focus order: button → link (logical flow)
- Never remove focus indicators

### Semantics
- Headline: `<h1>`
- Description: `<p>`
- Button: `<button>` with `aria-label="Sign up with Google"`
- Link: `<a href="/login">` with semantic text

### Motion
- Spinner animation: prefers-reduced-motion respected (slower or static)

## Component mapping
- **Button**: Primary button from design system
- **Link**: Text link variant
- **Layout**: Flexbox centered container
- **Icon**: Google logo (external asset or inlined SVG)

## Implementation notes
- No custom CSS — use Tailwind utilities
- Responsive: mobile-first, enhance for md+ screens
- Dark mode: use Tailwind `dark:` prefix
- Error message uses semantic HTML (role="alert" if needed)
- Loading state managed by form submission handler
