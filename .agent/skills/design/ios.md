# Skill: design/ios

## Purpose
Platform-specific design conventions for iOS apps.
Design Agent uses this when PLATFORM=ios to produce specs
that iOS Agent can implement natively with SwiftUI.

## Design language
**Apple Human Interface Guidelines (HIG)**
- Follow native iOS patterns — don't fight the platform
- Use system controls when possible (UIButton, UINavigationBar, etc.)
- Native iOS users expect iOS conventions — don't port Material Design

## Typography
```
Font family : SF Pro Display (titles), SF Pro Text (body), SF Mono (numbers)
Use system fonts — never ship custom fonts unless brand requires it
Dynamic Type: mandatory — support up to XXL accessibility sizes
```

## Standard sizes (pt)
```
Large Title  : 34pt bold      (navigation hero)
Title 1      : 28pt regular   (screen title)
Title 2      : 22pt regular   (section header)
Title 3      : 20pt regular   (subsection)
Headline     : 17pt semibold  (emphasized body)
Body         : 17pt regular   (default reading)
Callout      : 16pt regular
Subhead      : 15pt regular   (secondary info)
Footnote     : 13pt regular   (captions)
Caption 1    : 12pt regular
Caption 2    : 11pt regular   (minimum legible)
```

## Spacing (pt — iOS uses points, not dp or px)
8-point grid: 4, 8, 12, 16, 20, 24, 32, 48, 64

## Colors
Use semantic colors from iOS system when possible:
```
UIColor.label                → primary text
UIColor.secondaryLabel       → secondary text
UIColor.systemBackground     → main background
UIColor.secondarySystemBackground → grouped lists, cards
UIColor.separator            → dividers
```

Brand colors go in Assets.xcassets with light + dark variants.

## Navigation
- Tab bar: 3-5 tabs max, bottom, with icons + labels
- Navigation bar: title + back button (native swipe-back always enabled)
- Modal: full screen for flows, sheets (UISheetPresentationController) for actions
- No hamburger menus (anti-pattern on iOS)

## Gestures (natively expected)
- Swipe from left edge = back
- Swipe down on sheet = dismiss
- Long press = preview/context menu
- Pull down = refresh
- Pinch = zoom (on media)

## Safe areas
Respect safe area insets on:
- Top (notch, Dynamic Island)
- Bottom (home indicator)
- Sides (landscape on Pro Max)

Use `.ignoresSafeArea()` only for backgrounds, never for content.

## Touch targets
- Minimum: 44 x 44 pt
- Preferred: 48 x 48 pt for primary actions
- Spacing between targets: 8pt minimum

## Haptics (UIImpactFeedbackGenerator)
```
.light    → adding to cart, toggling filter, minor interactions
.medium   → successful action (order placed, saved)
.heavy    → destructive confirmation
.success  → purchase complete
.warning  → validation error
.error    → operation failed
```

## Mockup output format
HTML mockups for iOS should:
- Use 390 x 844 viewport (iPhone 14 Pro size)
- Render with -webkit-font-smoothing
- Use San Francisco font via `-apple-system` fallback chain
- Simulate safe areas with padding-top: 47px, padding-bottom: 34px
- Include a rounded screen frame (radius 40px, border 2px)

## Swift implementation hints
Design specs should reference these Swift APIs:
```swift
@Environment(\.dynamicTypeSize)  // for Dynamic Type
@Environment(\.colorScheme)       // for dark mode
@Environment(\.accessibilityReduceMotion)  // for motion
SafeAreaInsets                    // for layout
```

## Never in iOS specs
- Pixels (px) → use points (pt)
- Hamburger menus → use tab bars
- Non-native controls if a native one exists
- Floating action buttons (FAB) → that's Material Design
- Custom fonts unless brand absolutely requires
