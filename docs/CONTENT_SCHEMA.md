# Content Schema

The authoritative types live in `src/types/content.ts`; this document explains them.

## 1. Pipeline
```
PDF (scan) ──render_pdf.py──► assets/book-pages/pNNN.webp
DOCX ──extract_docx.py──► content/_extracted/{pages,comments}.json   (generated, read-only)
                              │  hand curation (copy text verbatim, give it structure)
                              ▼
                      content/pages/pNNN.ts  ──► src/services/content/pages.ts ──► Reader
                              │
          scripts/build-content-index.ts ──► content/generated/{audio-registry,scans,curated-pages}.ts
                                        └──► docs/audio/curated-arabic-recording-list.csv
```
`build_docs.py` also writes `docs/audio/arabic-recording-list.csv`, a provisional list for the whole book
taken from the raw DOCX. Once a page is curated, the curated list is authoritative for that page.

## 2. Page
```ts
type PageStatus = 'scan-only' | 'draft' | 'verified';

interface BookPage {
  id: PageId;                 // "p009" — permanent page name, not the page number (§5)
  printedPage: number;        // 5 — position of the ID in pageOrder
  lessonId: LessonId;         // "lesson-02" (content/lessons.json)
  status: PageStatus;         // scan-only: not curated yet; draft: curated, awaiting Qari sign-off
  explanationAudioId: AudioId;// "exp.p009"
  unresolved: string[];       // IDs from docs/UNRESOLVED_CONTENT.md that touch this page
  sections: Section[];        // empty for scan-only pages
}
```
A page is `verified` only when its text, structure and audio mapping are signed off
(see the checklist in `DEVELOPMENT_PLAN.md`).

## 3. Sections and elements
```ts
interface Element {           // one tappable Arabic item
  id: string;                 // stable, see §5
  ar: string;                 // exactly as printed (NFC)
  kind: ArabicKind;           // 'letter' | 'harakat' | 'drill' | 'word' | 'verse'
  audioId: AudioId;           // derived from ar + kind, see §5
  bn?: string;                // Bengali label printed with it (e.g. "পাতলা আওয়াজে")
}

type Run = { bn: string } | { ar: string; el?: Element };  // mixed Bengali/Arabic line

type Section =
  | { id; kind: 'banner';  bn?: string; ar?: string }                  // lesson banners / coloured headings
  | { id; kind: 'heading'; runs: Run[] }
  | { id; kind: 'paragraph'; runs: Run[]; style?: 'bullet' | 'note' | 'plain' | 'numbered' }
  | { id; kind: 'grid'; columns: number; cells: Element[];            // RTL, row-major
      size?: 'xl' | 'lg' | 'md' | 'sm'; rowLengths?: number[]; caption?: string }
  | { id; kind: 'groups'; rows: { id: string; label: string; cells: Element[] }[] } // labelled letter rows
  | { id; kind: 'table'; header?: Run[][]; rows: { id: string; cells: Run[][] }[]; widths?: number[] }
  | { id; kind: 'verse'; lines: Element[][]; separator?: string }     // Quranic/dua lines split at ○ ◆ •
  | { id; kind: 'exercise'; prompt: Run[]; body?: Section[] };
```
- **Grids** are listed in **reading order** (right-to-left, top-to-bottom), which matches the extraction order.
  They are rendered with `flexDirection: 'row-reverse'`, so the first item appears top-right as in the book.
  `rowLengths` reproduces irregular printed rows (e.g. `[7,7,7,8]`); grids wider than 8 columns scroll
  horizontally and open at the right edge.
- **Tables** list header and cells in visual left-to-right order; `widths` are relative column widths.
- Bengali text is copied verbatim from `content/_extracted/pages.json` (after the DOCX confirmed corrections).
  Nothing is paraphrased. Decorative symbols (◐ ◉ ➤ ■ …) are kept as printed.
- Arabic *headings* (e.g. الحركات) are plain text, not tappable, unless the book teaches them.

## 4. User state (SQLite, `src/database`)
| Table | Columns | Purpose |
|---|---|---|
| `kv` | `key TEXT PK, value TEXT` | settings (language, font scale, view mode, theme, clip speed/repeat, daily goal, onboarded), `last_page` |
| `page_visits` | `page_id TEXT PK, first_opened_at INT, last_opened_at INT, open_count INT` | progress, recent pages |
| `bookmarks` | `page_id TEXT PK, created_at INT, note TEXT` (v2) | saved pages and the learner's label |
| `lesson_completion` | `lesson_id TEXT PK, completed_at INT` | learner marks a lesson as done |
| `practice` | `element_id TEXT PK, audio_id TEXT, taps INT, last_at INT` | practice activity |
| `daily_pages` (v2) | `day TEXT, page_id TEXT, PK(day, page_id)` | distinct pages opened per local day (daily goal, streak) |
| `daily_quiz` (v2) | `day TEXT PK, answers INT` | listening-quiz answers per local day (streak) |
| `quiz_stats` (v2) | `audio_id TEXT PK, correct INT, wrong INT, streak INT, last_at INT` | "শুনে চিনুন" results; `streak` ≥ 2 = mastered |

