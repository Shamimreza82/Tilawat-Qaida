# Unresolved Content — needs human verification

> **Generated file** — produced by `scripts/extract/build_docs.py` from the DOCX extraction. Do not edit the tables by hand; fix the source data and re-run.

Nothing in this list may be "fixed" by a developer. Each item needs a decision from a proofreader
with the physical book or a better scan, and Arabic items need a qualified Qari/teacher.
Until an item is closed, the page that contains it stays `status: "draft"` in the app and shows a
small "যাচাই চলছে" (verification pending) marker.

**How to close an item:** write the decision in the *Decision* column, the reviewer's name and date in
*Verified by*, change *Status* to `Closed`, then apply the change to `content/pages/pNNN.ts`.

## A. Project-level questions (raised during analysis)
| ID | Page | Question | Status | Decision | Verified by |
|---|---|---|---|---|---|
| U-000 | 1–4 | Printed pages 1–4 (cover, title, preface/contents) are absent from both the PDF and the DOCX. Does the book have content there that must be in the app? | Open | App starts at p5 for now (client decision 2026-12-15). | |
| Q-001 | 5 | The heading says *আরবী ২৯ হরফ* but the grid shows 30 cells: both ي and ے (yeh barree). Keep exactly as printed? What should the learner hear when tapping ے? | Open | Kept as printed. | |
| Q-002 | 17–20 | Joined forms without harakat (e.g. با, بو, بى, خب): should a tap play the spelled-out letter names (e.g. "বা আলিফ") or a reading? | Open | | |
| Q-003 | 11–16 | Drill pairs such as هَ هِ: one recording for the pair, or each syllable separately? (App supports either; recording list currently assumes one clip per printed cell.) | Open | | |
| Q-004 | all | The book uses three yeh glyphs (ي U+064A, ى U+0649, ی U+06CC) as printed. They are kept distinct in text; the recording list treats them as the same sound for single letters. Confirm. | Open | | |
| Q-005 | all | Font: the DOCX uses fonts named "Qaida Naskh Literal" / "Qaida Verse". Their licence is unknown, so the app uses Noto Naskh Arabic (OFL), which covers all 67 Arabic codepoints the book uses, including the IndoPak marks. A Qari should still confirm on-device rendering of every page. | Font chosen; device check open | | |
| Q-006 | 50–51 | The prayer-dua pages are not numbered as a lesson. Should they appear as their own entry in the contents (as now)? | Open | | |
| Q-007 | 20 | Raised while curating (2026-12-15): in the word table the scan seems to read differently from the DOCX text in three cells: مقطع (scan looks like مفطع, one dot on the second letter), تبليك (scan looks like تمليك) and والؤ (scan seems to show a mim before the hamza-on-waw, والمؤ). The DOCX reviewer had already confirmed جخث and والؤ against an enlarged crop. The app keeps the DOCX text. | Open | | |
| Q-008 | 41, 45–54 | Raised while curating (2026-12-15): on the reading-line, dua and surah pages a phrase that continues onto the next printed line is one tappable item (one recording), and each surah has one item per ayah. On page 41 no separator is printed between عَلَى الْاَرْضِ (end of line 4) and مَثَلًا لِّبَنِيٓ اِسْرَآءِيلَ (start of line 5), so they are one item although they look like two separate phrases. Confirm the units, or say where to split. | Open | One item per printed phrase / ayah. | |

## B. Unresolved scan details recorded by the DOCX reviewer (per page)
Coordinates are in source-scan pixels as written by the reviewer.

