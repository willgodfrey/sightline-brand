# Sightline · Engineering Field Report — Google Docs Template

This is a **complete, editable template** for engineering-grade drone mapping reports.

Two parts:
- **Image assets** in `brand-assets/png/report/` — brand chrome ONLY (mark + wordmark + rules). No mission data is in the images.
- **Editable cover-page content** — fully native Google Docs text, configured as styled paragraphs you replace inline.

Result: open the doc, type over the bracketed placeholders, save, send. Every field is real text you can edit.

---

## ONE-TIME SETUP (build the template once, reuse forever)

### Step 1 — Page setup
**File → Page setup**:
- Size: **Letter** (8.5″ × 11″)
- Orientation: **Portrait**
- Top: `0.5"` · Bottom: `0.5"` · Left: `1.0"` · Right: `1.0"` (header/footer will fit in the top/bottom 0.5″)
- Click **OK**

### Step 2 — Insert the body-page header
- **Insert → Headers & footers → Header**
- Click into the header area
- **Insert → Image → Upload from computer** → `page-header-2550x240.png`
- Click the inserted image → in the dropdown choose **Behind text**
- Drag to top-left, snap to page edges

### Step 3 — Insert the body-page footer
- Scroll to bottom of page → click into footer area
- **Insert → Image → Upload** → `page-footer-2550x150.png`
- Click image → **Behind text** → snap to bottom-left

### Step 4 — Page numbers in footer
- Click into the footer
- **Insert → Page numbers** → choose top-right or bottom-right position
- Font: JetBrains Mono · size 9pt · color `#1B2A4A` (navy)

### Step 5 — Headings styles
**Format → Paragraph styles → Options → Save as my default styles** after configuring:

| Style | Font | Weight | Size | Color | Spacing above / below |
|---|---|---|---|---|---|
| **Title** | Bricolage Grotesque | 700 | 36 pt | `#1B2A4A` | 0 / 12 |
| **Heading 1** | Bricolage Grotesque | 700 | 22 pt | `#1B2A4A` | 24 / 12 |
| **Heading 2** | Bricolage Grotesque | 600 | 16 pt | `#1B2A4A` | 16 / 8 |
| **Heading 3** | Bricolage Grotesque | 500 | 13 pt | `#1B2A4A` | 12 / 4 |
| **Normal (body)** | Newsreader | 400 | 11 pt | `#1B2A4A` | 0 / 6 |
| **Subtitle (eyebrow)** | JetBrains Mono | 500 | 9 pt | `#2563EB` (cobalt) · letter-spacing wide | 0 / 4 |

If Bricolage/Newsreader/JetBrains Mono aren't in your Google Docs font picker, click the font dropdown → **"More fonts"** → search and add them all to your "My fonts" list.

### Step 6 — Save as a template
- **File → Make a copy** every time you start a new report
- Or, with Google Workspace: **File → Save as template** to add it to your shared template gallery

---

## PASTE-IN COVER PAGE CONTENT

Copy and paste this block into your blank Google Doc — it'll come in as native, fully editable text. Apply the heading styles from Step 5 to each line as you go.

### TOP — insert the cover-topbar image

Before any text on page 1, **Insert → Image → Upload** `cover-topbar-2550x390.png`, set to **Behind text**, snap to top-left.

### Below the image — paste this:

```
[Apply: SUBTITLE / EYEBROW · cobalt]
§ FIELD REPORT · MISSION SGL-XXXX

[Apply: TITLE · 36pt navy]
[Mission Title]
[Site Name]

[Apply: NORMAL serif italic · 14pt]
Prepared for [Client Name].
Captured under [Compliance Frame · e.g. NERC FAC-003-5].

──────────────────────────────────────  ← (horizontal rule)

[Apply: SUBTITLE · cobalt]
MISSION SPECS

[Apply: NORMAL — but inside a 2-column table; left col bold-mono, right col mono]

| MISSION                | SGL-XXXX                       |
| DATE OF FLIGHT         | DD MMM YYYY                    |
| LOCATION               | LL.LLLL°N · LL.LLLL°W          |
|                        | [County, State]                |
| AREA                   | XXX acres                      |
| PILOT-IN-COMMAND       | [Name] · Part 107 PT-XXXXX     |
| AIRCRAFT               | Freefly Astro Max · NDAA       |
| SENSORS                | [Sensor Stack]                 |
| GROUND CONTROL POINTS  | X (lat/lon recorded)           |
| DELIVERABLE GRADE      | ASPRS CLASS II                 |
| HORIZONTAL RMSE        | 0.0XX m                        |
| VERTICAL RMSE          | 0.0XX m                        |

──────────────────────────────────────

[Apply: SUBTITLE · cobalt]
COMPLIANCE

NDAA · §889 COMPLIANT
FAA PART 107 · BLUE UAS CLEARED · $2M AVIATION LIABILITY

──────────────────────────────────────

[Apply: SUBTITLE · small mono dim]
REPORT VERSION 1.0 · ISSUED [DD MMM YYYY]
SIGHTLINE GEOSPATIAL · 1502 BROWN DEER RD · CORALVILLE, IA · 52241 · +1 (319) 326-7212
```