Times are Unix ms; `day` is the learner's local calendar day, `YYYY-MM-DD`. The schema version is kept in `PRAGMA user_version`; `src/database/schema.ts` applies the
entries of `MIGRATIONS` after the stored version. All writes go through `src/database/queries.ts`. Book content is never stored here.

## 5. Stable IDs
- **Page:** `pNNN`. Page IDs (`pNNN`) are permanent names from the earlier edition, **not** page numbers: `pageOrder` in `content/lessons.json` sets the order and the numbers 1–50 (`p017` is page 7). Convert with `pageId()` / `printedFromId()`; never parse the ID. Likewise `lesson-04` is the 3rd lesson and `lesson-03` the 4th.
- **Section:** `pNNN.<slug>`, written by hand in the page file (e.g. `p009.fatha-grid`). Never renumbered.
- **Element:** `<sectionId>/<audioId>`; a repeat of the same item in one section gets `~2`, `~3`.
  Reordering a section therefore never moves audio or practice history to the wrong item.
- **Audio:**
  | Kind | ID | Example |
  |---|---|---|
  | page explanation | `exp.pNNN` | `exp.p009` |
  | single letter (29 + ے) | `ar.letter.<name>` | `ar.letter.ba` |
  | letter + one haraka | `ar.harakat.<name>.<fatha\|kasra\|damma\|sukun>` | `ar.harakat.qaf.kasra` |
  | anything else | `ar.<kind>.<first 8 hex of SHA-1(NFC text)>` | `ar.drill.1a2b3c4d` |
  | recorded for one page only | `<ID from the rows above>.pNNN` | `ar.word.95f3c53a.p052` |

  The same text shares one clip across the book. When a page needs its own reading, list the text in
  `ownClips` of `verse()`; the element ID keeps the shared audio ID, so progress and scan hotspots stay put.

  Letter names: alif ba ta tha jim hha kha dal dhal ra zay sin shin sad dad tta zza ain ghain fa qaf kaf lam
  mim nun waw ha hamza ya ya-barree. The glyph variants ی (U+06CC) and ى (U+0649) map to `ya` for single
  letters only (question Q-004). Python (`build_docs.py`) and TypeScript (`src/services/content/audioId.ts`)
  use the same algorithm; a unit test checks they give the same IDs.

## 6. Audio registry
`content/generated/audio-registry.ts` is generated by `scripts/build-content-index.ts`. It contains one
static `require()` for each audio file that **exists** under `assets/audio/**`. If an ID is missing from the
registry, the clip is **pending**. To add a recording:
1. Name it after its ID (`ar.harakat.ba.fatha` → `ar__harakat__ba__fatha.m4a`).
2. Put it in the folder for its kind (see `AUDIO_REQUIREMENTS.md §3`).
3. Run `npm run content:build`, then `npm run content:validate`.

## 7. English translation
`content/translations/en.json` is `{ reviewed, lines }`. Each entry of `lines` is one printed line:
`"p008.makharij.m15.c2#2": { "bn": "{1} …", "en": "{1} …" }`.
- **Key:** `<slot>#<line>`, where the line number counts the forced breaks in that slot. Slots: `<sectionId>`,
  `<sectionId>.caption`, `<sectionId>.h<col>`, `<rowId>`, `<rowId>.c<col>`, `lesson.<id>.label`, `lesson.<id>.topic<n>`,
  `lesson.<id>.lecture<n>.title|credit|note`.
- **`{1}`, `{2}` …** stand for the line's Arabic pieces. The English uses each exactly once, in any order.
- **`bn`** is a copy of the Bengali line. If the page changes, the entry no longer matches: the app shows the
  Bengali and `content:validate` fails until the English is checked again and `bn` is updated.
- **`reviewed`** stays `false` until the Qari or proofreader approves the English. Only they can decide that.

`npm run content:translations` adds new lines with empty English and never changes existing English; with
`-- --sheet` it also writes `docs/ENGLISH_TRANSLATION_REVIEW.html`, the reviewer's sheet. `content:validate` fails on
a missing, outdated or unknown entry, changed Arabic, or Bengali left in the English.
