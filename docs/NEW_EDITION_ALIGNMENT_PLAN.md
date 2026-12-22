# New Edition Alignment Plan

**Status:** step 1 (page order) checked and complete on 2026-12-22. Steps 2–6 are waiting for approval.

**Goal:** make the app follow the new edition PDF (`ALL---.pdf`, created 2026-12-21, 50 pages, no text layer, not in the repository).

**How it was compared:** by eye, each PDF page beside the app's scan at the same position, plus the page files for the pages that looked different. Very small harakat or dot differences could be missed, so the Qari still needs to proofread.

## 1. Page order

All 50 pages are in the right place (`pageOrder` in `content/lessons.json`). Commit `42ec3b4` and earlier have the old order.

| PDF page | Content | Old order (`42ec3b4`) | New order |
|---|---|---|---|
| 1–6 | Letters, lessons 1–2 | Same order, numbered 5–10 | Matches, 1–6 |
| 7–11 | Murakkab | Lesson 4, after Makhraj | Matches, lesson 3 |
| 12–17 | Makhraj, 29 letters | Lesson 3, before Murakkab | Matches, lesson 4 |
| 18–50 | Lessons 5–12 | Same order, numbered 22–54 | Matches, 18–50 |

## 2. Mismatches inside pages

| PDF page | File | PDF | App now |
|---|---|---|---|
| 1 | `p005` | Alphabet ends at ي | Has an extra ے (see U-002) |
| 12–16 | `p011`–`p015` | Rows 2–4 of each box go zabar → zer → pesh | Old order: row 2 zabar, pesh, zer; row 3 zer, zabar, pesh; row 4 pesh, zabar, zer |
| 18 | `p022` | First grid ends قَا كَا لَا / مَا هَا دَا ذَا رَا زَا وَا ءَا | Ends قَا / مَا كَا هَا دَا ذَا رَا زَا وَا لَا; no ءَا |
| 18 | `p022` | Intro line reads "মাদের হরফ ৩টি (যথা)" | Reads "মাদের হরফ ৩টি" followed by ا و ى |
| 19 | `p023` | Row 2 is khara zer, row 3 is ulta pesh; row 5 is فٖ قٖ كٖ مٖ اٖ هٖ; row 6 ends with ىٗ | 17 cells still have the old marks |
| 46 | `p050` | Starts with a new dua after Azan (title, Arabic, Bengali meaning) | Missing |

Other points:

- **Page images:** `assets/book-pages/` still holds the old green pages, with the old page numbers and the old titles of lessons 3 and 4.
- **PDF mistakes:** some differences are errors in the PDF, such as page 28 titled "তাশদীদ" instead of "মাদের বিবরণ". They are listed in `PDF_CORRECTIONS_FOR_PUBLISHER_BN.html` and should not be copied into the app.

## 3. Steps

1. **Keep the current page order.** `content:validate` and the content tests pass with it (2026-12-22).
2. **Fix the item order** on pages 12–16 and 18. Audio IDs come from the text, so existing recordings stay linked.
3. **Update the content** on pages 1, 18, 19 and 46.
   - Copy new wording from the PDF into `content/new-edition-text.json`.
   - The 18 new sounds (17 on page 19, ءَا on page 18) and the Azan dua have no recordings, so they show as *pending*.
   - Log doubts in the unresolved list. One is already known: in the Azan dua, القائمة looks like القابمة in the PDF (item 42 of the publisher list).
4. **Replace the 50 page images** with the new PDF's pages and realign the tap areas on them.
5. **Rebuild and check:** `content:build`, `content:validate`, lint, typecheck and all tests; then view the changed pages in the app. Pages stay `draft`.
6. **Commit and push** only when asked.

## 4. Open decision

The PDF is black and white and still has the mistakes in the publisher list. Recommended: do steps 1–3 and 5 now, and do step 4 when the publisher sends the corrected PDF. Until then, the page images will not match the app's text on the changed pages.
