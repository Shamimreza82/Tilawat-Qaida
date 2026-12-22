# AGENTS.md

*As Sirat Tilawat Qaida* — an offline Expo SDK 58 / React Native 0.88 (React 19.3) app, Android-primary and iOS-ready, with no backend or login. It digitizes the printed Bengali *Tilawat Qaida* in the **As-Sirat Publications** edition (pages 1–50; As-Sirat Publications is a sister organisation of As-Sirat Welfare Foundation); that printed edition is the source of truth. Read `docs/APP_ARCHITECTURE.md` and `docs/CONTENT_SCHEMA.md` before structural changes.

## Commands

npm is the package manager (`package-lock.json`, no `bun.lock`).

```bash
npm start                    # expo start
npm run android              # expo start --android
npm run lint                 # expo lint
npm run typecheck            # tsc --noEmit
npm test                     # jest (jest-expo preset)
npx jest src/services/audio/__tests__/AudioService.test.ts   # single test file
npx jest -t "rapid re-taps"                                  # filter by test name

npm run content:build        # regenerate content/generated/* and docs/audio/curated-arabic-recording-list.csv
npm run content:validate     # verify content; required before a content change is done
npm run content:translations # add new book lines to content/translations/en.json; `-- --sheet` also writes the review sheet
npm run content:extract      # Python 3: re-extract DOCX → content/_extracted, regenerate analysis docs
npm run audio:import -- --dir <folder> --dry-run   # preview WAV → m4a import mapping; writes nothing
npm run audio:import -- --dir <folder>             # import recordings (needs ffmpeg); rebuilds registry
npm run audio:import -- --take <file.wav> --set curated   # split one long take at the pauses (by loudness)
```

- Use `npx expo install <pkg>` for Expo/RN dependencies — never `npm install`, since it must resolve SDK-compatible versions.
- Run `npm run content:build` after adding/removing a file in `content/pages/` or `assets/audio/`, then `npm run content:validate`.
- `audio:import` requires `ffmpeg` on PATH (installed on the dev machine via winget `Gyan.FFmpeg`); only `--dry-run --dir` works without it. `content:build` preserves `recorded_by`/`approved_by` in the curated CSV, but `audio:import --force` clears them for every clip it replaces (a new take must not inherit the old credit or sign-off).
- Recording sheets come from `python scripts/build_recording_guide.py` (pending items) or `--full` (every item, with `--force --start <row>` commands for re-recording). Both rely on the curated CSV being in book reading order, which `content:validate` enforces.
- Run lint, typecheck, and tests before declaring a task done.

## Content rules (non-negotiable)

- **Copy text verbatim** from `content/_extracted/pages.json` and compare against the scan `assets/book-pages/pNNN.webp`. Never paraphrase or "correct" Arabic/Bengali; `content:validate` fails on invented text.
- **Log doubts, don't fix them**: record them in `docs/UNRESOLVED_CONTENT.md` and add the ID to the page's `unresolved` array.
- **Never set `status: 'verified'`** — only the Qari/proofreader can sign off; curated pages stay `draft`.
- **Honest audio**: no TTS and no substitute/fallback clips. A missing recording is *pending* and the UI shows that state.
- `content/` is read-only and bundled. SQLite (`src/database/`) stores only learner state (progress, bookmarks, settings, practice taps).
- **English is a separate draft**: `content/translations/en.json` holds one English line per Bengali line, with `{1}` for its Arabic pieces (`docs/CONTENT_SCHEMA.md §7`). Translate only what is printed. Never set `reviewed: true`; only the Qari/proofreader can.
- Arabic text always uses `writingDirection: 'rtl'` and never `letterSpacing` (it breaks Arabic joining).

### Authoring pages

- Each `content/pages/pNNN.ts` default-exports a `BookPage`; non-curated pages resolve to a synthesized `scan-only` page via `getPage()` in `src/services/content/pages.ts`.
- Use helpers in `src/services/content/authoring.ts` (`scope`, `grid`, `arRuns`, `verse`, `banner`, `bn`, `arText`, `heading`, `para`) instead of hand-writing IDs/audio IDs; `p009.ts` is the reference example.
- Grid cells are listed in reading order (right-to-left, top-to-bottom) and rendered with `row-reverse`.
- Lessons and page ownership come from `content/lessons.json`; pages 21, 33, 39 are shared by two lessons and `pageOwner` assigns each to the lesson at the top of the page.
- Page IDs (`pNNN`) are permanent names from the earlier edition, **not** page numbers: `pageOrder` in `content/lessons.json` sets the order and the numbers 1–50 (`p017` is page 7). Convert with `pageId()` / `printedFromId()`; never parse the ID. Likewise `lesson-04` is the 3rd lesson and `lesson-03` the 4th.
- New-edition wording that is not in the extraction goes in `content/new-edition-text.json`, copied from the PDF.

