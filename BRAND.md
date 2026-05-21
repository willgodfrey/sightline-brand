# Sightline Geospatial — Brand & Design System

A complete, locked brand system for Sightline Geospatial — an NDAA-compliant
aerial inspection and geospatial services firm based in Coralville, Iowa.

This document is the single source of truth. Every value below is fixed.
When in doubt, this file wins.

---

## Brand voice

**Editorial. Engineering-rigorous. Quietly confident.**

We are not a generic drone service. We are an aerial survey *practice* that
treats every flight like commercial aviation: documented procedures, currency
requirements, post-flight records, deliverables that survive an audit.

Tagline: **"Where engineering rigor meets aerial precision."**
Operating principle: **"The flight is the means. The deliverable is the product."**

Voice traits:
- Confident without being marketing-flat
- Technical without being jargon-heavy
- Uses cartographic vocabulary (graticule, register marks, coordinates, plates)
- Quotes regulations, standards, and exact numbers where relevant (NDAA §889,
  FAA Part 107, NERC FAC-003, ASPRS Class II)

---

## Color tokens (LOCKED)

| Token              | Hex                          | Role |
|--------------------|------------------------------|------|
| `--ink`          | `#1B2A4A`                  | Brand navy. Primary ink everywhere. Same as site meta theme-color. |
| `--ink-2`        | `#2A3B65`                  | Hover / secondary navy |
| `--ink-deep`     | `#101A33`                  | Deepest navy (plate gradient endpoint) |
| `--ink-dim`      | `rgba(27,42,74,0.55)`      | Secondary text |
| `--ink-faint`    | `rgba(27,42,74,0.30)`      | Tertiary text |
| `--rule`         | `rgba(27,42,74,0.16)`      | Hairline borders, dividers |
| `--paper`        | `#F6F7F9` (screen), `#FFFFFF` (print) | Page background. Cool off-white on screen; pure white on print so paper texture shows |
| `--paper-deep`   | `#ECEFF3`                  | One-step-deeper surface for cards |
| `--accent`       | `#2563EB`                  | **Cobalt.** Accent on light grounds (buttons, badges, highlight words) |
| `--signal`       | `#7DD3FC`                  | **Sky-cyan.** Accent on navy grounds (where cobalt vanishes — overlays, plate captions) |
| `--ok`           | `#0EA371`                  | Status / success |
| `--draft`        | `#C97A1C`                  | Amber — ONLY for DRAFT/PRELIMINARY warning banners. Never used elsewhere. |

**The rule:** cobalt on paper, sky-cyan on navy. Never amber outside warning
banners. Never any other color.

---

## Typography (LOCKED)

