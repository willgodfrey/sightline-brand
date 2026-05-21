# Sightline Geospatial — Brand & Design System

The complete, locked design system for Sightline Geospatial.

This repo is the source of truth for every design decision: colors, fonts,
spacing, components, logos, print specs, and voice. It powers the marketing
site, all client deliverables, business collateral, and field apparel.

## What's in this repo

```
design-system/
├── README.md              ← you are here
├── BRAND.md               ← single source of truth (read this first)
├── CLAUDE.md              ← instructions for Claude Design / Claude Code
├── tokens/
│   ├── tokens.json        ← machine-readable design tokens
│   └── tokens.css         ← CSS custom properties (drop in any project)
├── atoms/                 ← canonical React component library
│   ├── brand-d.jsx        ← <DPage> <DNavbar> <DFooter> etc.
│   └── design-canvas.jsx  ← Figma-ish canvas for design exploration
├── assets/                ← logos, lockups, social, print, embroidery, etc.
├── examples/              ← live website prototype + deliverable templates
└── fonts/
    └── fonts.md           ← font import + family list
```

## Using this in a new project

### With Claude Design
1. Point Claude Design at this GitHub repo URL
2. Add the company blurb (see below)
3. In "Other notes" paste the contents of `CLAUDE.md`
4. Done — Claude has tokens, atoms, assets, and rules

### In a new web project
1. Copy `tokens/tokens.css` into your project
2. Add the Google Fonts import line from `BRAND.md`
3. Copy any atoms you need from `atoms/brand-d.jsx`
4. Reference logo SVGs from `assets/lockups` or `assets/logos`

### In Google Docs / Pages / Word
1. Set heading styles per the spec in `BRAND.md`
2. Insert `assets/letterhead` images as page header/footer
3. For full report templates, see `examples/deliverables/`

## Company blurb (for Claude Design's first form field)

> **Sightline Geospatial:** NDAA-compliant aerial inspection and geospatial
> services firm based in Coralville, Iowa. Survey-grade orthomosaics, thermal
> inspections, LiDAR point clouds, and tagged inspection reports for utilities,
> DOTs, energy operators, and government. We sell deliverables, not flights.
> Brand voice: editorial, engineering-rigorous, quietly confident. Cartographic
> visual vocabulary (graticule, register marks, coordinates, image plates).
> Palette: brand navy + paper + cobalt accent + sky-cyan signal.
> Type: Bricolage Grotesque + Newsreader + Geist + JetBrains Mono.

## License

All assets in this repo are proprietary to Sightline Geospatial LLC.