| ID | Page | Detail | Status | Decision | Verified by |
|---|---|---|---|---|---|
| U-001 | 5 | Block 2, source coordinates [76, 166, 567, 36]: The three very pale separators are represented by ○. Their exact ring ornament is not recoverable from the 722px scan. Source final-ya letterforms are often dotless while the Unicode transcription retains ي; this is a font/style question, not an authorized change of the letter. | Open | | |
| U-002 | 5 | Block 30, source coordinates [103, 811, 60, 53]: The bottom-left alphabet specimen is a wide bari-ye form. Existing U+06D2 is retained; exact historical source font glyph cannot establish a different Unicode identity. | Open | | |
| U-003 | 5 | Block 33, source coordinates [469, 816, 31, 47]: The source isolated heh is a compact crossed/teardrop glyph. Retain Arabic heh U+0647; replacing it with U+06C1 solely to imitate a font silhouette would be uncertain. | Open | | |
| U-004 | 6 | Block 49, source coordinates [582, 676, 32, 37]: Same source isolated-heh font variant as page 1; retain U+0647 rather than substituting a different letter solely for silhouette. | Open | | |
| U-005 | 7 | Block 79, source coordinates [224, 784, 279, 98]: The lower calligraphy interleaves magenta/black strokes and ornamental marks; the word sequence can be followed, but individual ornamental strokes and every small vowel cannot be certified from the embedded scan. Retain editable text and flag this specific panel for a higher-resolution source comparison. | Open | | |
| U-006 | 7 | Block 41, source coordinates [80, 578, 220, 41]: The tiny vowel sign in the final instruction word is not sharp enough to distinguish তৈরী from তৈরি with complete confidence; existing তৈরি is retained. | Open | | |
| U-007 | 8 | Block 55, source coordinates [548, 815, 91, 34]: The source uses dotless final-ya and curved sukun shapes. Vowel sequence is visible and retained; a source-compatible font should handle the glyph style, not an unsupported codepoint replacement. | Open | | |
| U-008 | 9 | Block 59, source coordinates [111, 838, 129, 18]: The source word is small and soft at the middle consonant; existing তাজভীদের is retained. The following কায়েদাহ is visibly supported and corrected. | Open | | |
| U-009 | 11 | Block 4, source coordinates [72, 257, 283, 290]: All 12 heh vowel combinations were checked; source isolates have a teardrop shape and joined forms are Naskh-like. Retain U+0647 and select a closer font rather than changing to Urdu heh without source character evidence. | Open | | |
| U-010 | 13 | Final-yeh choice is glyph driven: source page9 x364–646,y218–344 is visibly dotless at the final yeh. U+06CC is used for source glyph fidelity, not an assertion that the printed lesson changes letter identity. | Open | | |
| U-011 | 18 | The page14 lesson teaches a dotless yeh glyph; existing U+0649 encoding was retained rather than silently normalizing all content. Its glyph matches the scan, but semantically a South Asian yeh U+06CC may be preferable consistently throughout the book. | Open | | |
| U-012 | 19 | Top/second teaching heads are bespoke partial letters with intentionally shared strokes. Their editable Unicode head glyphs plus separate lines preserve legible teaching content but font contours/joins require visual verification. Source resolution723×960 prevents certifying subpixel stroke widths. | Open | | |
| U-013 | 20 | Source phrase after اشهد ان at x130–200,y811–851 has an unusual low-resolution ligature whose shape could resemble لله or a stylized لا. Retained draft لا provisionally, following root reinspection; exact phrase cannot be certified from this scan. Must check clearer original before release. | Open | | |
| U-014 | 20 | Pedagogical chain at x77–276,y602–651 includes tightly shared kaaf/lam/baa strokes; retained ططعفقكلبنهيـا as draft. No clear visual evidence warranted changing its closely joined consonants. | Open | | |
| U-015 | 20 | Green examples x74–647,y537–590 use vertically stacked forms. Native letter strings are preserved (بج،يح،نخ،تح،تج), but final chosen font must reproduce or approximate source stacking without losing dots. | Open | | |
| U-016 | 21 | Block 21, source coordinates [358, 218, 69, 51]: Medial base-letter cusp is blurred at source resolution; mim is the stronger visual reading, supported by a second reviewer, but cannot be certified against a clearer scan. Previous وعليك clearly mismatched. | Open | | |
| U-017 | 21 | Block ?, source coordinates [138, 719, 470, 26]: The small source Bengali vowel under স in the repeated word সুরা/সূরা is blurred. Existing সুরা retained rather than guessing a long-vowel spelling. | Open | | |
| U-018 | 23 | Block ?, source coordinates [81, 722, 558, 142]: Letter/mark identities reviewed, but dagger-alif/vertical-kasra/inverted-damma stroke positioning is font-dependent. The 722px scan and Unicode rendering cannot establish exact stroke placement; source uses South Asian instructional shapes. | Open | | |
| U-019 | 25 | Block 35, source coordinates [360, 499, 290, 52]: The only small upper mark left of the tall kaf appears to be the source bent-head sukun on waw. Its exact attachment should be rechecked if a sharper scan becomes available; extra assumed vowels were removed. | Open | | |
| U-020 | 29 | Page25 x429–517,y174–232: source وَالَّيْلِ shows only one medial lam stem; the source-visible spelling is preserved, without adding another lam from a canonical spelling. Final-yā source glyphs are dotless; normal ي retained as instructed, with font-shape difference remaining. | Open | | |
| U-021 | 30 | Page26 x497–630 y621–652: وَتُحِبُّوْنَ الْمَالَ has a very small mark over the long waw; retained existing sukun because a small mark is visible, but its exact outline is limited by the 723px source. Final-yā dotless source style remains font-dependent. | Open | | |
| U-022 | 31 | Page27 model-test row3 x140–388 y734–752: source সুরা/সূরা vowel-tail distinction remains too small for certainty; existing সূরা retained. Row4 title আয়াতুল কুরআন is visibly paired with the character/Quran-recitation line in the source, so the apparent topical mismatch was preserved. | Open | | |
| U-023 | 32 | Final ya in terminology words طبيعي/عارضي/حرفي/كلمي is visibly dotless in the source font; kept normal ي rather than converting the linguistic letter to alif maqsura. Source-faithful final-yā font shape still needs render verification. | Open | | |
| U-024 | 33 | Page29 source-outline stop circles are thin hollow circles; textual ○ remains a glyph approximation and may need vector placement. Final-yā dotless style remains font-dependent. | Open | | |
| U-025 | 34 | Page30 x106–185 y397–447: يٰٓاَبَتِ uses a very small standing stroke below its thin madd, restored as dagger alif plus madd on ya. Exact placement and thin/thick madd shape depend on the final font. Page30 x167–348 y621–644 title/subtitle remain low-resolution; ك্ব conjunct corrected, but Bengali subtitle vowel-tail shapes need final render comparison. | Open | | |
| U-026 | 35 | Page31 x534–626,y448–512: the compact آٰلْـٰٔنَ construction was transcribed from visible standing strokes, hamza and heavy madd; precise mark anchoring cannot be certified from 723px source and must be checked in the chosen Quranic font. Source thick crescent madd differs stylistically from generic U+0653 wave. | Open | | |
| U-027 | 36 | Page32 heavy-crescent vs thin-wave madd shapes share U+0653 in Unicode and require font/style verification. Final-yā dotless source style remains font-dependent. The 723px source limits exact reproduction of tiny stop-circle and madd contours; letters and individually distinguishable vowel marks were checked in all blocks. | Open | | |
| U-028 | 37 | Block 104, source coordinates not specified: {'block_index': 104, 'coordinates': [455, 855, 493, 884], 'detail': 'Very small dot/stroke detail in اٰنِيَةٍ remains limited by the 723×960 scan. Standing-alif form is visible; exact original mark contour cannot be reproduced from pixels.'} | Open | | |
| U-029 | 38 | Block 20, source coordinates not specified: {'block_index': 20, 'coordinates': [266, 583, 298, 620], 'detail': 'The source prints بَاْسٍ with no separately discernible hamza on alif at this scan resolution. Plain alif retained as seen; inspect a sharper source before adding a hamza.'} | Open | | |
| U-030 | 38 | Block 14, source coordinates not specified: {'block_index': 14, 'coordinates': [555, 475, 615, 520], 'detail': 'Small high meem and sukun on nun are extremely close. Both visible signs retained; exact source placement needs font-level adjustment.'} | Open | | |
| U-031 | 40 | Block 11, source coordinates not specified: {'block_index': 11, 'coordinates': [307, 431, 417, 476], 'detail': 'The scan shows نُوحٌ سَاَلَهُمْ; hamza details over the internal alif are not separately discernible. Do not silently replace from a remembered/canonical wording.'} | Open | | |
| U-032 | 40 | Block 0, source coordinates not specified: {'block_index': 0, 'coordinates': [250, 177, 372, 203], 'detail': 'The scan is too small to certify the final vowel shape in হাকীকীও; existing long-vowel spelling retained, with no conjectural normalization.'} | Open | | |
| U-033 | 41 | Block 6, source coordinates not specified: {'block_index': 6, 'coordinates': [72, 547, 650, 619], 'detail': 'Source itself has no separator between زَكّٰهَا and عَذَابًا. Kept that layout/text exactly rather than inserting an inferred verse boundary.'} | Open | | |
| U-034 | 44 | Block 11, source coordinates not specified: {'block_index': 11, 'coordinates': [74, 331, 648, 374], 'detail': 'Bangla transliteration মুস্তা’লিয়াহ includes a tiny apostrophe-like mark in the scan. Existing spelling retained; exact punctuation shape cannot be certified at this resolution.'} | Open | | |
| U-035 | 45 | Block 11, source coordinates not specified: {'block_index': 11, 'coordinates': [349, 435, 411, 464], 'detail': 'The imalah ra bears a visible vertical below-mark. Unicode subscript alif U+0656 is the closest editable representation; exact source calligraphic placement should be inspected in final render.'} | Open | | |
| U-036 | 46 | Source is a 722/723×960 raster. Every block was visually checked in enlarged crops, but the exact contours of very small sukun/short-vowel marks cannot be certified from these pixels; font glyph shapes differ from the scan. | Open | | |
| U-037 | 46 | Block3 y302:370: tiny marks around يُمْنٰى and final ه of أمره remain dependent on source raster; restored only clearly visible madd strokes. | Open | | |
| U-038 | 47 | Source is a 722/723×960 raster. Every block was visually checked in enlarged crops, but the exact contours of very small sukun/short-vowel marks cannot be certified from these pixels; font glyph shapes differ from the scan. | Open | | |
| U-039 | 47 | Block6 x482:635,y519:590: final hamza/short-vowel arrangement in ملجأ is only a few pixels; bare-alif spelling retained as visible but exact diacritic contour remains uncertain. | Open | | |
| U-040 | 48 | Source is a 722/723×960 raster. Every block was visually checked in enlarged crops, but the exact contours of very small sukun/short-vowel marks cannot be certified from these pixels; font glyph shapes differ from the scan. | Open | | |
| U-041 | 48 | Block7, لنَسْفَعًا at x300:458,y597:662: tiny superscript sign above final ع/ا is visible but too small to encode confidently; it has not been guessed. | Open | | |
| U-042 | 49 | Source is a 722/723×960 raster. Every block was visually checked in enlarged crops, but the exact contours of very small sukun/short-vowel marks cannot be certified from these pixels; font glyph shapes differ from the scan. | Open | | |
| U-043 | 49 | Block0, إلى الله at x429:514,y86:126: very small hollow mark above the final alif/maqsura should be rechecked from a higher-resolution original. | Open | | |
| U-044 | 50 | Source is a 722/723×960 raster. Every block was visually checked in enlarged crops, but the exact contours of very small sukun/short-vowel marks cannot be certified from these pixels; font glyph shapes differ from the scan. | Open | | |
| U-045 | 51 | Source is a 722/723×960 raster. Every block was visually checked in enlarged crops, but the exact contours of very small sukun/short-vowel marks cannot be certified from these pixels; font glyph shapes differ from the scan. | Open | | |
| U-046 | 51 | All four Bengali prayer headings and all Arabic prayer lines were read; their narrow-font vowel contours remain limited by source resolution. | Open | | |
| U-047 | 52 | Source is a 722/723×960 raster. Every block was visually checked in enlarged crops, but the exact contours of very small sukun/short-vowel marks cannot be certified from these pixels; font glyph shapes differ from the scan. | Open | | |
| U-048 | 52 | Fatiha sign after عَلَيْهِمْ near x455,y454 is indistinct; retained existing ۙ as approximation. Nas first text line ends with clearly readable small لا (restored) above another tiny loop at x81,y609; the lower loop is not encoded because its form is ambiguous. | Open | | |
| U-049 | 53 | Source is a 722/723×960 raster. Every block was visually checked in enlarged crops, but the exact contours of very small sukun/short-vowel marks cannot be certified from these pixels; font glyph shapes differ from the scan. | Open | | |
| U-050 | 53 | Ikhlas heading digit at x559:573,y95:109 is visibly ٣; retained even though four verse markers appear. | Open | | |
| U-051 | 54 | Source is a 722/723×960 raster. Every block was visually checked in enlarged crops, but the exact contours of very small sukun/short-vowel marks cannot be certified from these pixels; font glyph shapes differ from the scan. | Open | | |
| U-052 | 54 | Quraysh heading digit at x559:573,y510:526 is visibly ٣; retained even though four verse markers appear. | Open | | |
| U-053 | 54 | Tiny sign after جوع near x281,y666 remains indistinct; existing ۙ is only an approximation. | Open | | |

## C. Confirmed corrections
The DOCX comments also list 522 corrections that the
reviewer says are confirmed against the scan; they are already applied in the DOCX text. They are kept in
`content/_extracted/comments.json`. They still need the same Qari sign-off as the rest of the page before
a page can move from `draft` to `verified`.
