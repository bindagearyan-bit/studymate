---
name: "StudyMate AI"
description: "A warm, playful, pastel-driven educational design system built around tactile rounded cards, Nunito Sans typography, and Lucide iconography."
---

## Overview

StudyMate AI is a personal AI study coach designed to feel friendly, creative, and comfortable for extended study sessions. Rather than dark, cold, or generic SaaS aesthetics, the interface pairs soft pastel backgrounds (Pastel Pink, Warm Peach, Cream White) with Muted Teal progress widgets, Warm Orange and Soft Lavender secondary cards, Coral Pink highlights, and Charcoal navigation anchors.

The visual language relies on generous 24px–32px rounded corners, subtle ambient elevation, clear typographic hierarchy in Nunito Sans, and playful micro-interactions that make uploading notes, flipping 3D flashcards, exploring educational memes in MemeMind, and taking quizzes feel rewarding.

## Colors

All brand hex colors are preserved verbatim. Foreground `on-*` pairs and deeper container tones are drawn from the tonal spread to guarantee WCAG AA (4.5:1+) readability across every surface.

- **Backgrounds:** Pastel Pink (`#FCE7F3`), Warm Cream (`#FFF9E9`), and Soft Peach (`#F3D6BF`).
- **Primary Sections:** Muted Teal (`#438F83`) for learning progress, Coral Pink (`#F47D8A`) for flashcards, Tangerine (`#FFAD66`) for AI generation and primary highlights.
- **Secondary & Gamification:** Lavender (`#B9A5F5`) for MemeMind, Sky Blue (`#A9D8F5`) for info and analytics, Lemon Yellow (`#F7DF82`) for achievements/XP, and Mint Green (`#BCE6D5`) for completed tasks.
- **Dark Anchors:** Deep Plum (`#49354F`) and Charcoal (`#30343B`) for crisp typography, primary buttons, and floating navigation.

```yaml
colors:
  pastel-pink: "#FCE7F3"
  on-pastel-pink: "#30343B"
  pastel-pink-soft: "#FDF2F8"
  warm-peach: "#F3D6BF"
  on-warm-peach: "#30343B"
  warm-peach-soft: "#FFEEE1"
  muted-teal: "#438F83"
  on-muted-teal: "#001D19"
  teal-deep: "#1B6A5E"
  on-teal-deep: "#FFFFFF"
  teal-soft: "#E9F3EF"
  cream-white: "#FFF9E9"
  on-cream-white: "#30343B"
  coral-pink: "#F47D8A"
  on-coral-pink: "#3B0518"
  coral-deep: "#904859"
  on-coral-deep: "#FFFFFF"
  coral-soft: "#FFE4E8"
  tangerine: "#FFAD66"
  on-tangerine: "#30343B"
  warm-orange: "#FFAD66"
  on-warm-orange: "#30343B"
  warm-orange-soft: "#FFEEE0"
  lavender: "#B9A5F5"
  on-lavender: "#241726"
  soft-lavender: "#B9A5F5"
  on-soft-lavender: "#241726"
  lavender-soft: "#EFE9FE"
  sky-blue: "#A9D8F5"
  on-sky-blue: "#0D1D2A"
  sky-blue-soft: "#E6F4FC"
  lemon-yellow: "#F7DF82"
  on-lemon-yellow: "#30343B"
  mint-green: "#BCE6D5"
  on-mint-green: "#00201B"
  deep-plum: "#49354F"
  on-deep-plum: "#FFF9E9"
  muted-blue-grey: "#A7B7C9"
  on-muted-blue-grey: "#0D1D2A"
  blue-grey-soft: "#E8F2FF"
  charcoal: "#30343B"
  on-charcoal: "#FFF9E9"
  surface: "#FFF9E9"
  on-surface: "#30343B"
  on-surface-muted: "#595F60"
  surface-white: "#FFFFFF"
  outline-soft: "#EDE6D4"
  success: "#1B6A5E"
  on-success: "#FFFFFF"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFEDEA"
  on-error-container: "#410002"
```

## Typography

StudyMate AI uses **Nunito Sans** across all levels for its friendly, rounded warmth and high legibility during long study sessions. Avoid ultra-thin weights; rely on ExtraBold (800) for hero and screen titles, Bold (700) for section and card headings, SemiBold (600) for labels and buttons, and Regular (400) for body copy.

Icons: Lucide

```yaml
typography:
  display-lg:
    fontFamily: "Nunito Sans"
    fontSize: 48px
    fontWeight: 800
    lineHeight: 56px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Nunito Sans"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Nunito Sans"
    fontSize: 36px
    fontWeight: 800
    lineHeight: 44px
    letterSpacing: -0.3px
  headline-lg-mobile:
    fontFamily: "Nunito Sans"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 34px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Nunito Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Nunito Sans"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Nunito Sans"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Nunito Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Nunito Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Nunito Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Nunito Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
```

## Layout & Spacing

Desktop layouts use a clean sidebar navigation shell (`240px`) paired with a spacious Bento-style 12-column fluid grid (`max-w-7xl`). Tablet and mobile layouts collapse gracefully to a compact top header and a floating pill bottom navigation bar without horizontal overflow.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 32px
```

## Elevation & Depth

Hierarchy is established primarily through pastel color blocking and soft ambient shadows (`0 10px 30px -8px rgba(48, 54, 55, 0.08)`). Cards never use harsh 1px dark borders or heavy drop shadows. Interactive cards lift gently on hover.

## Shapes

All primary cards use generous 24px–32px border radii (`rounded-card` / `rounded-card-lg`). Buttons, navigation pills, and filter chips are fully pill-shaped (`rounded-full`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 16px
  md: 20px
  lg: 24px
  xl: 32px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel tactile and responsive: pill buttons scale subtly on press, flashcards rotate smoothly in 3D (`600ms`), and progress rings/bars animate smoothly on load. All motion respects `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  card-flip:
    duration: 600ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Warm, encouraging, and clear—like a supportive study partner. Never robotic or overly academic.
- **Dynamic Data Readiness:** Every screen separates UI structure from user-specific data, with clean empty states, skeleton-ready layouts, and realistic preview data that never hardcodes a single fixed subject or student persona.
- **Action Labels:** Use clear, outcome-driven verbs ("Generate My Flashcards", "Start Studying", "Take a Quiz", "Save Meme").

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
