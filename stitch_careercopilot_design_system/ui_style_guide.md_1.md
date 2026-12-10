# CareerCopilot — Visual Style Prompt (extracted from reference dashboard)

This is a **style-only** layer. It defines colors, typography, spacing, card treatment, charts and micro-interactions extracted from the reference fintech dashboard image. It does **not** define pages or content — attach it alongside `Architecture.md` / the UI-UX screen prompts (`merged.md`) so every screen you generate uses this same visual language instead of a generic AI-SaaS look.

---

## How to use this file

Paste this whole block into your generation prompt **before** the page-specific instructions, e.g.:

```
[STYLE PROMPT BELOW] + "Now generate the CareerCopilot Dashboard using this exact style"
+ [paste the relevant screen spec from merged.md]
```

---

## 1. Design Philosophy

A premium fintech/portfolio-app aesthetic: soft, airy, light-mode-first UI with **high-contrast near-black cards used as accent surfaces** for data visualization. Friendly but precise — rounded everything, generous whitespace, one confident dark color doing the heavy lifting instead of lots of bright color. Cool mint/teal and indigo/violet are the only saturated colors, used sparingly and deliberately (status, charts, one gradient hero card).

Do not make it look like a generic dashboard template — the dark "chart cards" are the signature move; keep that.

---

## 2. Color System

**Base / neutrals**
- App background: very light cool gray-lavender — `#EDEFF5`
- Card surface (light): pure white — `#FFFFFF`
- Card surface (dark/accent): near-black navy — `#14151A` (not pure `#000000` — has a faint blue undertone)
- Border / hairline on light cards: `#ECECEF` (barely visible, 1px)
- Primary text: `#111114` (near-black, not pure black)
- Secondary/muted text: `#8A8D98`
- Tertiary/label text (timestamps, small captions): `#B0B3BD`

**Accent colors**
- Mint / teal (primary accent, "growth" color): `#5FE6C9` → used for the logo mark, one stat card sparkline, positive chart fill, small dots
- Indigo / periwinkle (secondary accent, "AI / premium" color): `#6C6CF5` → used for the gradient hero card, one stat card background, primary data highlights
- Success green (percentage badges): `#1FAE5F` on a pale green pill `#E4F7EC`
- Avatar ring accent: soft coral `#F0A98A` (used once, decorative only — do not overuse)

**Gradients**
- Hero/feature card gradient: mint → indigo, top-left to bottom-right, e.g. `linear-gradient(135deg, #7CF0D6 0%, #6C6CF5 100%)`, used behind a single soft 3D flower/icon illustration at low opacity
- Page corner accent (optional, very subtle): a soft mint-to-indigo gradient glow in one corner of the viewport only, never behind content

**Dark card internal accents**
- Charcoal card + mint bars: `#14151A` background, bars/line in `#5FE6C9`
- Charcoal card + white bars: `#14151A` background, thin vertical bars in `#FFFFFF` at varying opacity (60–100%)
- Solid indigo card: `#6C6CF5` background with a white line-chart and a white pill tooltip
- Solid mint card: `#5FE6C9` background with white bar chart

**Rule:** every stat card's mini-chart uses a *different* one of the four treatments above (dark+mint, dark+white-bars, solid-indigo, solid-mint) so a row of 4 cards never looks repetitive — mirror this variety.

---

## 3. Typography

- Font family: a clean geometric/humanist sans — Inter, General Sans, or similar (do not use a serif or rounded/playful font)
- Page title ("Portfolio"): large, bold, tight tracking — ~28–32px
- Big numeric values ($42.50, $25,000.69): bold, ~22–28px, tabular figures so digits align
- Card labels (Coinbase, Trust wallet): medium weight, ~14px
- Secondary metadata (timestamps, "56 second ago"): regular, ~12px, muted color
- Percentage change badges (+5.99): small bold, ~12px, green
- Never use more than 2 font weights on a single card (medium for labels, bold for the hero number)

---

## 4. Layout & Grid

- Fixed top navigation bar, full width, white background, hairline bottom border
- Content area: generous outer margin, 24px gap between all cards
- Bento-grid layout: not a uniform grid — cards have **different widths** (a 4-across row of equal stat cards, then a 3-across row with one narrow + one wide + one narrow), which keeps the dashboard visually dynamic
- Corner radius: large and consistent everywhere — **20–24px** on all cards, **999px (full pill)** on all buttons/tabs/badges/chips
- Card padding: generous, ~20–24px on all sides, never cramped
- Shadows: very soft and barely visible on white cards (`0 1px 2px rgba(0,0,0,0.04)`) — depth comes from color contrast (white card vs near-black chart panel inside it), not heavy drop shadows

---

## 5. Navigation Bar

- Left: small circular logo mark in mint, rounded square container
- Center-left: horizontal nav links, each with a small line icon + label, muted gray by default
- Active nav item: black text + a black underline segment beneath just that word (not a full-width underline)
- Right side, left to right: a black pill CTA button with an icon ("Get $25"), a white outline pill button ("+ Account"), a notification bell icon with a small red dot badge, a circular user avatar with a soft colored ring
- Everything right-aligned and vertically centered, generous spacing between each element

---

## 6. Buttons & Pills

