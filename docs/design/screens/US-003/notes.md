# Interaction Notes — US-003: Avatar Upload

## Gestures & Interactions

### Desktop
- **Drag file**: drag image file over zone → zone highlights with accent color
- **Drop file**: file validation, preview appears if valid
- **Click zone**: opens native file picker
- **Tab**: navigate through zone → confirm → cancel
- **Enter**: activates focused button
- **Hover**: zone border becomes solid accent color
- **Hover button**: background darkens

### Mobile / Touch
- **Tap zone**: opens native photo picker (camera or gallery)
- **Tap Confirm**: submit upload to S3
- **Tap Cancel**: close preview, return to empty zone
- **Swipe**: page scrolls if content exceeds viewport
- **Long-press**: native menu (copy, delete, etc. — not relevant here)

## Animations & Transitions

### Zone interactions
- **Drag-over**: border color transitions 150ms, background fades in
- **Hover**: border color change, 150ms ease
- **File drop**: instant preview display (no animation delay)

### Preview appearance
- **Fade-in**: 200ms ease-in
- **Image scale**: initial scale(0.95), animates to scale(1) over 300ms (optional)

### Button active state
- **Click**: scale(0.98), 100ms, shadow --elev-2
- **Release**: scale(1), 150ms spring-like recovery

### Loading spinner
- **Animation**: infinite 1s rotation, linear
  - `animation: spin 1s linear infinite;`
- **Reduced motion**: static spinner icon, no rotation
- **Color**: white on blue button, or primary color on neutral background

### Upload progress (if available)
- **Progress bar**: width animates 0-100%, 150ms per % change
- **Smoother**: CSS transition `transition: width 150ms ease`

### Success message
- **Appear**: fade-in 200ms ease-out
- **Disappear**: fade-out 300ms ease-in (after 3-5 seconds auto-dismiss)
- **Reduced motion**: appear/disappear instant (no animation)

### Avatar image update
- **Replace old**: old image fades out, new fades in, 300ms
- **Position**: no shift, stays circular

## Edge Cases

### Text overflow
- **Section title**: stays single line ("Profile Picture")
- **Upload zone text**: "Drag and drop your avatar here" wraps at 2 lines max
- **Restrictions**: "JPG, PNG, or WebP • Max 5MB" wraps naturally
- **File size**: "File is too large. Max 5MB." wraps at banner width
- **Button text**: "Confirm upload" fits in 44px height, no wrap

### Small screens (< 640px)
- **Upload zone**: full width (100%), margin 0
- **Zone height**: 160px (smaller on mobile if space constrained)
- **Avatar**: 100x100px (reduced from 140px)
- **Buttons**: stack vertically (full width each)
  - Confirm on top, Cancel below, 8px gap
  - Both 44px height for touch target
- **Padding**: 16px minimum
- **Font**: maintained at 16px (never reduced)

### Large file selection
- **File > 5MB**: validation error immediately after selection
  - Error: "File is too large. Max 5MB."
  - Zone returns to default (no preview)
  - File picker resets

### Invalid file type
- **File is PDF, SVG, etc.**: validation error
  - Error: "Invalid file type. Accepted: JPG, PNG, WebP."
  - Zone returns to default
  - File picker resets

### Slow network
- **Upload takes > 10 seconds**: show progress indicator
  - Text: "Uploading... 45% complete" (if progress available)
  - Or: "Uploading..." with spinner (indeterminate)
- **Upload > 30 seconds**: timeout error
  - Error: "Upload took too long. Please try again."
  - Confirm/Cancel buttons re-enabled for retry

### Network failure during upload
- **Upload fails midway**: error banner
  - Error: "Upload failed. Please try again."
  - Preview remains visible
  - Confirm/Cancel buttons re-enabled
  - User can retry without re-selecting file (or select new file)

### User already has avatar
- **New upload**: old avatar replaced
  - S3 object deleted (server-side cleanup)
  - Avatar display updates
  - Success message: "Avatar updated successfully"

### Very large image dimensions
- **Image is 4000x4000px**: server validates + resizes
  - Client-side: only mime type and file size checked
  - Server-side: resize to 400x400px, optimize quality
  - Stored as 400x400px on S3

### Low-quality file
- **Compressed/low res image**: still accepted
  - No minimum resolution enforced
  - User can upload small (e.g., 100x100px) images
  - Might appear pixelated, but no error shown

### Portrait vs landscape images
- **Image ratio not 1:1**: object-fit cover crops to square
  - Preview: shows circular crop of image
  - Final stored: 400x400px square
  - Centered crop applied (no distortion)

### File picker cancelled
- **User clicks "Cancel" in file picker**: no error
  - Zone returns to default state
  - No message shown

### Concurrent upload attempts
- **User clicks Confirm twice quickly**: only one upload submitted
  - Button disabled after first click
  - Duplicate submissions prevented

