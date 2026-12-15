# App Architecture — Tilawat Qaida

## 1. Goals that drive the design
1. **Educational accuracy first.** The printed book is the source of truth. Content lives in data
   files, never in UI code, so it can be proofread and corrected without touching components.
2. **Listen → Understand → Read → Practice.** Every page has a Bengali explanation; every Arabic item is tappable.
3. **Honest audio.** No text-to-speech, no fallback clip. A missing recording shows a visible *pending* state.
4. **Offline-first.** Everything (pages, scans, fonts, audio) ships inside the app. No backend, no login.
5. **Budget Android phones.** Lazy page rendering, one shared audio player, small WebP scans.

## 2. Stack
| Concern | Choice | Why |
|---|---|---|
| Framework | React Native + **Expo** (latest SDK), TypeScript `strict` | Android first, iOS-ready, OTA-friendly |
| Navigation | **Expo Router** (file-based, typed routes) | Deep links like `/reader/p009` |
| Audio | **expo-audio** (`createAudioPlayer`, `replace`, `seekTo`, status listener) | Supported successor of expo-av |
| Local data | **expo-sqlite** (progress, bookmarks, recents, practice, settings) | Structured, offline, small |
| Gestures / zoom | react-native-gesture-handler + **Reanimated** | 60 fps pinch-zoom & swipe on the UI thread |
| Images | expo-image | Memory-efficient decoding & caching of page scans |
| Fonts | expo-font (bundled TTF) | Correct Arabic shaping; Bengali conjuncts |
| Tests | Jest (jest-expo) | Audio state machine, content validation |

## 3. Layers
```
┌──────────────── src/app (routes / screens) ─────────────────┐
│ index (Home) · toc · lessons · reader/[page] · practice/[lesson] │
│ bookmarks · progress · settings                                 │
└───────────────┬─────────────────────────────────────────────┘
                │ uses
┌───────────────▼──────────── src/features ───────────────────┐
│ book-reader (pager, page state) · lessons (TOC queries)        │
│ pronunciation (tap → audio) · progress · bookmarks             │
└───────┬──────────────────────┬──────────────────────────────┘
        │                      │
┌───────▼──────── src/components ┐   ┌──────── src/services ──────────┐
│ reader/ arabic/ audio/         │   │ audio/AudioService (singleton) │
│ navigation/ practice/          │   │ content/ContentRepository      │
└────────────────────────────────┘   └──────────┬─────────────────────┘
                                                 │
┌──────────────── data ─────────────────────────▼─────────────────────┐
│ content/  (typed page data, lessons.json, audio-registry — read-only) │
│ assets/   (book-pages/*.webp, audio/**, fonts/)                       │
│ src/database (SQLite: user state only — never book content)           │
└──────────────────────────────────────────────────────────────────────┘
```
**Rule:** book content is read-only and bundled (`content/`); SQLite holds only *user state*.
Content updates ship with app updates, so the two never drift apart.

## 4. Page rendering strategy (hybrid)
- **Native view (default):** each page is a list of typed `Section`s rendered by dedicated
  components (`LetterGrid`, `HarakatGrid`, `DrillGrid`, `MakharijTable`, `RuleBlock`,
  `ExerciseBlock`, `VerseBlock`, `Heading`, `Note`). Arabic is real text in the bundled font, so it
  stays sharp at any zoom, honours RTL, and every element is a tap target.
- **Original scan view:** a toggle shows `assets/book-pages/pNNN.webp` (rendered from the PDF at
  1132×1600). Learners and proofreaders can compare against the printed page.
- **Pages not yet curated** open in scan view with a "ডিজিটাইজেশন চলছে" banner. They are listed and
  navigable, but nothing on them pretends to be interactive.
- Every element can carry a `bbox` (0–1 relative to the scan, from the DOCX). This makes tappable
  hotspots on the scan view possible later without re-mapping.

## 5. Interaction mapping
`Element.audioId` → `content/audio-registry.ts` → `require('…m4a')` **or `null` (pending)**.
- IDs are stable strings (`ar.harakat.ba.fatha`, `ar.drill.1a2b3c4d`, `exp.p009`), never array indexes.
- The registry is **generated** by `scripts/build-audio-registry.ts` from the files actually present
  in `assets/audio/**` plus the recording lists. A clip is "available" only if its file exists.
