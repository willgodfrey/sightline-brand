# Sightline · Google Docs Letterhead — Setup Guide

You have two image files for letterhead:

- **`brand-assets/png/letterhead/header-2550x450.png`** — Header (8.5" × 1.5", 300 DPI)
- **`brand-assets/png/letterhead/footer-2550x225.png`** — Footer (8.5" × 0.75", 300 DPI)

Both are designed to bleed to the very edge of a US Letter page when inserted properly. Follow these steps to set them up in Google Docs.

---

## One-time setup (saves a template you'll reuse)

### 1. Set page margins to 0.5" all sides
- **File → Page setup**
- Top: `0.5"` · Bottom: `0.5"` · Left: `1"` · Right: `1"`
- Click **OK**

### 2. Set header & footer margin to 0
- **Insert → Headers & footers → Header**
- Once the header opens, click **Options → Header format**
- Set **Header margin from top** to `0`
- Set **Footer margin from bottom** to `0`
- Click **Apply**

### 3. Insert the header image
- Click inside the header area
- **Insert → Image → Upload from computer**
- Choose `header-2550x450.png`
- The image inserts at full width — perfect.
- Click the image, then click the **In-line** dropdown at the bottom → **Behind text** (so your body text can flow underneath if needed)
- Drag/snap the image to the very top-left corner of the page

### 4. Insert the footer image
- Scroll to the bottom of the page → click into the footer area
- **Insert → Image → Upload from computer**
- Choose `footer-2550x225.png`
- Click image → **In-line → Behind text**
- Snap to the very bottom-left corner of the page

### 5. Set body text margins
- Click out of the header/footer
- The header takes ~1.5" of vertical space, footer ~0.75"
- Set the document's **top margin** to `1.75"` and **bottom margin** to `1.25"`
- This leaves a clean working area for your letter body

### 6. Save as a template
- **File → Make a copy** when you want to use it for a new letter
- Or, if you have Google Workspace: **File → Save as template** to add it to your team's template gallery

---

## Quick recipe (for each new letter)

1. Open your saved letterhead doc
2. **File → Make a copy** → rename
3. Type your letter starting below the header
4. **File → Download → PDF** when ready to send

---

## Pro tips

- **Don't resize** the header/footer images — they're designed at exactly 8.5" wide. Resizing them in Docs introduces alignment drift.
- **Multi-page letters**: by default, Google Docs repeats the header/footer on every page. Good. If you want a different first page (e.g. cover page with a different header), enable **Options → Different first page**.
- **Print preview**: always check **File → Print preview** before sending — confirms the header bleeds correctly to all edges.
- **Send as PDF, not .docx**: PDF preserves the layout exactly. Word will reflow it.

---

## File reference

| File | Use |
|---|---|
| `brand-assets/png/letterhead/header-2550x450.png` | Header at 300 DPI (printable) |
| `brand-assets/png/letterhead/header-1700x300.png` | Header at 200 DPI (smaller file, screen) |
| `brand-assets/png/letterhead/footer-2550x225.png` | Footer at 300 DPI |
| `brand-assets/png/letterhead/footer-1700x150.png` | Footer at 200 DPI |
| `brand-assets/svg/letterhead/header.svg` | Vector master (for future edits) |
| `brand-assets/svg/letterhead/footer.svg` | Vector master |
