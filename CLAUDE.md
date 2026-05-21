# Sightline Geospatial — Design Instructions for Claude

## Read this first
The file `BRAND.md` is the single source of truth for the Sightline brand.
Every color, font, weight, size, and spacing value is locked. Do not deviate.

The file `tokens/tokens.json` and `tokens/tokens.css` provide the same
tokens in machine-readable form. Prefer these when generating code.

The folder `atoms/` contains the canonical React/JSX component library.
When asked to build a Sightline page, compose from these atoms.

The folder `assets/` contains all logo and brand image files at multiple
sizes and formats. Reference these by path — never recreate.

The folder `examples/` contains the full live website prototype + deliverable
templates. Use these as visual reference for the brand's voice and layout
conventions.

## Brand rules — non-negotiable

1. **Palette**: navy + paper + cobalt + sky-cyan. Cobalt on light, sky-cyan
   on navy. No other colors except the draft amber for warning banners only.
2. **Type**: Bricolage Grotesque display, Newsreader body, Geist UI, JetBrains
   Mono for all-caps labels / specs / coords.
3. **Layout**: every page has a 56px navy left rail with vertical mono text.
   Lockup top-left, eyebrow + display headline + body, footer.
4. **Voice**: editorial, engineering-rigorous, quietly confident. Cite real
   regulations and standards (NDAA §889, FAA Part 107, NERC FAC-003, ASPRS).
   Tagline: "Where engineering rigor meets aerial precision." Operating
   principle: "The flight is the means. The deliverable is the product."
5. **Imagery**: navy plates with cyan register corners and JetBrains Mono
   captions. Avoid stock photography clichés. When real imagery isn't
   available, use a navy gradient placeholder with a "DROP →" label.
6. **No tropes**: no gradient backgrounds (except plate), no drop shadows,
   no rounded-corner-with-left-accent cards, no emoji unless content-specific,
   no AI-art icons.

## When generating new pages

- Start with `<DPage>` and `<DNavbar>`
- Use `<DPageHeader>` for the hero block
- Use `<DEyebrow>` to label every major section
- End with `<DCTA>` + `<DFooter>`
- Tokens via CSS custom properties, not hardcoded values
- Real numbers and specs whenever possible; placeholders in `{{TOKEN}}` form

## When generating new deliverable templates (HTML/DOCX)

- 8.5×11 portrait with 0 page margin (rail bleeds to edge)
- 6 pages typical: cover + 4 content + program/CTA
- Navy left rail on every page
- Lockup top-left + URL right on every header
- Cobalt page numbers in footer
- `{{TOKEN}}` placeholders for client-specific data
- Sample data in real ranges (cm/px GSD, yd³ volumes, ft² areas)
