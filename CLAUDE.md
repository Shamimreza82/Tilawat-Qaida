# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## What this is

*As Sirat Tilawat Qaida* is an offline Expo (SDK 58) / React Native app for Android (iOS-ready) that digitizes the printed Bengali
*Tilawat Qaida* book, As-Sirat Publications edition (pages 1–50). It has no backend and no login. Every Arabic item is tappable
and plays a Qari recording, and every page has a Bengali explanation recording. The printed book is the
source of truth. Read `docs/APP_ARCHITECTURE.md` and `docs/CONTENT_SCHEMA.md` before making structural changes.

## Commands

npm is the package manager (`package-lock.json`, no `bun.lock`).

```bash
npm start                    # expo start
npm run android              # expo start --android
npm run lint                 # expo lint
npm run typecheck            # tsc --noEmit
npm test                     # jest (jest-expo preset)
npx jest src/services/audio/__tests__/AudioService.test.ts   # one test file
npx jest -t "rapid re-taps"                                  # tests whose name matches

npm run content:build        # regenerate content/generated/* and docs/audio/curated-arabic-recording-list.csv
npm run content:validate     # content checks; must pass before a page change is done
npm run content:translations # add new book lines to content/translations/en.json; `-- --sheet` also writes the review sheet
npm run content:extract      # Python: re-extract DOCX → content/_extracted, regenerate the analysis docs
```

Run `content:build` after adding or removing a page file in `content/pages/` or an audio file in
`assets/audio/`, then run `content:validate`.

## Non-negotiable content rules

- **Copy text verbatim.** Page text comes from `content/_extracted/pages.json` and is compared against the
  scan `assets/book-pages/pNNN.webp`. Never paraphrase or "correct" Arabic or Bengali. `content:validate`
  fails if any string on a curated page does not occur in that page's extracted text.
- **Log doubts, don't fix them.** Record each one in `docs/UNRESOLVED_CONTENT.md` and add its ID to the
  page's `unresolved` array.
- **Never set a page to `status: 'verified'`.** Only the Qari/proofreader can sign a page off. Curated
  pages stay `draft`.
- **Honest audio.** No text-to-speech and no substitute or fallback clip. A missing recording is *pending*,
  and the UI shows that state.
- **Book content is read-only and bundled** (`content/`). SQLite (`src/database/`) stores only learner
  state: progress, bookmarks, settings and practice taps.
- **English is a separate draft**: `content/translations/en.json` holds one English line per Bengali line, with `{1}` for its Arabic pieces (`docs/CONTENT_SCHEMA.md §7`). Translate only what is printed. Never set `reviewed: true`; only the Qari/proofreader can.
- Arabic text always uses `writingDirection: 'rtl'` and never `letterSpacing`, because letter spacing
  breaks Arabic joining.

## Architecture

### Content pipeline
```
PDF scan ─render_pdf.py─► assets/book-pages/pNNN.webp
DOCX ─extract_docx.py─► content/_extracted/{pages,comments}.json      (generated; do not edit)
                           │ hand curation
                           ▼
                 content/pages/pNNN.ts  (one file per curated page, default-exports a BookPage)
                           │ scripts/build-content-index.ts
                           ▼
content/generated/{curated-pages,scans,audio-registry,hotspots}.ts    (generated; do not edit)
```
- Types live in `src/types/content.ts`: `BookPage` → `Section[]`, a union of
  `banner | heading | paragraph | grid | groups | table | verse | exercise`. `Element` is one tappable
  Arabic item, and `Run` is a mixed Bengali/Arabic line fragment.
- Page files are written with the helpers in `src/services/content/authoring.ts` (`scope`, `grid`,
  `arRuns`, `verse`, `banner`, `bn`, `arText`, `heading`, `para`). These helpers create element IDs and
  audio IDs and apply NFC normalization. Use them rather than hand-writing IDs; `content/pages/p009.ts`
  is a good example.
