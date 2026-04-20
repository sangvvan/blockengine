# Brief for Claude Design: US-003

## What to design
A profile page section where logged-in users can upload and manage their avatar. The interface features a large circular avatar display (current or placeholder), a drag-and-drop upload zone below it, file format/size restrictions displayed clearly, and a preview of the uploaded image before confirmation. The upload zone should accept JPG, PNG, and WebP files up to 5MB, with inline validation and error messaging for invalid files.

## Platform
web — responsive design, mobile-first, accessible

## Brand tokens
- Primary color: #2563EB (electric blue)
- Accent color: #7C3AED (violet)
- Background: #FFFFFF (light) / #0F172A (dark)
- Surface: #F8FAFC (light) / #1E293B (dark)
- Text: #0F172A (light) / #F1F5F9 (dark)
- Text muted: #64748B (light) / #94A3B8 (dark)
- Border: #E2E8F0 (light) / #334155 (dark)
- Error: #DC2626
- Success: #16A34A
- Font family: Inter, system-ui, sans-serif
- Radius scale: 12px (avatar circle), 8px (upload zone)
- Tone: Clean, editorial, developer-friendly

## Screens / states to produce
- Default / loaded: current avatar (or placeholder) + drag-and-drop upload zone
- Drag-over: upload zone highlights with accent color
- File selected: preview of image displayed, "Confirm upload" and "Cancel" buttons
- Uploading: progress indicator, "Uploading..." message, submit button disabled
- Success: confirmation message "Avatar updated", new avatar displayed
- Error: file validation error (wrong type, too large) in red banner

## Components to include
- AvatarUpload (drag/drop zone with preview — from components.md)
- Circular image display (current avatar or placeholder)
- File restrictions text (JPG, PNG, WebP, max 5MB)
- Error message container
- Confirm/Cancel buttons
- Loading spinner during upload

## Interactions
- User drags file over upload zone → zone highlights with accent color
- User drops or selects file → validation check (mime type, size)
- If invalid: show error message in red, zone ready for retry
- If valid: show preview of image in upload zone, "Confirm upload" and "Cancel" buttons appear
- Click "Confirm upload" → show progress spinner → upload to S3 → show success message → avatar updates
- Click "Cancel" → hide preview, return to empty upload zone
- Keyboard navigation: tab through buttons, enter to confirm
- Focus rings visible on all interactive elements

## Accessibility
- Aria-label on drag zone: "Upload avatar, drag and drop or click to select"
- Error messages associated with zone via aria-describedby
- Progress indication for uploads (aria-busy)
- Confirm/Cancel buttons are keyboard accessible

## Acceptance from US

### AC-08: Avatar upload form on user profile
**Given** a logged-in user visits their profile
**When** they click "Upload Avatar" and select an image
**Then** the image is uploaded to S3 and avatar_url is updated

### AC-09: Image validation before upload
**Given** a user selects a file to upload
**When** they attempt to upload
**Then** only image files (jpg, png, webp) are accepted, max 5MB

### AC-10: Avatar displayed in profile and comments
**Given** a user has uploaded an avatar
**When** their avatar is referenced in the profile or comments
**Then** the S3 URL is fetched and displayed at correct size

### AC-11: Avatar update replaces old image
**Given** a user already has an avatar
**When** they upload a new one
**Then** the old S3 object is deleted and new avatar_url is stored