To make the spec table:
- **Insert → Table → 2 columns × 12 rows**
- Right-click table → **Table properties**: cell borders `0.5pt` color `#1B2A4A` at 20% opacity
- Left column: JetBrains Mono · 500 · 9pt · color `#1B2A4A` at 55% opacity · letter-spacing wide
- Right column: JetBrains Mono · 700 · 11pt · color `#1B2A4A`

### Cover-page bottom — section break
After the last metadata line, **Insert → Break → Section break (next page)**. This makes page 2 onwards a separate section so the body header/footer applies but the cover stays clean.

In **Options → "Different first page"** check this box — the cover-topbar image (top of page 1) will show but the body page-header image won't repeat on page 1.

---

## BODY-PAGE SECTION TEMPLATE (paste after the section break)

```
[Apply: HEADING 1]
01 / Executive Summary

[Apply: NORMAL serif body]
[1-2 paragraphs. What was flown, what we delivered, the headline finding, any
risk flags. Keep this readable in 30 seconds — every other section supports it.]

[Apply: SUBTITLE · cobalt]
KEY FINDINGS

• [Finding 1]
• [Finding 2]
• [Finding 3]


[Apply: HEADING 1]
02 / Mission Specifications

[Apply: HEADING 2]
2.1 Flight Parameters

[NORMAL body — flight altitude AGL, GSD, overlap forward / sideward, total
flight time, total frames captured, battery cycles.]

[Apply: HEADING 2]
2.2 Weather at Altitude

[Wind speed, ceiling, visibility, temperature, dew point — pull from real
NOAA / METAR data at the flight time.]

[Apply: HEADING 2]
2.3 Ground Control Network

[GCP count, geometry, sub-cm RTK base station info, control sheet ref to
Appendix B.]


[Apply: HEADING 1]
03 / Methodology

[Apply: HEADING 2]
3.1 Capture

[Apply: HEADING 2]
3.2 Processing Pipeline

[Apply: HEADING 2]
3.3 Calibration


[Apply: HEADING 1]
04 / Deliverables

[Apply: SUBTITLE]
ARTIFACTS SHIPPED WITH THIS REPORT

| ORTHOMOSAIC          | GeoTIFF + WMS tile service       |
| DIGITAL SURFACE MODEL| GeoTIFF · 1m resolution           |
| POINT CLOUD          | LAS 1.4 · classified              |
| TAGGED INSPECTION    | PDF · per-asset findings          |
| GIS LAYER PACK       | Esri FGDB · shapefile · GeoJSON   |


[Apply: HEADING 1]
05 / Findings & Analysis

[Body content with embedded figures. For each figure:
  • Insert → Image (the captured plate, ortho excerpt, thermal frame)
  • Below: apply SUBTITLE style — "FIGURE N · DESCRIPTION"
]


[Apply: HEADING 1]
06 / Accuracy Report

[NORMAL body — RMSE-H, RMSE-V, GCP residuals table, ASPRS class certification
statement.]


[Apply: HEADING 1]
07 / Compliance Documentation

[Apply: HEADING 2]
7.1 Aircraft & Platform

[NDAA §889 attestation · Blue UAS confirmation · airframe serial number]

[Apply: HEADING 2]
7.2 Operations

[FAA Part 107 PIC certification · operational waivers if any · NOTAM filings]

[Apply: HEADING 2]
7.3 Regulatory Frame

[NERC FAC-003-5 / PHMSA / OSHA reference as applicable to this engagement]


[Apply: HEADING 1]
Appendices

[Apply: HEADING 2]
A — Flight Log
B — GCP Control Sheet
C — Sensor Calibration Certificates
D — Pilot Certification & Certificate of Insurance
E — Chain-of-Custody Log
```

---

## WORKFLOW PER REPORT

1. **File → Make a copy** of your template doc → rename "[Project] Field Report - DD MMM YYYY"
2. Replace every `[bracketed]` placeholder with the real data (Cmd/Ctrl+F → Find & replace makes this fast)
3. Insert figures inline (Insert → Image → choose your ortho, thermal frames, etc.)
4. Auto-update the table of contents (right-click TOC → Refresh) if you added one
5. **File → Download → PDF** → send

---

## PRO TIPS

- **Find & Replace for placeholders**: Cmd/Ctrl+F → "Replace" → search `[Mission Title]` → replace with the real title. Repeat for all bracketed fields.
- **Cross-references inside the report**: Highlight a heading → right-click → "Copy heading link" → paste anywhere as inline body text to make a clickable jump.
- **Table of contents**: After your headings are in place, **Insert → Table of contents → Plain text** generates the TOC from H1/H2.
- **Footnotes for compliance citations**: `Insert → Footnote` — use these to cite NERC clauses, ASPRS sections, NESC standards.
- **Always send as PDF**: Engineering reports should not reflow. Word/Docs will. PDF is fixed.

---

## FILE REFERENCE

| File | Use |
|---|---|
| `brand-assets/png/report/cover-topbar-2550x390.png` | Insert at top of page 1, behind text |
| `brand-assets/png/report/page-header-2550x240.png` | Insert in document header, behind text |
| `brand-assets/png/report/page-footer-2550x150.png` | Insert in document footer, behind text |
| `brand-assets/svg/report/cover-topbar.svg` | Vector master for future edits |
| `brand-assets/svg/report/page-header.svg` | Vector master |
| `brand-assets/svg/report/page-footer.svg` | Vector master |
