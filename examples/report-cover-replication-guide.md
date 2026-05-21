# Sightline · Replicating the Magazine-Style Cover Page

You like the original cover — the navy left rail, the massive display title, the two-column metadata block, the editorial italic subtitle. Here's what it takes to rebuild it as a fully editable document in either Google Docs or Apple Pages.

## Honest comparison first

| Element | Google Docs | Apple Pages |
|---|---|---|
| Navy left rail with vertical text | Hack (image, no native way) | **Native** — drag a colored rectangle to the page edge, rotate text 90° |
| Massive display headline | Yes — Bricolage Grotesque 68pt | Yes — better typography controls |
| Editorial italic subtitle | Yes — Newsreader 22pt italic | Yes |
| 2-column metadata table | Yes — but limited cell styling | **Better** — proper table styles, fixed column widths |
| Hairline rules | Yes — paragraph border-bottom | **Better** — actual shapes |
| Page-edge bleed | Hack (zero margins + image) | **Native** — "Print Edge to Edge" toggle |
| Multiple page templates in one doc | Limited | **Yes** — true template system |
| Saved as a reusable template | Make a copy each time | **Native** template system |

**Verdict**: Apple Pages is the right tool. It was designed for this kind of document; Google Docs was designed for memos. If you have a Mac, switch to Pages for this one piece. If you don't, the Google Docs version works but takes more setup tricks.

---

## Files you'll need (already in your brand-assets/ folder)

- `brand-assets/png/report/left-rail-144x3300.png` — **NEW** — navy rail with vertical text (8.5″ tall × 0.48″ wide)
- `brand-assets/png/report/cover-topbar-2550x390.png` — logo + wordmark + horizontal rule for top of cover
- `brand-assets/svg/lockup/lockup-horizontal-navy-tight.svg` — for the body-page header

---

## APPLE PAGES — the right way (recommended)

### Step 1 — New blank document
- Open Pages → **Blank** template → page size US Letter, portrait
- **File → Page Setup** → **Document Margins**: Top 0.8″ · Bottom 0.5″ · Left 0.95″ · Right 0.5″
  (the left margin is generous because of the rail; the right is tight because we want lots of horizontal room)
- **Document inspector → Document tab → check "Document Body"** so you can use page-level layout

### Step 2 — Navy left rail
**Two options:**

**Option A · As an image (easiest):**
- Drag `left-rail-144x3300.png` onto the page
- Click image → Format inspector → **Arrange → Section masters → Set as section background** (or just position it manually)
- Position: X = 0″, Y = 0″, width = 0.48″, height = 11″ (full page)
- **Arrange → Place in background → Section master** so it appears on every page in this section

**Option B · As a native shape (cleaner, fully editable):**
- **Insert → Shape → Rectangle**
- Resize to 0.48″ × 11″
- Position: X = 0″, Y = 0″
- Fill color: `#1B2A4A` (in the color picker → "Show Colors" → enter hex)
- No border
- Now add a text box on top: **Insert → Text Box**
- Type: `FIELD REPORT · VOLUME III · 2026`
- Format: JetBrains Mono, 10pt, color #F6F7F9
- Rotate -90° (in Format → Arrange → Rotate)
- Position centered on the navy rectangle
- Select both objects → right-click → **Group**
- Right-click group → **Place in Background** so it doesn't move when you click elsewhere

### Step 3 — Top mark + wordmark
- **Insert → Image** → pick `lockup-horizontal-navy-tight.svg`
- Position: X = 0.95″, Y = 0.7″, width = 2.3″
- This is the same mark + Sightline + GEOSPATIAL lockup used elsewhere

### Step 4 — Top hairline + utility text
- Type `sightlinegeospatial.com` aligned right at the same Y as the mark
- Below both, type ` ` then **Insert → Line → Horizontal Line** spanning from x=0.95″ to x=7.7″
- Format: 0.8pt, navy color

### Step 5 — Eyebrow + title block
Below the rule (around y=2.0″), type:

```
§ FIELD REPORT
[MISSION ID] · [PROJECT TYPE]
```
Apply the **JetBrains Mono · 11pt · cobalt #2563EB · letter-spacing 0.2em** paragraph style to these two lines.

Then a paragraph break, then:
```
[Mission Title]
[Site Name]
```
Apply: **Bricolage Grotesque · 700 · 68pt · navy · letter-spacing -0.04em · line-height 0.92**

### Step 6 — Italic editorial subtitle
```
Prepared for [Client Name].
Captured under [Compliance Frame].
```
Apply: **Newsreader · italic · 22pt · navy**

### Step 7 — Hairline rule, then 2-column metadata table
- **Insert → Line → Horizontal Line** at around y=6.0″
- Then **Insert → Table** → 2 columns × 8 rows
- Set fixed column widths: col 1 = 1.5″, col 2 = 1.5″ (cells are skinny, packed)
- Or do TWO 2-column tables side by side for a 4-column layout
- Style: cell borders off, top/bottom borders 0.5pt navy 20% opacity

