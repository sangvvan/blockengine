# Skill: core/design-system

## Purpose
Central source of truth for visual design tokens used across the product.
iOS Agent reads this to apply consistent styling.
Design Agent maintains it and updates when brand evolves.

## File location
```
docs/design/system/tokens.md       ← this skill's canonical data
docs/design/system/components.md   ← reusable component library
docs/design/system/patterns.md     ← interaction patterns
```

## Token categories

### Colors
Brand tokens — semantic names, not color names:
```
--color-brand-primary     (main brand color)
--color-brand-accent      (CTAs, highlights)
--color-background        (app background)
--color-surface           (cards, sheets)
--color-text-primary      (body text)
--color-text-secondary    (captions, metadata)
--color-border            (dividers, input borders)
--color-success           (positive states)
--color-warning           (alerts)
--color-error             (destructive, errors)
```

Light and dark mode variants required for every token.

### Typography
Use iOS native fonts for performance:
```
--font-display   : SF Pro Display (titles, headlines)
--font-body      : SF Pro Text (body, UI labels)
--font-mono      : SF Mono (prices, codes)

--text-xs        : 11pt
--text-sm        : 13pt
--text-base      : 15pt
--text-lg        : 17pt
--text-xl        : 20pt
--text-2xl       : 24pt
--text-3xl       : 32pt

Weights: 400 (regular), 500 (medium), 600 (semibold), 700 (bold)
Line height: 1.4 for body, 1.2 for display
```

### Spacing
8-point grid system:
```
--space-1   : 4pt
--space-2   : 8pt
--space-3   : 12pt
--space-4   : 16pt
--space-5   : 24pt
--space-6   : 32pt
--space-7   : 48pt
--space-8   : 64pt
```

### Radii
```
--radius-sm   : 4pt    (chips, small buttons)
--radius-md   : 8pt    (cards, inputs)
--radius-lg   : 12pt   (sheets, modals)
--radius-xl   : 20pt   (hero cards)
--radius-full : 9999pt (avatars, pills)
```

### Elevation (shadows)
iOS-native approach — minimal shadows, rely on hierarchy:
```
--elev-0   : no shadow (default)
--elev-1   : subtle — raised cards
--elev-2   : medium — floating buttons, sheets
--elev-3   : strong — modal dialogs
```

## Swift implementation pattern
```swift
// DesignSystem/Colors.swift
enum Colors {
    static let brandPrimary = Color("BrandPrimary")      // from Assets.xcassets
    static let background = Color("Background")
    static let textPrimary = Color("TextPrimary")
    // ...
}

// DesignSystem/Typography.swift
enum Typography {
    static let display = Font.system(.largeTitle, design: .default)
    static let body = Font.system(.body)
    // ...
}

// DesignSystem/Spacing.swift
enum Spacing {
    static let s1: CGFloat = 4
    static let s2: CGFloat = 8
    static let s4: CGFloat = 16
    // ...
}
```

## Usage rule (enforced in PR review)
- Never hardcode `.foregroundColor(.red)` → use `Colors.error`
- Never hardcode `.padding(16)` → use `.padding(Spacing.s4)`
- Never hardcode `.font(.system(size: 15))` → use `Typography.body`

## Updating tokens
When brand changes:
1. Design Agent updates `docs/design/system/tokens.md`
2. iOS Agent updates `DesignSystem/*.swift` to match
3. Both commits reference the same ADR explaining the change
