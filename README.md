# As Sirat Tilawat Qaida

An offline Android app (iOS-ready, also builds for the web) that turns the printed Bengali **Tilawat Qaida**
(তিলাওয়াত কায়দা · قاعدة التلاوة) book, in the **As-Sirat Publications** edition (printed pages 5–54), into an
interactive reader. As-Sirat Publications is a sister organisation of As-Sirat Welfare Foundation. The app
follows this edition only; other Tilawat Qaida editions can differ in text and page order. You can tap any Arabic letter, word or line to hear a
Qari's recording. Each page also has a Bengali explanation, shown in the app as a recording.

The app has no backend, no login and no network calls. The book content and the audio ship inside the app,
and the device stores only the learner's own progress.

> The printed As-Sirat Publications edition is the source of truth. Text is copied verbatim from the book and is never paraphrased
> or "corrected". Every page is still a **draft** until the Qari/proofreader signs it off.

## Features

- **Page reader**: a vertical, virtualized list of all 50 pages. Every Arabic item can be tapped, and you
  can open the original scan of each page full-screen with zoom.
- **Lessons**: the 12 lessons of the book plus the introduction and the *salat duas*, laid out as in the book
  (`content/lessons.json`). Some lessons also have a supplementary Urdu audio lecture.
- **Practice and quizzes** for each lesson.
- **Bookmarks, progress and daily activity**, stored locally in SQLite.
- **Honest audio**: no text-to-speech and no substitute clips. An item without a recording is marked
  *pending* in the UI.
- A Bengali interface with Bengali numerals, using the bundled Noto Naskh Arabic and Noto Serif Bengali fonts.

## Tech stack

Expo SDK 58 · React Native 0.88 · React 19.3 · Expo Router (typed routes, React Compiler) · expo-audio ·
expo-sqlite · TypeScript · Jest (`jest-expo`). The project uses Continuous Native Generation, so there are no
`ios/` or `android/` folders in the repository.

## Getting started

Requirements: Node.js and npm. Python 3 is needed only for content extraction, and `ffmpeg` only for
importing audio.

```bash
npm install
npm start            # Expo dev server (press a for Android, w for web)
npm run android
npm run web
```

Add Expo or React Native dependencies with `npx expo install <pkg>`, not `npm install <pkg>`, so that the
installed versions match SDK 58.

## Scripts

| Command | What it does |
|---|---|
| `npm run lint` | ESLint (`expo lint`) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Jest unit tests |
| `npm run content:build` | Regenerates `content/generated/*` and the curated recording CSV |
| `npm run content:validate` | Checks the content (verbatim text, IDs, reading order, audio status) |
| `npm run content:extract` | Python: re-extracts the source DOCX into `content/_extracted/` and regenerates the analysis docs |
| `npm run audio:import -- --dir <folder> [--dry-run]` | Imports WAV recordings as `.m4a` and rebuilds the audio registry |

Before you call a change done, run lint, typecheck and the tests. For a content change, also run
`content:build` and then `content:validate`.

## Project layout

```
src/
  app/          Expo Router screens (reader, scan, lessons, practice, quiz, bookmarks, progress, settings, about, cover)
  components/   Arabic text, audio controls, reader UI, zoom viewer
  services/     content access, audio state machine, practice/quiz, progress
  database/     SQLite schema (migrations) and queries; learner state only
  constants/    theme and fonts
content/
  pages/        one hand-curated file per printed page (p005.ts … p054.ts)
  lessons.json  lesson map and page ownership
  _extracted/   text extracted from the DOCX (generated; do not edit)
  generated/    indexes, audio registry and asset maps (generated; do not edit)
assets/
  book-pages/   page scans (pNNN.webp)
  audio/        recordings by kind: letters, harakat, makharij, exercises, explanations, lectures
scripts/        content build/validate, audio import, DOCX/PDF extraction
docs/           architecture, content schema, audio requirements, plans
```

### Content pipeline

```
PDF scan ─render_pdf.py─► assets/book-pages/pNNN.webp
DOCX ─extract_docx.py─► content/_extracted/{pages,comments}.json
                          │ hand curation
                          ▼
                content/pages/pNNN.ts
                          │ scripts/build-content-index.ts
                          ▼
                content/generated/*.ts
```

### Audio

Audio IDs are derived from the text (`src/services/content/audioId.ts`), for example `ar.letter.ain`,
`ar.harakat.ba.fatha` or `exp.p009`. The recording file is named after its ID with `.` replaced by `__`
(`ar__harakat__ba__fatha.m4a`) and goes in the folder for its kind under `assets/audio/`. Only files that exist
are added to the registry; any other ID is pending. See `docs/AUDIO_REQUIREMENTS.md` for the delivery format
and the folder for each kind.

**Current status:** all 50 pages are curated. All 1659 Arabic clips are recorded; the 50 Bengali page
explanations (`exp.p005`–`exp.p054`) are still pending.

## Building and deploying

- **Android (EAS)**: `npx eas-cli@latest build --profile preview` builds an internal APK, and
  `--profile production` builds an AAB with an auto-incremented version (`eas.json`).
- **Web (Vercel)**: `vercel.json` runs `npx expo export -p web` and serves `dist/`. It sets the COEP/COOP
  headers that `expo-sqlite` needs on the web.

## Contributing to content

1. Read `docs/APP_ARCHITECTURE.md` and `docs/CONTENT_SCHEMA.md`.
2. Edit `content/pages/pNNN.ts` with the helpers in `src/services/content/authoring.ts`
   (`content/pages/p009.ts` is the reference example). List grid cells in reading order: right to left, then
   top to bottom.
3. Never paraphrase. Record any doubt in `docs/UNRESOLVED_CONTENT.md` and add its ID to the page's
   `unresolved` array.
4. Never set a page's status to `verified`.
5. Run `npm run content:build` and `npm run content:validate`.

`CLAUDE.md` and `AGENTS.md` contain the full rules for contributors and coding agents.

## Credits

- Source book: *Tilawat Qaida* (Bengali), published by **As-Sirat Publications**, a sister organisation of
  As-Sirat Welfare Foundation. The cover images are in `assets/images/cover-front.webp` and `cover-back.webp`.
- The supplementary Urdu lectures from Qamar Apps' *Noorani Qaida (Indian Edition)* were removed from the
  app on 2026-12-22; their permission record stays in `assets/audio/lectures/CREDITS.md`.