All four fonts are free on Google Fonts. One import line covers them all.

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,300;12..96,400;12..96,500;12..96,600;12..96,700;12..96,800&family=Newsreader:opsz,wght@6..72,300;6..72,400;6..72,400i;6..72,500;6..72,600;6..72,700&family=Geist:wght@300;400;500;600;700&family=JetBrains+Mono:wght@300;400;500;700&display=swap" rel="stylesheet">
```

| Role | Font | Weights used | Where |
|---|---|---|---|
| Display / headlines | **Bricolage Grotesque** | 600 – 700 | All h1, h2, big numerals, wordmark |
| Body / long-form | **Newsreader** (serif) | 400 – 500 + italic | Paragraphs, ledes, pull quotes |
| UI / nav / buttons | **Geist** | 500 – 600 | Buttons, nav, form labels |
| Mono / data | **JetBrains Mono** | 400 – 500 + 700 | Eyebrows, coords, specs, captions, "GEOSPATIAL" |

**Display scale** (Bricolage Grotesque 700, aggressive negative letter-spacing):
- Hero h1: 96 px / line-height 0.88 / letter-spacing −0.035em
- Page h1: 76 px / 0.92 / −0.030em
- Section h2: 60–72 px / 0.95 / −0.025em
- Card h3: 22 px (weight 600) / −0.4em

**Body** (Newsreader 400):
- Lede: 20 px / line-height 1.4
- Body: 17 px / 1.5
- Small: 14 px / 1.45

**Mono labels** (JetBrains Mono 500, all-caps where used as eyebrow):
- Eyebrow: 11 px / letter-spacing 0.25em
- Caption: 10 px / 0.20em
- Tag: 9 px / 0.18em

---

## Layout

- Page width: 1440 px (max)
- Left navy rail: 56 px wide, full height, present on every page
- Content padding: 48 px horizontal
- Section gaps: 64 px between major sections, usually separated by a 1px ink rule
- Card padding: 20–24 px
- Card border: 1px solid `--rule`

---

## The mark (LOCKED — L2)

Viewfinder brackets + register crosshair + cobalt accent dot.

```svg
<svg viewBox="0 0 36 36">
  <path d="M3 11 L3 3 L11 3"     stroke="#1B2A4A" stroke-width="2.4" fill="none" stroke-linecap="square"/>
  <path d="M25 3 L33 3 L33 11"   stroke="#1B2A4A" stroke-width="2.4" fill="none" stroke-linecap="square"/>
  <path d="M33 25 L33 33 L25 33" stroke="#1B2A4A" stroke-width="2.4" fill="none" stroke-linecap="square"/>
  <path d="M11 33 L3 33 L3 25"   stroke="#1B2A4A" stroke-width="2.4" fill="none" stroke-linecap="square"/>
  <line x1="18" y1="11" x2="18" y2="25" stroke="#1B2A4A" stroke-width="1.8"/>
  <line x1="11" y1="18" x2="25" y2="18" stroke="#1B2A4A" stroke-width="1.8"/>
  <circle cx="18" cy="18" r="2.8" fill="#2563EB"/>
</svg>
```

On navy backgrounds, strokes become `#F6F7F9` and the dot becomes `#7DD3FC`.

Logo asset kit: see `/assets/logos`, `/assets/lockups`, `/assets/favicon`,
`/assets/app-icon`, `/assets/social`, `/assets/embroidery`.

Tight-cropped lockups (no surrounding padding, ready for embroidery / die-cut /
vendor uploads): `/assets/lockups/*-tight.svg` and `/assets/png/tight/`.

---

## Component library

The React/JSX atoms in `/atoms/brand-d.jsx` are the canonical implementation.
Every page on the site composes from these. Drop the file into any project
and the brand inherits correctly.

Key atoms:
- `<DPage>` — full page wrapper with the navy left rail
- `<DNavbar>` — top nav + utility bar (incl. search icon)
- `<DFooter>` — full navy footer with compliance ticker
- `<DButton>` — primary / ghost / accent / link variants
- `<DEyebrow>` — section eyebrow (chip + label + rule + accent)
- `<DPageHeader>` — hero block with eyebrow + display headline + lede
- `<DPullQuote>` — italic quote with amber left border
- `<DSpec>` — labelled spec list (mono kv pairs)
- `<DImagePlate>` — navy placeholder with register corners
- `<DStatRow>` — 4-column stat strip
- `<DCTA>` — bottom-of-page conversion block
- `<DTile>` — service/industry/solution card
- `<DField>` — form input

---

## Print pieces

All sized to actual Moo / Paper Mill / Printastic specs at 300 DPI:

- **Business card** (US Standard Landscape, 3.5×2 trim, 3.66×2.16 bleed) —
  3 variations
- **Postcard** (Moo Luxe 6×4 trim, 6.16×4.16 bleed) — note cards, blank back
- **Envelope back flap** (A6, 6.5×2.5) — transparent background option
- **Hard hat sticker** (3×2 with 0.125" bleed) — 4 variations including die-cut
- **Hi-viz vest** (Kishigo VS5002 lime mesh) — 3 placement options

Print pieces use **pure white background** (#FFFFFF), not `--paper`, so the
printer leaves those areas unprinted and the natural stock shows through.

---

## Don'ts

- Never recolor the mark outside the locked palette
- Never use amber except for DRAFT/PRELIMINARY warning banners
- Never use any color outside this document
- Never use any font outside this document
- Never use emoji unless explicitly part of a deliverable's content
- Never use gradient backgrounds (the locked plate gradient is the only exception)
- Never use heavy drop shadows
- Never use rounded corners with a left-border accent stripe (generic SaaS trope)
