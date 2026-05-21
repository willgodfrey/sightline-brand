# Setting up the Sightline brand in Claude Design

A practical, fill-in-the-blanks guide for the Claude Design "Set up your design system" form.

---

## Recommended path: **GitHub** ✅

The best long-term setup is to push the `design-system/` folder in this project to a GitHub repo, then point Claude Design at the repo URL. Reasons:

1. **Versioned** — every brand change has a commit history
2. **Re-usable** — same repo powers Claude Design + Claude Code + your real website + future projects
3. **Single source of truth** — one URL to update; everywhere that consumes the brand stays in sync
4. **Future-proof** — when you bring on contractors or a developer, they get the entire system in one clone

The repo is already structured exactly the way Claude Design wants it. You just need to push it.

---

## Step 1 — Push the repo to GitHub

```bash
# from your local copy of this project
cd design-system
git init
git add .
git commit -m "Initial Sightline brand & design system"
gh repo create sightline-geospatial/brand --public --source=. --push
# or use the GitHub website UI to create the repo and push
```

A good repo name: **`sightline-geospatial/brand`** or **`sightline-brand`**.

---

## Step 2 — Fill in the Claude Design form

### Field 1: **Company name and blurb**

Paste this exactly:

> **Sightline Geospatial.** NDAA-compliant aerial inspection and geospatial services firm based in Coralville, Iowa. Survey-grade orthomosaics, thermal inspections, LiDAR point clouds, and tagged inspection reports for utilities, DOTs, energy operators, and government clients across the Upper Midwest. We sell deliverables, not flights. Tagline: "Where engineering rigor meets aerial precision."

### Field 2: **Link code on GitHub**

`https://github.com/<your-username>/sightline-brand`

(or whatever you named the repo)

### Field 3: **Link code from your computer**

Skip — GitHub covers it.

### Field 4: **Upload a .fig file**

Skip — we don't have Figma files, and the React atoms + token files do the same job better.

### Field 5: **Add fonts, logos and assets**

Skip — they're already in the repo under `assets/`.

### Field 6: **Any other notes**

Paste this:

> Read `BRAND.md` first — it's the single source of truth. Then `CLAUDE.md` for system rules. Component atoms in `atoms/brand-d.jsx`. Logos and brand imagery in `assets/`. Full website prototype and deliverable templates in `examples/`. The brand is locked: never deviate from the four-color palette (navy, paper, cobalt accent, sky-cyan signal — amber only for DRAFT banners), the four fonts (Bricolage Grotesque display, Newsreader body, Geist UI, JetBrains Mono for specs/coords/eyebrows), or the layout grammar (56px navy left rail on every page, lockup top-left, editorial voice).

---

## What's in the `design-system/` folder

```
design-system/
├── README.md              ← repo intro
├── BRAND.md               ← single source of truth (tokens + rules)
├── CLAUDE.md              ← system instructions for Claude
├── tokens/
│   ├── tokens.json        ← machine-readable
│   └── tokens.css         ← drop-in CSS custom properties
├── atoms/                 ← canonical React component library
│   ├── brand-d.jsx
│   └── design-canvas.jsx
├── assets/                ← logos, lockups, social, print, embroidery
│   ├── svg/               (mark, lockup, favicon, app-icon, social, embroidery, report, letterhead)
│   ├── png/               (multiple sizes for each asset, tight-cropped versions)
│   └── README.md          ← asset inventory + "which file when"
├── examples/
│   ├── website/           ← live multi-page prototype (12 pages)
│   ├── deliverables/      ← CFA Coralville + Stockpile Volumetrics templates (HTML + DOCX)
│   ├── letterhead-google-docs-setup.md
│   ├── report-google-docs-setup.md
│   └── report-cover-replication-guide.md
└── fonts/
    └── fonts.md           ← Google Fonts import + family list
```

---

## Why not just upload a Figma?

Three reasons:

1. **You don't have one.** Everything we built lives in code and structured files, not Figma.
2. **Code is more reusable for Claude.** A `tokens.css` file or `brand-d.jsx` component is exactly what Claude Design needs to generate brand-consistent UI. A Figma needs to be parsed and interpreted; code is read directly.
3. **GitHub is portable.** Tomorrow you can use the same repo with Claude Code to build your real website, or share it with a contractor, or use it in any other tool that reads GitHub.

If you eventually want a Figma too, that's fine — you can attach it later as a supplement. But it's not required and not a blocker.

---

## Updating the brand later

When you change something (new logo variant, additional component, brand voice tweak):

1. Edit the file in the local `design-system/` folder
2. `git commit && git push` to GitHub
3. Claude Design re-reads the repo on next use — no resync needed
4. Your other projects pull from GitHub if they reference it directly, or you copy the updated file in

---

## Quick start for new Claude Design projects

For each new Sightline project after the first:

1. **Claude Design → Start new project**
2. Select your saved "Sightline" design system from the dropdown
3. Describe what you want (e.g. "internal data dashboard for monthly stockpile reporting")
4. Claude already has every brand value baked in — just iterate on the design itself

---

## TL;DR

- Push `design-system/` to a new GitHub repo
- In Claude Design, paste the blurb in Field 1, the repo URL in Field 2, and the notes in Field 6
- Skip the other fields
- You're done. The same repo powers every future Sightline project.
