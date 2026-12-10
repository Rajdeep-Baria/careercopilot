---
name: Career Copilot
colors:
  surface: '#f7f9ff'
  surface-dim: '#d8dae0'
  surface-bright: '#f7f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f1f3f9'
  surface-container: '#eceef4'
  surface-container-high: '#e6e8ee'
  surface-container-highest: '#e0e2e8'
  on-surface: '#181c20'
  on-surface-variant: '#46464b'
  inverse-surface: '#2d3135'
  inverse-on-surface: '#eff1f7'
  outline: '#77767b'
  outline-variant: '#c7c6cb'
  surface-tint: '#5e5e64'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#1a1b20'
  on-primary-container: '#83838a'
  inverse-primary: '#c7c6cd'
  secondary: '#006b5a'
  on-secondary: '#ffffff'
  secondary-container: '#73f9db'
  on-secondary-container: '#007260'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#0a006b'
  on-tertiary-container: '#7373fc'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e3e1e9'
  primary-fixed-dim: '#c7c6cd'
  on-primary-fixed: '#1a1b20'
  on-primary-fixed-variant: '#46464c'
  secondary-fixed: '#73f9db'
  secondary-fixed-dim: '#53dcbf'
  on-secondary-fixed: '#00201a'
  on-secondary-fixed-variant: '#005143'
  tertiary-fixed: '#e2dfff'
  tertiary-fixed-dim: '#c1c1ff'
  on-tertiary-fixed: '#0a006b'
  on-tertiary-fixed-variant: '#322ebc'
  background: '#f7f9ff'
  on-background: '#181c20'
  surface-variant: '#e0e2e8'
  surface-light: '#FFFFFF'
  surface-dark: '#14151A'
  border-subtle: '#ECECEF'
  text-primary: '#111114'
  text-secondary: '#8A8D98'
  text-tertiary: '#B0B3BD'
  success-green: '#1FAE5F'
  success-pill-bg: '#E4F7EC'
  warning-amber: '#F59E0B'
  warning-pill-bg: '#FEF3C7'
  hero-mint: '#7CF0D6'
  avatar-ring-coral: '#F0A98A'
typography:
  headline-hero:
    fontFamily: Plus Jakarta Sans
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.03em
  headline-hero-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 34px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 38px
    letterSpacing: -0.025em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.02em
  metric-display:
    fontFamily: Plus Jakarta Sans
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.02em
  title-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 22px
    letterSpacing: -0.01em
  body-base:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: 0em
  body-medium:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0em
  caption:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
    letterSpacing: 0.01em
  label-pill:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.02em
  label-nav:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
    letterSpacing: -0.005em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  margin: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

This design system blends the precision of modern fintech platforms with the warmth and focus of intelligent career copiloting. The aesthetic merges crisp Scandinavian minimalism, airy light-mode foundations, and high-contrast dark accent containers. It serves career-driven professionals seeking clarity, data-backed interview progression, and effortless resume-to-job matching.

The visual signature is defined by high-contrast docking panels: clean white bento cards containing dedicated near-black navy data modules, vibrant mint sparklines, and periwinkle intelligence accents. Interactions feel deliberate and calibrated—emphasizing soft radii, pill-shaped tactile controls, and whisper-quiet elevation.

## Colors

The palette establishes an airy, cool lavender-gray base (`#EDEFF5`) paired with clean white elevated surfaces (`#FFFFFF`). High-contrast near-black navy (`#14151A`) functions as both the primary interactive anchor and the backdrop for embedded visualization pods.

Brand vitality is driven by two chromatic accents: Fresh Mint (`#5FE6C9`) for growth metrics, matching skills, and sparkline fills; and Periwinkle Indigo (`#6C6CF5`) for artificial intelligence recommendations and focused analytical trendlines. Status tokens rely on balanced semantic pairs: Growth Green (`#1FAE5F` on `#E4F7EC`) for matched proficiencies and positive score deltas, and Warning Amber (`#F59E0B` on `#FEF3C7`) for missing criteria or weak resume alignments.

## Typography

The type scale combines Plus Jakarta Sans for confident, modern geometric display heads with Inter for optimized legibility across dense data tables, bullet points, and analytical copy.