Fill in:

| Left column                | Right column                       |
|---|---|
| MISSION                    | SGL-XXXX                            |
| DATE OF FLIGHT             | DD MMM YYYY                         |
| LOCATION                   | LL.LLLL°N · LL.LLLL°W               |
| AREA                       | XXX acres                           |
| PILOT-IN-COMMAND           | [Name] · PT-XXXXX                   |
| AIRCRAFT                   | Freefly Astro Max · NDAA            |
| SENSORS                    | [Sensor Stack]                      |
| DELIVERABLE GRADE          | ASPRS CLASS II                      |

- Left column: JetBrains Mono · 500 · 9pt · 55% navy · letter-spacing 0.2em
- Right column: JetBrains Mono · 700 · 11pt · navy

### Step 8 — Bottom hairline + compliance + page identifier
Below the table:
```
[hairline rule]
NDAA · §889 COMPLIANT                                            REPORT VERSION 1.0
FAA PART 107 · BLUE UAS CLEARED · $2M AVIATION LIABILITY        ISSUED [DD MMM YYYY]
[hairline rule]
SIGHTLINE GEOSPATIAL · 1502 BROWN DEER RD · CORALVILLE, IA · 52241 · +1 (319) 326-7212
```
All in JetBrains Mono · 9pt · letter-spacing 0.25em. Left column cobalt where indicated, otherwise navy at 55%.

### Step 9 — Section break, then body pages start
**Insert → Section Break (next page)**. New section gets its own header/footer where you place the smaller body-page header image.

### Step 10 — Save as template
**File → Save as Template** → name it "Sightline Field Report". Now it shows up in **File → New from Template** every time.

---

## GOOGLE DOCS — if you don't have Pages

Honest truth: Google Docs can replicate this, but the navy left rail is the friction point. It's manageable with one trick.

### Step 1 — Page setup
- **File → Page setup**
- Letter portrait
- Top `0.8"` · Bottom `0.5"` · Left `0.95"` · Right `0.5"`
- Click **OK**

### Step 2 — Navy left rail (the trick)
- **Insert → Image → Upload** `left-rail-144x3300.png`
- Click image → bottom dropdown → **Behind text**
- Drag to position X=0″, Y=0″
- The image is `0.48" × 11"` and will sit flush against the left page edge
- Click image → click the three-dot menu → **All image options** → Position → **Fix position on page** + uncheck **Move with text**

### Step 3 — Insert the cover-topbar image
- Top of page 1: **Insert → Image** `cover-topbar-2550x390.png`
- Behind text, snap to top-left of the body area (not over the rail)
- Width = 7.55″, height = 1.15″

### Step 4 — Type the cover content
Below the topbar image (about 1.2″ from top), paste this block — apply the styles from your saved heading styles:

```
[SUBTITLE eyebrow — cobalt mono]
§ FIELD REPORT · [MISSION SGL-XXXX] · [PROJECT TYPE]

[TITLE — Bricolage 68pt navy]
[Mission Title]
[Site Name]

[NORMAL italic serif — Newsreader 22pt]
Prepared for [Client Name].
Captured under [Compliance Frame].

──────────────────────────────────────  ← Insert → Horizontal line

[insert 2-column table here — see styling spec below]

──────────────────────────────────────

[SUBTITLE — small mono cobalt]
NDAA · §889 COMPLIANT
[SUBTITLE — small mono dim navy]
FAA PART 107 · BLUE UAS CLEARED · $2M AVIATION LIABILITY · REPORT VERSION 1.0 · ISSUED [DD MMM YYYY]
SIGHTLINE GEOSPATIAL · 1502 BROWN DEER RD · CORALVILLE, IA · 52241 · +1 (319) 326-7212
```

For the table:
- **Insert → Table → 2 columns × 8 rows**
- Right-click table → **Table properties** → **Cell borders**: top/bottom only, 0.5pt, navy `#1B2A4A`
- Left column: JetBrains Mono 9pt 55% navy letter-spacing wide
- Right column: JetBrains Mono 11pt 700 navy

### Step 5 — Section break
After the last metadata line, **Insert → Break → Section break (next page)**. From page 2 onward, the body-page header & footer (the smaller versions) get inserted via the normal Insert → Headers & footers flow.

### Step 6 — Make-a-copy workflow
- Open your template doc
- **File → Make a copy** → rename for the new project
- Find & Replace each `[bracketed]` placeholder

---

## SUMMARY — what's the recommendation?

**If you have a Mac:** Use Apple Pages. Save it as a template. It will look like the original mockup, and editing is natural — drag the rail, click in any block to retype, replace the lockup as needed.

**If you're locked into Google Docs:** It works, but expect to fight the navy left rail (use the image trick from Step 2). Everything else translates cleanly.

**Best of both worlds:** Build the master template in Pages, then export to PDF for client delivery. Body of report can still live in Google Docs if your team needs to collaborate on the writing — copy/paste the body text into the Pages cover when ready.
