# Skill: design/android

## Purpose
Platform-specific design conventions for Android apps.
Design Agent uses this when PLATFORM=android to produce specs
that Android Agent can implement with Jetpack Compose / Material 3.

## Design language
**Material Design 3 (Material You)**
- Dynamic color from wallpaper (Android 12+)
- Large corner radii on surfaces
- Elevated surfaces with tonal color shifts, not drop shadows
- FAB for primary actions

## Typography
```
Font family : Roboto (default), or custom brand font via Google Fonts

Material 3 type scale:
Display Large  : 57sp regular
Display Medium : 45sp regular
Display Small  : 36sp regular
Headline Large : 32sp regular
Headline Medium: 28sp regular
Headline Small : 24sp regular
Title Large    : 22sp medium
Title Medium   : 16sp medium
Title Small    : 14sp medium
Body Large     : 16sp regular
Body Medium    : 14sp regular
Body Small     : 12sp regular
Label Large    : 14sp medium  (buttons)
Label Medium   : 12sp medium
Label Small    : 11sp medium
```

Use `sp` (scale-independent pixels) for text — respects user's font scale.

## Spacing (dp — density-independent pixels)
4dp grid: 4, 8, 12, 16, 24, 32, 48, 64, 80

## Colors (Material 3 tokens)
```
primary             / onPrimary
primaryContainer    / onPrimaryContainer
secondary           / onSecondary
secondaryContainer  / onSecondaryContainer
tertiary            / onTertiary
surface             / onSurface
surfaceVariant      / onSurfaceVariant
background          / onBackground
error               / onError
outline             / outlineVariant
```

Every color pair ensures AA contrast automatically.

## Navigation patterns
- Bottom navigation bar: 3-5 destinations
- Navigation rail: tablets (600dp+ width)
- Navigation drawer: 5+ destinations, less frequent access
- Top app bar: screen title + actions

## Gestures
- Back button: hardware/gesture back always works
- Swipe down on modal: dismiss
- Pull to refresh: standard pattern
- Long press: context menu
- Swipe on list item: archive/delete actions

## Touch targets
- Minimum: 48 x 48 dp
- Preferred: 56 x 56 dp for primary actions
- Spacing: 8dp between targets

## Elevation (Material 3)
Use `surfaceContainer*` tokens, not raw shadows:
```
surfaceContainerLowest  : elevation 0  (base)
surfaceContainerLow     : elevation 1  (cards)
surfaceContainer        : elevation 2  (default)
surfaceContainerHigh    : elevation 3  (dialogs)
surfaceContainerHighest : elevation 4  (menus)
```

## Haptics
```
HapticFeedbackConstants.CONFIRM        → success
HapticFeedbackConstants.REJECT         → error
HapticFeedbackConstants.LONG_PRESS     → long press
HapticFeedbackConstants.VIRTUAL_KEY    → button tap
```

## Mockup output format
HTML mockups for Android should:
- Use 412 x 892 viewport (Pixel 7 size)
- Use Roboto font family
- Render large corner radii (12-28dp on cards)
- Include status bar (24dp) + nav bar simulation
- Use Material 3 color tokens as CSS variables

## Kotlin/Compose hints
Design specs should reference:
```kotlin
MaterialTheme.colorScheme.primary
MaterialTheme.typography.bodyLarge
MaterialTheme.shapes.medium
WindowInsets.systemBars
LocalLayoutDirection.current  // for RTL support
```

## Never in Android specs
- Points (pt) → use dp / sp
- iOS-style back buttons in nav bar → system back handles it
- Fixed shadows → use tonal elevation instead
- Very small corner radii → Material 3 favors 12dp+
- Tab bars at bottom positioned like iOS → use bottom nav with Material style
