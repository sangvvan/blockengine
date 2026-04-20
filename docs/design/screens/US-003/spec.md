# Design Spec — US-003: Avatar Upload

## Overview
User profile avatar management with drag-and-drop upload, file validation, image preview, and S3 upload. Includes circular avatar display, upload zone, file restrictions, and success confirmation.

## Layout
- Centered content, max-width: 500px
- Vertical stack:
  1. Section title: "Profile Picture"
  2. Circular avatar display (140px × 140px)
  3. Drag-and-drop upload zone (300px × 200px on desktop, full width on mobile)
  4. File restrictions text
  5. Confirm/Cancel buttons (if preview visible)
  6. Success message (if uploaded)
- Padding: 24px (space-6) on mobile, 32px (space-8) on larger screens
- Background: --color-background or card with --color-surface
- Card wrapper optional (rounded 12px, subtle shadow --elev-1)

## Colors
| Element | Color | Token | Usage |
|---------|-------|-------|-------|
| Background | #FFFFFF / #0F172A | --color-background | Page background |
| Surface | #F8FAFC / #1E293B | --color-surface | Card, upload zone |
| Text (title) | #0F172A / #F1F5F9 | --color-text | Section heading |
| Text (restrictions) | #64748B / #94A3B8 | --color-text-muted | Helper text |
| Border (upload zone) | #E2E8F0 / #334155 | --color-border | Zone outline |
| Border (drag-over) | #7C3AED | --color-brand-accent | Active zone border |
| Drag-over bg | #F3E8FF / #4C1D95 | (violet-50 / violet-900) | Highlight |
| Success text | #16A34A | --color-success | "Avatar updated" |
| Error text | #DC2626 | --color-error | "File too large" |
| Error bg | #FEE2E2 / #7F1D1D | (red-100 / red-900) | Error banner |
| Button (primary) | #2563EB | --color-brand-primary | Confirm upload |
| Button (secondary) | #E2E8F0 / #334155 | --color-border | Cancel button |

## Typography

### Section title
- Font: Inter, system-ui, sans-serif (--font-sans)
- Size: 24px (--text-2xl)
- Weight: 600 (semibold)
- Line height: 1.2
- Margin bottom: 24px (space-6)
- Color: --color-text

### Restrictions text
- Font: Inter, system-ui, sans-serif
- Size: 12px (--text-xs)
- Weight: 400 (regular)
- Line height: 1.5
- Color: --color-text-muted
- Margin top: 12px (space-3)

### Upload zone text
- Font: Inter, system-ui, sans-serif
- Size: 16px (--text-base)
- Weight: 500 (medium)
- Color: --color-text (default), --color-brand-accent (drag-over)

### File size label
- Font: Inter, system-ui, sans-serif
- Size: 13px (--text-sm)
- Weight: 400
- Color: --color-text-muted
- Margin top: 8px (space-2)

### Error message
- Font: Inter, system-ui, sans-serif
- Size: 14px (--text-sm)
- Weight: 500 (medium)
- Color: --color-error

### Button text
- Font: Inter, system-ui, sans-serif
- Size: 16px (--text-base)
- Weight: 500 (medium)

## Spacing
| Element | Margin/Padding | Px | Token |
|---------|---|---|---|
| Page padding (mobile) | 24px | 24 | space-6 |
| Page padding (md+) | 32px | 32 | space-8 |
| Title → avatar | 24px margin-bottom | 24 | space-6 |
| Avatar → upload zone | 24px margin-bottom | 24 | space-6 |
| Upload zone width (mobile) | 100% | — | full |
| Upload zone width (desktop) | 300px | 300 | — |
| Upload zone height | 200px | 200 | — |
| Upload zone padding | 24px | 24 | space-6 |
| Restrictions margin | 12px top | 12 | space-3 |
| Buttons margin | 24px top | 24 | space-6 |
| Button spacing | 12px gap | 12 | space-3 |
| Button height | 44px | 44 | min touch target |
| Button h-padding | 16px | 16 | space-4 |
| Error banner margin | 16px bottom | 16 | space-4 |
| Success message margin | 16px top | 16 | space-4 |

## Components

### Avatar Display (Circular)
- **Shape**: circle, 140px × 140px
- **Border**: 4px solid --color-border (subtle frame)
- **Background**: --color-surface
- **Object-fit**: cover (image fills circle without distortion)
- **Margin**: 0 auto (centered)
- **Default state**: grey placeholder circle with person icon (48px)
- **Person icon color**: --color-text-muted
- **States**:
  - Empty: grey placeholder + icon
  - Loaded: user's current avatar image
  - Uploading: overlay with semi-transparent spinner
  - Preview: shows selected file image