- `scripts/validate-content.ts` fails if any element references an ID the recording list does not know.

## 6. Audio service
A single `AudioService` owns **one** `AudioPlayer` for clips (letters, drills, words) and **one** for the
page explanation. No component creates its own player.

```
           play(id)                 status: playing
  idle ───────────────► loading ──────────────────► playing ──finish──► idle (emits 'ended')
   ▲                       │  newer play(id2)         │ pause()             ▲
   │                       └──► (stale load dropped)  ▼                     │
   └───────────── stop() ◄──────────────────────── paused ── resume() ─────┘
```
- **Request token:** each `play()` increments a token. A load or status event from an older token is
  ignored, so rapid taps can never play an old clip or crash.
- **Re-tap the same element:** restart from 0 (`seekTo(0)` + `play()`). The learner hears it every time.
- **Tap a different element:** the clip player switches source (`replace`) and plays the new one.
- **Letter tap while the explanation plays:** the explanation **pauses**. It does not auto-resume; the
  learner presses ▶ to continue. Audio is never cut off unexpectedly mid-tap.
- **Explanation ▶ while a clip plays:** the clip stops, then the explanation plays.
- **Pending ID:** `play()` returns `{ status: 'pending' }`, nothing is played, and the UI shows the badge.
- **App to background:** both players pause (`AppState` listener). Nothing plays in the background.
- **Memory:** players are reused, never one per clip; sources are bundled assets loaded on demand.

## 7. Navigation flow
```
Splash ─► Home ─┬─► Continue learning ─────────────────────► Reader(p last)
                ├─► Table of Contents ─► lesson row ─────────► Reader(p start)
                ├─► Lessons ─► Lesson detail (pages) ────────► Reader(p)
                ├─► Practice ─► choose lesson ─► Practice(lesson)
                ├─► Bookmarks ─► Reader(p)
                ├─► Progress
                └─► Settings / About
Reader: vertical scroll ⇅ / ▲ ▼ buttons, page indicator, bookmark, zoom, scan toggle, explanation player
```
The Reader is a **vertical, virtualized list of pages** in printed order (master prompt §2A: "smooth
vertical page navigation"). Native pages have different heights, so vertical flow avoids nested scrolling.
Previous/next buttons jump to page boundaries. The page indicator and "current page" (for progress,
explanation audio and bookmarks) follow the page that fills most of the viewport.

## 8. Persistence (SQLite)
See `CONTENT_SCHEMA.md §4`. Writes are tiny and debounced (last page saved 500 ms after the page settles).

## 9. Typography
- **Arabic:** an openly licensed Naskh font with full harakat and Quranic-mark coverage, bundled in
  `assets/fonts/`. The DOCX fonts ("Qaida Naskh Literal", "Qaida Verse") are not reused because their
  licence is unknown (U-Q-005). Rendering of U+06CC, U+0649, U+0670, U+0657 and U+06E2 must be checked
  on a real device for every curated page.
- **Bengali:** Noto Serif Bengali (SIL OFL), the same family the DOCX uses.
- Arabic text components always set `writingDirection: 'rtl'` and never apply `letterSpacing`, which
  breaks Arabic joining.

## 10. Performance
- The page list is a virtualized `FlatList` (small render window, removed clipped views); page data is
  a plain object per page, and scans are only decoded for pages near the viewport.
- Scans: WebP, about 70–200 KB each, decoded by expo-image at screen size.
- No `console.log` in release builds; Hermes enabled; release builds use R8/minify.

## 11. Folder layout
```
src/app/                 routes (Expo Router)
src/components/{reader,arabic,audio,navigation,practice,ui}/
src/features/{book-reader,lessons,pronunciation,progress,bookmarks}/
src/services/{audio,content}/
src/database/            schema, migrations, queries
src/hooks/ src/types/ src/constants/
content/pages/pNNN.ts    curated page data (one file per page)
content/lessons.json     lesson map (verbatim titles)
content/audio-registry.ts  generated: audioId → asset | null
content/_extracted/      generated from the DOCX (do not edit)
assets/book-pages/ assets/audio/{explanations,letters,harakat,makharij,exercises}/ assets/fonts/
scripts/extract/         DOCX/PDF extraction + docs generation (Python)
scripts/                 registry builder, content validator (TypeScript)
```
