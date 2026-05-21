# Sightline Geospatial — Brand Asset Kit

The locked Sightline mark (logo) and lockup variants in vector and raster formats.

## What's in here

```
brand-assets/
├── svg/                           ← Vector masters. Use these wherever possible.
│   ├── mark/                      ← Symbol only (no wordmark)
│   ├── lockup/                    ← Mark + Sightline wordmark + GEOSPATIAL
│   ├── favicon/                   ← Simplified mark, thicker strokes for small sizes
│   ├── app-icon/                  ← 1024×1024 with optional rounded mask
│   └── social/                    ← Open Graph 1200×630, LinkedIn 1584×396
└── png/                           ← Pre-rendered raster versions of the mark
    ├── mark-navy/                 ← Brand mark for use on light backgrounds
    ├── mark-on-navy/              ← Brand mark + navy background (drop anywhere)
    ├── mark-on-paper/             ← Brand mark + paper background (drop anywhere)
    ├── mark-mono-black/           ← Single-color black for print
    └── app-icon/                  ← Pre-rendered launcher icons
```

## Color tokens

| Role                       | Hex       | Where it's used                                   |
| -------------------------- | --------- | ------------------------------------------------- |
| Brand navy (primary ink)   | `#1B2A4A` | All structural mark + wordmark on light bg        |
| Paper (cool off-white)     | `#F6F7F9` | Background; mark color on dark bg                 |
| Cobalt (accent on light)   | `#2563EB` | Center dot of mark on paper bg; text highlights   |
| Sky-cyan (accent on dark)  | `#7DD3FC` | Center dot of mark on navy bg; in-image overlays  |
| Mono black                 | `#000000` | Single-color print use                            |
| Mono white                 | `#FFFFFF` | Single-color reverse print use                    |

## Which file when

### Web — favicon
- **`svg/favicon/favicon-navy.svg`** — modern browsers (set `<link rel="icon" type="image/svg+xml" …>`)
- **`png/mark-on-paper/mark-on-paper-32.png`** — fallback for older browsers
- **`png/app-icon/app-icon-180.png`** — Apple touch icon
- **`png/app-icon/app-icon-192.png` and `…-512.png`** — Android Chrome / PWA manifest

### Web — site nav / footer
- **`svg/lockup/lockup-horizontal-navy.svg`** on light backgrounds
- **`svg/lockup/lockup-horizontal-white.svg`** on the navy footer

### Social / OG
- **`svg/social/og-image-navy.svg`** — Twitter, Open Graph, link previews (1200×630)
- **`svg/social/linkedin-banner-navy.svg`** — LinkedIn company banner (1584×396)

### App stores / launcher
- **`svg/app-icon/app-icon-navy-rounded.svg`** — vector master
- **`png/app-icon/app-icon-1024.png`** — App Store / Play Store submission size

### Print / single-color
- **`svg/mark/mark-mono-black.svg`** — black-only print
- **`svg/lockup/lockup-horizontal-black.svg`** — black-only print lockup
- **`svg/mark/mark-mono-white.svg`** — white-only on dark print

### Email signatures / merch
- **`png/mark-on-paper/mark-on-paper-128.png`** — email signature mark
- **`svg/lockup/lockup-horizontal-navy.svg`** — email signature lockup

## Typography in the lockups

The lockup SVGs use **Bricolage Grotesque** (700 weight) for "Sightline" and
**JetBrains Mono** (500 weight) for "GEOSPATIAL". The SVG files include an inline
`@import` to load both from Google Fonts so they render correctly when opened
directly in any modern browser.

**For print or PDF**, run the SVG through a "text → paths" converter
(SVGOMG, Inkscape "Object → Convert to Path") so the type doesn't depend on
font availability at render time. Or use the PNG versions, which have the
type already baked in.

## Clear space, minimum size, don'ts

**Clear space** — keep one bracket-corner of empty space around the mark in
every direction. Use the bracket size as your unit; never crowd it.

**Minimum size** — the mark is legible to 16×16 px (favicon). Do not use the
horizontal lockup below 100px wide; use the stacked lockup or mark-only below that.

**Don'ts** — don't recolor outside the locked palette, don't rotate, don't
add drop shadows, don't outline, don't squash horizontally or vertically.
The accent dot must always be either cobalt (on light) or sky-cyan (on dark) —
never amber, never green, never red.

## Need more?

The mark is a simple geometric SVG — easy to recolor or restyle by hand if you
need a one-off. The L2 (locked) construction:

```svg
<svg viewBox="0 0 36 36">
  <!-- four corner brackets, 2.4px stroke -->
  <path d="M3 11 L3 3 L11 3"     stroke="#1B2A4A" stroke-width="2.4" fill="none"/>
  <path d="M25 3 L33 3 L33 11"   stroke="#1B2A4A" stroke-width="2.4" fill="none"/>
  <path d="M33 25 L33 33 L25 33" stroke="#1B2A4A" stroke-width="2.4" fill="none"/>
  <path d="M11 33 L3 33 L3 25"   stroke="#1B2A4A" stroke-width="2.4" fill="none"/>
  <!-- center crosshair, 1.8px stroke -->
  <line x1="18" y1="11" x2="18" y2="25" stroke="#1B2A4A" stroke-width="1.8"/>
  <line x1="11" y1="18" x2="25" y2="18" stroke="#1B2A4A" stroke-width="1.8"/>
  <!-- accent dot, r=2.8 -->
  <circle cx="18" cy="18" r="2.8" fill="#2563EB"/>
</svg>
```