### Already uploading, user selects new file
- **During upload, user clicks zone**: disabled (can't select new)
  - All interactive elements disabled (opacity-50)
  - User must wait for upload to finish or cancel

### User has poor avatar (wants to delete)
- **Scope**: US-003 doesn't include delete button
  - User can upload new avatar to replace
  - Old avatar automatically deleted

### Profile page shown during upload
- **Avatar displayed above zone**: shows current avatar
  - During upload: spinner overlay (semi-transparent)
  - After success: new image appears
  - After error: old image stays (unchanged)

## Accessibility Considerations

### Screen readers
- Zone announcement: "Upload avatar, drag and drop or click to select. JPG, PNG, or WebP. Max 5MB."
- File selection: "File selected" (after drop/pick)
- Preview: "Avatar preview image" with alt text
- Error: "Error: File is too large. Max 5MB." (role="alert" announces immediately)
- Success: "Avatar updated successfully" (role="status" announces)
- Progress: "Uploading, 45% complete" (aria-live="polite" updates during progress)
- Buttons: "Confirm upload button" / "Cancel button"

### Keyboard users
- Tab order: upload zone (clickable) → Confirm → Cancel
- Enter in zone: opens file picker (same as click)
- Enter on Confirm: submits upload
- Enter on Cancel: closes preview
- No keyboard traps
- Focus ring always visible

### Low vision users
- Text: 14-16px (readable)
- Contrast: 6:1+ for all text + icons
- Focus ring: 2px solid, high contrast blue on white/light backgrounds
- Error state: red text + alert icon (not color-only)
- Success state: green text + checkmark (not color-only)
- Drag-over state: border + color + text change (not color-only)

### Color blindness (Deuteranopia, Protanopia)
- Drag-over state: border becomes solid (shape change), not just color
- Restrictions: text + icons, not just color
- Error/Success: identified by icon shape + text, not just color
- Zone hover: identified by border outline + text, not just color

### Motor disabilities
- Touch targets: 44x44px minimum (buttons, zone)
- No fine motor required (no small buttons, sliders)
- No double-tap required
- Drag-and-drop optional (keyboard: click zone → pick file)
- No time limits (no auto-dismiss confirm/cancel after set time)
- File picker: native OS picker (accessibility built-in)

### Motion sensitivity
- Spinner: respects `prefers-reduced-motion`
  - With motion: 1s rotation
  - Without motion: static icon
- Success fade: respects `prefers-reduced-motion`
  - With motion: 200ms fade
  - Without motion: instant appear
- Transitions: respects `prefers-reduced-motion`
  - With motion: 150ms ease
  - Without motion: instant

## File validation flow

```
[User selects file via picker or drag-drop]
↓
[Client validates mime type]
  ✓ JPEG, PNG, WebP → proceed
  ✗ Other type → error "Invalid file type"
↓
[Client validates file size]
  ✓ < 5MB → proceed
  ✗ >= 5MB → error "File is too large"
↓
[File passes validation]
→ Show preview in zone
→ Display Confirm/Cancel buttons
→ User clicks Confirm
↓
[Server validates again (mime + size)]
↓
[Server resizes image to 400x400px]
↓
[Server uploads to S3]
↓
[On success: update avatar_url in DB]
→ Show success message
→ Avatar display updates
→ Preview/buttons hide
→ Zone returns to default
↓
[After 3-5 seconds: success message auto-dismisses]
```

## States timeline

```
[Initial load]
Avatar display: placeholder circle (grey)
Zone: dashed border, upload text visible
Restrictions: visible
Buttons: hidden
Message: none

[User clicks zone]
→ Native file picker opens

[User selects file (valid)]
Zone: shows preview image
Buttons: Confirm + Cancel visible
Zone text: hidden

[User clicks Confirm]
Zone: spinner overlay (semi-transparent)
Buttons: disabled
Message: none

[Upload progress (if available)]
Zone: "Uploading... 30%" (live update)

[Upload completes (success)]
Avatar: old image fades out, new image fades in
Zone: returns to default (no preview)
Buttons: hidden
Message: "Avatar updated successfully" (green banner, auto-dismiss 3s)

[After 3-5 seconds]
Message: fades out
Zone: ready for next upload
```

## Testing checklist
- [ ] Click zone: file picker opens
- [ ] Drag file over zone: border highlights, bg tints
- [ ] Drop valid file: preview displays, Confirm/Cancel visible
- [ ] Drop invalid type: error banner, zone returns to default
- [ ] Drop large file (> 5MB): error banner, zone returns to default
- [ ] Tab navigation: zone → Confirm → Cancel (focus visible)
- [ ] Enter in zone: file picker opens
- [ ] Enter on Confirm: upload starts
- [ ] Enter on Cancel: preview closes
- [ ] Click Confirm: spinner shows, buttons disabled
- [ ] Upload completes: success message displays
- [ ] Success message: auto-dismisses after 3-5s
- [ ] Upload fails: error message, Confirm re-enabled for retry
- [ ] Mobile: zone full width, buttons stack vertically
- [ ] Dark mode: colors correct (green/red for success/error)
- [ ] Reduced motion: spinner static, no animations
- [ ] Screen reader: zone label + restrictions announced
- [ ] Screen reader: error/success alerts announced
- [ ] Focus ring: visible on all interactive elements
- [ ] Contrast: success (4.5:1+), error (5:1+), text (6:1+)