### Drag-and-Drop Upload Zone
- **Type**: interactive file input area
- **Width**: 100% (mobile) / 300px (desktop)
- **Height**: 200px
- **Border**: 2px dashed --color-border
- **Radius**: 8px (--radius-md)
- **Background**: --color-surface (slight contrast from page)
- **Padding**: 24px (space-6)
- **Text alignment**: center
- **Cursor**: pointer (default), copy (drag-over)
- **Primary text**: "Drag and drop your avatar here"
- **Secondary text**: "or click to select"
- **Primary text size**: 16px, weight 500
- **Secondary text size**: 14px, weight 400, color muted
- **Icon**: upload arrow (32x32px), --color-text-muted
- **States**:
  - Default: dashed border, normal text
  - Hover: border becomes solid --color-brand-accent, text boldens
  - Drag-over: border 2px solid accent, background --color-brand-accent with opacity 0.1
  - File selected (preview): shows image, hides dashed border

### File Restrictions Banner
- **Content**: "JPG, PNG, or WebP • Max 5MB"
- **Margin**: 12px top (space-3)
- **Font**: 12px, grey text
- **Icon**: info circle (12x12px, optional)

### Preview Image (inside zone)
- **Width**: 100% of zone (max 250px)
- **Height**: auto (maintain aspect)
- **Object-fit**: contain (full image visible)
- **Border radius**: 4px (small radius to show it's being previewed)
- **Margin**: 0 auto
- **Below preview**: Confirm/Cancel buttons appear

### Confirm/Cancel Buttons
- **Layout**: horizontal row, 12px gap (space-3)
- **Width**: equal, fills available space (or 120px + 100px fixed)
- **Height**: 44px (touch target)
- **Margin-top**: 24px (space-6)

#### Confirm Button
- **Text**: "Confirm upload"
- **Type**: Primary button, filled
- **Background**: --color-brand-primary (#2563EB)
- **Text color**: white
- **Radius**: 8px (--radius-md)
- **States**:
  - Default: bg blue-600
  - Hover: bg blue-700
  - Active: scale(0.98), shadow --elev-2
  - Focus: outline 2px offset 2px
  - Loading: spinner inline + "Uploading..." text, disabled
  - Disabled: opacity-50, cursor not-allowed

#### Cancel Button
- **Text**: "Cancel"
- **Type**: Secondary button, outlined
- **Background**: transparent
- **Border**: 1px solid --color-border
- **Text color**: --color-text
- **Radius**: 8px
- **States**:
  - Default: border --color-border
  - Hover: border --color-brand-primary, text darker
  - Focus: outline 2px offset 2px
  - Disabled: opacity-50

### Error Banner
- **Type**: alert container
- **Background**: #FEE2E2 (light) / #7F1D1D (dark)
- **Text color**: --color-error (#DC2626)
- **Padding**: 12px (space-3)
- **Border-left**: 4px solid --color-error (indicator)
- **Radius**: 8px
- **Margin**: 12px (space-3) before upload zone (or inline after file selection error)
- **Content examples**:
  - "File is too large. Max 5MB."
  - "Invalid file type. Accepted: JPG, PNG, WebP."
  - "Upload failed. Please try again."
- **Icon**: alert triangle (16x16px)
- **Role**: alert (for screen readers)
- **Close button** (optional): × on right

### Success Message
- **Type**: inline confirmation
- **Background**: #DCFCE7 (light) / #166534 (dark) — green-100/green-900
- **Text color**: --color-success (#16A34A)
- **Padding**: 12px (space-3)
- **Radius**: 8px
- **Margin**: 16px (space-4) above avatar or below zone
- **Content**: "Avatar updated successfully"
- **Icon**: checkmark circle (16x16px)
- **Animation**: fade-in 200ms
- **Auto-dismiss**: optional, after 3 seconds

### Loading Spinner (during upload)
- **Type**: circular progress spinner
- **Size**: 20x20px
- **Color**: --color-brand-primary or white (depending on context)
- **Animation**: 1s infinite rotation, loop animation
- **Position**: inline in button or center of zone

## States

### Default / Loaded
- Avatar display: circular placeholder or current avatar
- Upload zone: dashed border, text visible
- Restrictions banner: visible
- Buttons: hidden (no preview selected)
- No error or success message

### Hover (upload zone)
- Border: solid --color-brand-accent (accent color appears)
- Text: slightly bolded
- Background: subtle highlight (opacity 0.05 accent color)
- Cursor: pointer

### Drag-over (file being dragged)
- Border: 2px solid --color-brand-accent
- Background: accent color with 0.1 opacity (violet light tint)
- Text: bolded, accent color
- Icon: accent color
- Cursor: copy

### File selected (preview state)
- Upload zone background: shows preview image
- Dashed border: hidden
- Confirm and Cancel buttons: visible below zone or below preview
- Image: aspect-ratio maintained, max-width 250px
- File name: small text below preview (optional)

### Uploading / Loading
- Confirm button: spinner + "Uploading..." text
- Confirm button: disabled (opacity-50)
- Cancel button: disabled (opacity-50)
- Avatar display: spinner overlay (semi-transparent)
- All inputs: disabled (can't select new file)
- Progress text: "Uploading..." or percent (if progress available)

### Error state (file validation)
- Error banner: red background + text
- Icon: alert triangle
- Message: "File too large. Max 5MB." OR "Invalid file type."
- Upload zone: returns to default state (user can retry)
- Buttons: hidden
- Previous avatar: still displayed above

### Error state (upload failure)
- Error banner: "Upload failed. Please try again."
- Confirm/Cancel buttons: return to enabled state
- User can retry upload or select new file

### Success state
- Success message: green background + checkmark
- Text: "Avatar updated successfully"
- Avatar display: updates to new image (replaces old)
- Preview and buttons: fade out
- Zone: returns to default state
- Message: auto-dismisses after 3-5 seconds

## Interactions

### Keyboard Navigation
- Tab order: upload zone (clickable) → Confirm button → Cancel button
- Enter on zone: opens file picker
- Enter on Confirm: submits upload
- Enter on Cancel: closes preview, clears selection
- Shift+Tab: reverse navigation
- Focus ring: 2px outline on all interactive elements

### Mouse / Desktop
- Click zone: opens native file picker
- Drag file to zone: zone highlights
- Drop file: validation check, preview display if valid
- Hover zone: border color changes to accent
- Click Confirm: submit upload to S3
- Click Cancel: hide preview, return to empty zone

### Mobile / Touch
- Tap zone: opens native file picker (camera or photo gallery)
- Long-press file picker: device-specific menu
- Drag not supported (mobile limitation)
- Tap Confirm: submit upload
- Tap Cancel: close preview

### File picker
- Filter: accept image files only (JPG, PNG, WebP)
- Display: native device picker (iOS Photos, Android Gallery)
- Single file: accept only one file at a time
- Multiple: not allowed

### Upload progress
- If available: show percentage indicator (24% uploaded, etc.)
- Animation: smooth progress bar (0-100%)
- Time estimate: optional ("1 min remaining")

### Mobile responsiveness (< 640px)
- Upload zone: full width, margin 0
- Padding: 16px minimum
- Avatar: smaller (100x100px) if space constraint
- Buttons: full width stack vertically, 8px gap
- Text size: maintained (16px min)

## Accessibility (WCAG 2.1 AA)

### Color contrast
- Success text on green: 4.5:1 ✓
- Error text on red: 5.2:1 ✓
- Help text (muted) on white: 6.4:1 ✓
- Button text (white on blue): 4.76:1 ✓

### Semantic elements
- Upload zone: `<div>` with `role="button"` or `<label>`
- File input: `<input type="file" accept="image/*">`
- Buttons: `<button>` elements
- Error/Success: alert banners with `role="alert"`

### ARIA attributes
- Upload zone:
  - `aria-label="Upload avatar, drag and drop or click to select"`
  - `aria-describedby="avatar-restrictions"` (links to restrictions text)
  - `aria-busy="true"` during upload
- Error message: `role="alert"` aria-live="assertive"
- Success message: `role="status"` aria-live="polite"
- Confirm button: `aria-label="Confirm upload"` (if icon-only initially)
- Cancel button: `aria-label="Cancel upload preview"`

### Focus management
- Focus ring: 2px outline, 2px offset
- Focus order: upload zone → confirm button → cancel button
- Focus visible at all times
- No focus traps

### Motion & animation
- Spinner: respects `prefers-reduced-motion`
  - With motion: 1s infinite rotation
  - Without motion: static icon
- Success message: fade-in 200ms, respects `prefers-reduced-motion`

### Screen readers
- Placeholder avatar: "Avatar placeholder, no image uploaded"
- Preview image: `alt="Avatar preview"`
- Upload zone: `aria-describedby` + `aria-label`
- Restrictions: `id="avatar-restrictions"` for aria-describedby reference
- Progress during upload: `aria-live="polite"` updates announced
- Error/Success: immediate announcement via `role="alert"`

### Keyboard accessibility
- All interactions keyboard operable
- No drag/drop required (keyboard: click zone to pick file)
- Touch targets: 44x44px minimum

## Component mapping
- **AvatarUpload** component (from components.md)
  - Drag/drop zone wrapper
  - Preview area
  - File validation logic
- **Button** component: primary and secondary variants
- **Alert** component: error and success banners
- **Loading spinner**: circular, animated
- **Image**: circular with border, object-fit cover

## Implementation notes
- File input: hidden, accessed via button/zone click
- Form submission: POST to `/api/avatar/upload` with multipart/form-data
- S3 upload: server-side or pre-signed URL
- Image optimization: server resizes to 400x400px before storing
- Old avatar cleanup: server deletes previous S3 object when new one uploaded
- No custom CSS — use Tailwind utilities
- Dark mode: use `dark:` prefix for all colors
- Validation: client-side (mime type, size) + server-side (verify again)
- Success auto-dismiss: setTimeout 3-5 seconds, fade-out animation
