# Skill: design/web

## Purpose
Platform-specific design conventions for web apps.
Design Agent uses this when PLATFORM=web to produce specs
that Frontend Agent can implement with React/Vue/Next.

## Design language
**Responsive, accessible, component-based**
- No single brand convention — follow the project's design system
- Common stack: Tailwind CSS + shadcn/ui, or custom tokens

## Typography
```
Font stack (system by default for performance):
--font-sans : -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif
--font-mono : ui-monospace, 'SF Mono', Consolas, monospace
--font-display: (custom brand font if needed, loaded via @font-face)

Scale (rem-based for accessibility):
--text-xs    : 0.75rem   (12px)   meta, captions
--text-sm    : 0.875rem  (14px)   secondary
--text-base  : 1rem      (16px)   body (default)
--text-lg    : 1.125rem  (18px)   emphasized
--text-xl    : 1.25rem   (20px)   subheadings
--text-2xl   : 1.5rem    (24px)   h3
--text-3xl   : 1.875rem  (30px)   h2
--text-4xl   : 2.25rem   (36px)   h1
--text-5xl   : 3rem      (48px)   hero
```

## Spacing (rem-based)
```
--space-1  : 0.25rem  (4px)
--space-2  : 0.5rem   (8px)
--space-3  : 0.75rem  (12px)
--space-4  : 1rem     (16px)
--space-6  : 1.5rem   (24px)
--space-8  : 2rem     (32px)
--space-12 : 3rem     (48px)
--space-16 : 4rem     (64px)
```

## Breakpoints (mobile-first)
```
sm  : 640px    phones landscape, small tablets
md  : 768px    tablets
lg  : 1024px   laptops
xl  : 1280px   desktops
2xl : 1536px   large desktops
```

Design mobile first. Enhance for larger screens.

## Colors (CSS custom properties)
```css
:root {
  --color-bg              : hsl(0 0% 100%);
  --color-bg-muted        : hsl(210 20% 98%);
  --color-surface         : hsl(0 0% 100%);
  --color-border          : hsl(220 13% 91%);
  --color-text            : hsl(224 71% 4%);
  --color-text-muted      : hsl(220 9% 46%);
  --color-primary         : hsl(221 83% 53%);
  --color-primary-hover   : hsl(221 83% 48%);
  --color-success         : hsl(142 76% 36%);
  --color-error           : hsl(0 84% 60%);
}

[data-theme="dark"] {
  --color-bg    : hsl(224 71% 4%);
  --color-text  : hsl(210 20% 98%);
  /* etc. */
}
```

## Navigation
Patterns based on content complexity:
- Top navigation: marketing, 3-7 links
- Sidebar: apps with many sections (admin, dashboards)
- Mega menu: large catalogs (e-commerce, docs)
- Hamburger: mobile only, below md breakpoint

## Interactive states (every interactive element)
```
:hover    → subtle color shift, 150ms
:focus    → visible outline (min 2px, offset 2px) — never remove
:active   → darker shade or scale(0.98)
:disabled → 50% opacity, cursor not-allowed
```

**Focus rings are mandatory** — users navigate via keyboard too.

## Accessibility (WCAG 2.1 AA minimum)
- Contrast: 4.5:1 body text, 3:1 large text
- Focus indicators: visible on all interactive elements
- Alt text: every informative image
- Form labels: always associated via `<label for>` or `aria-labelledby`
- Skip link: "Skip to main content" at top
- Semantic HTML: `<main>`, `<nav>`, `<article>`, not everything in `<div>`
- Tab order: logical flow
- ARIA: only when semantic HTML isn't enough

## Touch + mouse targets
- Min touch target: 44 x 44px (same as iOS)
- Min click target: 24 x 24px (mouse precision allows smaller)
- Hover zones can be larger than visual bounds with padding

## Mockup output format
HTML mockups for web should:
- Be responsive (test at 375px, 768px, 1280px)
- Include focus states visible in screenshots
- Use CSS variables for all tokens
- Work with keyboard navigation out of the box
- Include `<meta viewport>` for proper mobile rendering
- Use semantic HTML5 elements

## React/Next implementation hints
Design specs should reference:
```tsx
// Tailwind (if used)
className="text-sm text-muted-foreground"

// CSS modules
import styles from './Card.module.css'

// Responsive utilities
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"

// Dark mode
className="bg-white dark:bg-gray-900"
```

## Never in web specs
- Fixed pixel sizes for text → use rem
- Desktop-only designs → always responsive
- Removing focus outlines without replacement
- Low contrast text in the name of minimalism
- Auto-playing video with sound
- Infinite scroll without a "back to top" option