- **Primary button:** solid near-black (`#14151A`) background, white text, fully rounded (pill), icon + label, compact height (~36–40px)
- **Secondary button:** white background, thin light-gray border, black text, same pill shape
- **Segmented control (Overview / Holding):** black pill behind the active label only, sliding/inset style, inactive labels are plain muted-gray text with no background
- **Filter chips (1W / 1M / 3M / 6M / YTD / 1Y):** identical pattern — black pill on the active chip, transparent background + gray text on inactive chips, all inline in a row with small gaps
- Icon-only circular buttons (chart-type toggle, top-right of "Total balance" card): plain circle, white or very light gray background, icon centered, subtle on hover

---

## 7. Cards

**Standard stat card** (top row): icon badge (small circle, light gray or tinted) + label top-left, big bold value + small green % badge + muted timestamp on the next line, then a full-width dark/colored mini-chart panel docked to the bottom of the card with its own smaller corner radius (~14–16px) sitting inside the card's padding.

**Hero/gradient card** ("Question of the day" pattern): soft mint→indigo gradient background, a single decorative 3D/soft illustration floating in the upper area, a short question/prompt in white bold text lower down, a row of small circular icon chips, and a full-width black pill CTA button at the very bottom ("Ask AI Assistant"). This is the card style reserved for **one AI-forward moment per page** — don't repeat this treatment elsewhere.

**Primary chart card** ("Total balance" pattern): label + big bold number top-left, two icon-toggle buttons top-right, then a large bar chart with a thin y-axis scale on the left, a highlighted single bar in mint with a floating dark tooltip pill above it (rounded rect, white text, two lines: value + date), time-range filter chips along the bottom edge.

**Dark list card** ("Holding" pattern): near-black rounded card, section header row in white with a "See all →" link in muted gray on the right, then repeated list rows: small colored circular token/icon, two-line label (name + subtitle in muted gray), and a right-aligned value; some rows include a tiny inline bar-chart sparkline plus a green % pill badge instead of a plain value.

---

## 8. Data Visualization

- Sparklines: thin line, no axis, no gridlines, single accent color, sits directly on a dark or colored card background
- Bar charts: thin rounded-top bars, tightly spaced, low-opacity by default with one or two bars in full accent color to draw the eye
- Tooltips: dark rounded pill/rect, white text, two-line format (headline value, then date/context), small pointer/connector line down to the data point
- Y-axis labels (when shown): tiny, muted gray, minimal — values like "$0", "$1–8" style short-hand, no gridlines needed
- Never use default chart-library styling (no drop shadows on bars, no thick borders, no legend boxes) — everything is flat color + rounded ends

---

## 9. Iconography

- Thin, single-weight line icons (Lucide-style), never filled/duotone
- Icons are always paired with a label in navigation; icons are used alone only inside circular badge containers
- Crypto/token icons in the holding list are small solid-color circles with a simple white glyph — mirror this for any "entity icon" in CareerCopilot (e.g. a company logo placeholder, a skill icon) as a flat colored circle + single glyph/initial

---

## 10. Motion (implied, apply subtly)

- Segmented control / filter chip: the active pill slides smoothly to the newly selected item rather than instantly snapping
- Chart tooltip: fades/scales in on hover or on data load
- Stat card numbers: count up from 0 on first load
- Nothing bounces, nothing overshoots — motion should read as calm and precise, ~150–250ms ease-out

---

## 11. Mapping to CareerCopilot

Use this table to translate the reference dashboard's components directly onto CareerCopilot's existing screen specs (`merged.md`) without changing any of the underlying content/copy already written — only the visual treatment changes.

| Reference component | CareerCopilot equivalent |
|---|---|
| Top stat cards (Coinbase/Trust wallet/Crypto, 4-across) | Dashboard's 4 metric cards: **Applications, Interviews, Average Match, Resume Score** — each gets one of the four chart-panel treatments (dark+mint sparkline, dark+white bars, solid-indigo, solid-mint) |
| "Total balance" big chart card | **Application Activity** chart on the Dashboard, and the **Analytics** page's trend charts — same bar chart + tooltip + time-range chip pattern (7 days / 30 days / 3 months / 1 year, matching PRD wording) |
| "Holding" dark list card | **Recent Applications** list on the Dashboard, and the **Application Tracker** table rows — company/token icon → company logo circle, value → match score, green % badge → match-score trend |
| "Question of the day" gradient AI card | The **AI Recommendation** card on the Dashboard ("Your resume is strong in React... consider adding TypeScript") — same gradient hero treatment, same black "Ask AI Assistant"-style CTA, reworded to CareerCopilot's copy |
| Segmented control (Overview / Holding) | Tabs on **Applications** page (Kanban / Table) and **Resume Library** (sort/filter), and Job Analysis result tabs |
| Filter chips (1W–1Y) | Date range control on the **Analytics** page (7 days / 30 days / 3 months / All time) |
| Circular avatar + notification bell + "+Account" pill | CareerCopilot's top nav / sidebar header area — same right-aligned cluster |
| "Get $25" black CTA pill in nav | CareerCopilot's **Upgrade to Pro** nav CTA, same solid-black pill treatment |
| Bitcoin/Near token icons in Holding | Resume version badges in **Resume Library**, or company-initial avatars in **Jobs** / **Applications** lists |

---

## 12. What to avoid carrying over

- Do not use crypto/finance terminology or icon metaphors literally — only the **visual system** transfers, not the domain
- Do not add a coral/orange accent beyond the one decorative avatar ring — keep CareerCopilot's palette to mint + indigo + near-black + the established grays
- Do not make every card a dark card — the reference uses dark/colored panels only for the *chart portion* of a card, while the card shell itself stays white; preserve that contrast, don't go full dark-mode by default