All numeric scorecards and metric readouts enforce `font-variant-numeric: tabular-nums` to ensure numerical alignment across real-time changes. Headlines feature tight negative tracking to maintain punchy, premium editorial proportions. Never combine more than two font weights on a single card component.

## Layout & Spacing

The layout follows a flexible bento-grid pattern organized around an 8px rhythmic sub-grid. Viewports adopt a full-width fixed header with an inner content boundary maxing out at 1440px. 

Rows oscillate deliberately between uniform multi-column cards (e.g., 4-up metric cards) and asymmetric split arrangements (e.g., a 1/3 AI prompt card paired with a 2/3 primary trend chart, stacked alongside a dark tracking container). Desktop views maintain 24px (`space-lg`) gutters between cards and outer canvas margins of 32px (`space-xl`). Tablet devices scale to 16px (`gutter-sm`) gaps with 2-column wrapping, collapsing down to single-column vertical stacks on mobile devices with a 16px screen margin.

## Elevation & Depth

Visual depth is achieved primarily through chromatic surface layering rather than diffuse drop shadows. The background sits on `#EDEFF5`, supporting white base cards (`#FFFFFF`) with hairlines (`1px solid #ECECEF`) and faint ambient occlusion: `0 1px 2px rgba(0, 0, 0, 0.04)`.

Cards nest high-contrast inner pods (`#14151A`, `#6C6CF5`, or `#5FE6C9`) that draw the eye toward critical metrics and trend graphs. Elevated floating tooltips apply `0 8px 24px rgba(20, 21, 26, 0.12)`, anchored with high-contrast pill geometry over highlighted bars. Sticky navigation bars leverage a frosted glass treatment: `rgba(255, 255, 255, 0.85)` with `backdrop-filter: blur(12px)`.

## Shapes

Outer card surfaces and major bento containers use an expansive corner radius of 20px to 24px, conveying an approachable and refined profile. Inner docked data panels step down to a proportional 14px to 16px radius, fitting smoothly within card interior paddings.

All interactive touch targets—including buttons, segmented tabs, filter switches, status badges, and keyword tags—enforce a pill shape (`999px`). Form inputs and search bars carry a balanced 12px curvature.

## Components

### Buttons
- **Primary:** Solid `#14151A` pill, pure white text, 38px height, 18px horizontal padding, with optional 16px leading icon. Hover state drops to `#22242C`.
- **Secondary:** `#FFFFFF` fill with `1px solid #ECECEF` border, `#111114` text, pill radius. Hover transitions to `#F7F8FA`.
- **AI Prompt Button:** Full-width `#14151A` pill docked within gradient cards, featuring a subtle mint-to-white shimmer on icon prefix (`✦`).

### Segmented Controls & Chips
- **Segmented Tabs:** Contained in a rounded pill housing; active tab shows a solid `#14151A` pill with white text, while inactive states show muted `#8A8D98` text with no background. Active indicator transitions with a 200ms ease-out slide.
- **Time Range / Filter Chips:** Compact inline pills; active uses `#14151A` with white typography, inactive uses transparent fill with `#8A8D98` label.

### Metric Cards
Stat cards feature a 3-part vertical structure:
1. Header row with a circular icon badge and secondary label.
2. Numeric highlight with a bold figure, accompanied by a pill badge (`+5.9%` in `#1FAE5F` over `#E4F7EC`) and caption timestamp.
3. Docked bottom data pod choosing one of four distinct treatments: dark navy with mint sparkline, dark navy with translucent white bars, solid indigo with white trendline, or solid mint with white bars.

### Skill Badges & Status Pills
- **Matched Skill:** `#E4F7EC` background, `#1FAE5F` text, leading `✓` checkmark glyph, 999px radius.
- **Missing / Target Skill:** `#FEF3C7` background, `#F59E0B` text, leading `+` or warning bullet, 999px radius.

### AI Insight Cards
Feature an expressive `linear-gradient(135deg, #7CF0D6 0%, #6C6CF5 100%)` canvas, an upper floating abstract accent, bold white prompt text, and a grounded near-black action button. Reserved for high-value intelligence moments.