## Generated files & content pipeline

```
PDF scans ─render_pdf.py─► assets/book-pages/pNNN.webp
DOCX ─extract_docx.py─► content/_extracted/{pages,comments}.json   (generated)
hand curation ─► content/pages/pNNN.ts
scripts/build-content-index.ts ─► content/generated/*.ts           (generated)
```

- Never hand-edit `content/_extracted/*` or `content/generated/*`; regenerate with `content:extract` / `content:build`. ESLint ignores both plus `scripts/extract/*`.
- `docs/AUDIO_REQUIREMENTS.md`, `PAGE_MAPPING.md`, `UNRESOLVED_CONTENT.md`, and `BOOK_CONTENT_INVENTORY.md` are generated by `scripts/extract/build_docs.py` (`content:extract`); put lasting edits in that script, not the docs.
- Audio IDs are derived from text (`src/services/content/audioId.ts`), mirrored in `scripts/extract/build_docs.py`. `audioId.test.ts` checks parity with `docs/audio/arabic-recording-list.csv` — change both or neither. Recording filenames replace `.` in the ID with `__` (e.g. `ar__harakat__ba__fatha.m4a`) and live in the kind's folder under `assets/audio/` (`docs/AUDIO_REQUIREMENTS.md §3`). Only files that exist appear in the registry; missing IDs are pending.

## Architecture

- **Routes**: Expo Router; every file in `src/app/` is a screen, `_layout.tsx` defines navigators. Keep non-route code outside `src/app/`. Reader is `reader/[page].tsx` (vertical virtualized list of pages); `scan/[page]` is a full-screen scan modal. Typed routes and React Compiler are enabled in `app.json`.
- **Imports**: path aliases `@/*` → `src/*` and `@/assets/*` → `assets/*`.
- **Pure data access**: `src/services/content/pages.ts` must not `require()` assets — Node scripts and Jest import it. App-only asset resolution lives in `assets.ts` via the generated Metro `require()` maps.
- **Audio**: `src/services/audio/AudioService.ts` is a platform-independent, unit-tested state machine with `clip` and `explanation` channels behind a mockable `PlayerDriver`. `src/services/audio/index.ts` owns the single app-wide expo-audio instance and `useAudioState`/`useClipStatus` (`useSyncExternalStore`). Components never create their own player. Behavior rules are in the header comment of `AudioService.ts` and `APP_ARCHITECTURE.md §6` (re-tap restarts, stale tokens dropped, tap pauses explanation without auto-resume, background pauses all audio).
- **Database**: `src/database/schema.ts` migrates via `PRAGMA user_version`; append to `MIGRATIONS`, never edit existing entries. All reads/writes go through `src/database/queries.ts`, which notifies subscribers; `useUserQuery` re-runs queries on learner-state change.
- **UI/fonts**: bundled Noto Naskh Arabic, Noto Serif Bengali and Nunito (English mode) (`src/constants/theme.ts`). UI text is
  Bengali or English: add every string to both `src/i18n/bn.ts` and `en.ts` and read it with `useT()`; format numbers with `tr.common.num()`.
- **Web/Expo quirks**: `metro.config.js` bundles `wasm` as an asset and sets COEP/COOP middleware for `expo-sqlite` on web. `app.json` blocks microphone/storage permissions and disables audio recording/background playback.

## Expo & native builds

- Expo changes every SDK release; do not rely on memory for Expo/EAS/RN APIs. `expo` is SDK 58: check `https://docs.expo.dev/versions/v58.0.0/` and `https://docs.expo.dev/llms.txt` before coding against an Expo API.
- There are no `ios/` or `android/` directories (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go includes only bundled native modules; after adding native code, use a development build (`npx expo run:ios|android` or `eas build --profile development`).
- EAS is configured in `eas.json` (preview = internal APK, production = AAB with auto-increment) and linked in `app.json`. Run EAS CLI as `npx eas-cli@latest <command>`.