- Grids list cells in **reading order** (right-to-left, top-to-bottom) and render with `row-reverse`.
- Pages that are not curated have no file. `getPage()` in `src/services/content/pages.ts` returns a
  synthesized `scan-only` page, which the reader shows as the original scan.
- Lessons and page ownership come from `content/lessons.json`. Pages 21, 33 and 39 are shared by two
  lessons; `pageOwner` assigns each one to the lesson at the top of the page.
- Page IDs (`pNNN`) are permanent names from the earlier edition, **not** page numbers: `pageOrder` in `content/lessons.json` sets the order and the numbers 1–50 (`p017` is page 7). Convert with `pageId()` / `printedFromId()`; never parse the ID. Likewise `lesson-04` is the 3rd lesson and `lesson-03` the 4th.
- New-edition wording that is not in the extraction goes in `content/new-edition-text.json`, copied from the PDF.

### Stable IDs and audio
- Section IDs are `pNNN.<slug>` and are never renumbered. Element IDs are `<sectionId>/<audioId>`, with
  `~2`, `~3` added for repeats.
- Audio IDs are derived from the text (`src/services/content/audioId.ts`): `ar.letter.<name>`,
  `ar.harakat.<name>.<haraka>`, otherwise `ar.<kind>.<sha1-8>`. Page explanations are `exp.pNNN`.
  The same algorithm exists in Python (`scripts/extract/build_docs.py`). `audioId.test.ts` checks
  parity against `docs/audio/arabic-recording-list.csv`, so change both or neither.
- A recording file is named after its ID with `.` replaced by `__` (`ar__harakat__ba__fatha.m4a`) and
  goes in the folder for its kind under `assets/audio/` (see `docs/AUDIO_REQUIREMENTS.md §3`). The
  registry contains only files that exist; an ID missing from it is pending.

### Runtime layers
- `src/services/content/pages.ts` is pure data access with no `require()` of assets, so the Node scripts
  and Jest can import it. `assets.ts` is app-only: it resolves scans and recordings through the
  generated Metro `require()` maps.
- `src/services/audio/AudioService.ts` is a platform-independent state machine with two channels,
  `clip` and `explanation`. It sits behind a mockable `PlayerDriver` interface and is unit-tested.
  `src/services/audio/index.ts` creates the single app-wide instance on expo-audio, plus
  `useAudioState` / `useClipStatus` (`useSyncExternalStore`). Components never create their own player.
  The behavior rules are in the header comment of `AudioService.ts` and in `APP_ARCHITECTURE.md §6`:
  re-tap restarts, stale request tokens are dropped, a tap pauses the explanation without auto-resume,
  and the app pauses all audio in the background.
- `src/database/schema.ts` runs migrations with `PRAGMA user_version`; to change the schema, append a new
  entry to `MIGRATIONS`. All reads and writes go through `src/database/queries.ts`, which notifies
  subscribers. `useUserQuery` re-runs a query when learner state changes.
- Routes live in `src/app/`; the screens are registered in `_layout.tsx`. The reader
  (`reader/[page].tsx`) is a vertical, virtualized list of pages. `scan/[page]` is a full-screen scan modal.
- Fonts are bundled Noto Naskh Arabic, Noto Serif Bengali and Nunito (English mode) (`src/constants/theme.ts`). UI text is
  Bengali or English: add every string to both `src/i18n/bn.ts` and `en.ts` and read it with `useT()`; format numbers with `tr.common.num()`.

### Generated docs
`docs/AUDIO_REQUIREMENTS.md`, `PAGE_MAPPING.md`, `UNRESOLVED_CONTENT.md` and `BOOK_CONTENT_INVENTORY.md` are
generated by `scripts/extract/build_docs.py` (`npm run content:extract`). Running it again overwrites them,
so make lasting edits in `build_docs.py`.

## Curating a page

Follow `docs/DEVELOPMENT_PLAN.md`:
1. Write `content/pages/pNNN.ts`.
2. Run `content:build`, then `content:validate`.
3. Update that page's row in the per-page checklist.

All 50 pages (`p005`–`p054`) are curated; every one is still `draft`.
