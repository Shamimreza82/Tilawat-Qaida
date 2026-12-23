# App Architecture — As Sirat Tilawat Qaida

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
┌──────────────── src/app (routes / screens) ──────────────────────────┐
│ index (Home) · contents · lessons/[id] · reader/[page] · scan/[page]  │
│ practice/[lesson] · bookmarks · progress · settings                   │
└───────┬──────────────────────┬────────────────────────────────────────┘
        │ uses                 │ uses
┌───────▼──────── src/components ┐   ┌──────── src/services ──────────────┐
│ reader/ (PageView, sections)   │   │ audio/AudioService (singleton)     │
│ arabic/ArabicTappable          │   │ content/pages.ts  (pure data)      │
│ audio/ (ExplanationPlayer,     │   │ content/assets.ts (Metro requires) │
│         PendingToast)  ui/     │   │ content/audioId.ts, authoring.ts   │
└────────────────────────────────┘   └──────────┬─────────────────────────┘
        src/hooks (useUserQuery, useSettings)     │
┌──────────────── data ─────────────────────────▼─────────────────────┐
│ content/  (pages/pNNN.ts, lessons.json, generated/ — read-only)      │
│ assets/   (book-pages/*.webp, audio/**, fonts/)                       │
│ src/database (SQLite: user state only — never book content)           │
└──────────────────────────────────────────────────────────────────────┘
```
**Rule:** book content is read-only and bundled (`content/`); SQLite holds only *user state*.
Content updates ship with app updates, so the two never drift apart.

## 4. Page rendering strategy (hybrid)
- **Native view (default):** each page is a list of typed `Section`s rendered by dedicated
  renderers in `src/components/reader/sections.tsx` (banner, heading, paragraph, grid, groups, table,
  verse, exercise). Arabic is real text in the bundled font, so it
  stays sharp at any zoom, honours RTL, and every element is a tap target.
- **Original scan view:** a toggle shows `assets/book-pages/pNNN.webp` (rendered from the PDF at
  1132×1600). Learners and proofreaders can compare against the printed page.
- **Pages not yet curated** open in scan view with a "ডিজিটাইজেশন চলছে" banner. They are listed and
  navigable, but nothing on them pretends to be interactive.
- **Scan hotspots:** `content:build` writes `content/generated/hotspots.ts`, a tap area on the scan for
  every element whose DOCX text box holds exactly its text (≈80% of elements; the k-th element with a
  given text takes the k-th such box in reading order). DOCX boxes are relative to the DOCX page image,
  which sits on the PDF-rendered scan at a fixed offset and scale (measured once; see `DOCX_ON_SCAN` in
  `scripts/build-content-index.ts`). In scan view, tapping a hotspot plays the same clip as the digital
  item; elsewhere on the scan a tap still opens the zoom viewer. Items without a known position simply
  have no hotspot.

## 5. Interaction mapping
`Element.audioId` → `content/generated/audio-registry.ts` → `require('…m4a')`, **or no entry (pending)**.
- IDs are stable strings (`ar.harakat.ba.fatha`, `ar.drill.1a2b3c4d`, `exp.p009`), never array indexes.
- The registry is **generated** by `scripts/build-content-index.ts` (`npm run content:build`) from the
  files actually present in `assets/audio/**`. A clip is "available" only if its file exists.
- `scripts/validate-content.ts` fails if an element's `audioId` does not match its text, and reports how
  many clips are recorded vs pending.

## 6. Audio service
A single `AudioService` owns **one** `AudioPlayer` for clips (letters, drills, words), **one** for the
page explanation, and **one** for an optional supplementary lesson lecture. No component creates its own player.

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
- **Supplementary lesson lecture:** lesson detail shows each cited full-lesson recording listed in the
  lesson's `lectures` (e.g. `lecture.lesson-01`; a second one is `lecture.lesson-05-2`). They share one
  long-form channel: a lecture is loaded only when its ▶ is pressed, which stops any other lecture. Starting it stops any clip and pauses the
  explanation; a clip tap pauses it; starting the explanation pauses it. Leaving the lesson screen pauses it.
- **Pending ID:** `play()` returns `{ status: 'pending' }`, nothing is played, and the UI shows the badge
  (a grey dot on the item, a brief inline "অডিও বাকি" tag after a tap, and the pending toast).
- **Exact item highlight:** `playClip(audioId, elementId)` records which element asked, so when the same
  sound is printed twice only the tapped (or currently sequenced) item lights up.
- **Listening aids (foreground only):** `setClipRate` (1× / 0.75×) applies to every clip; `setClipRepeat(n)`
  plays each clip n times with a short gap; `playSequence(items)` ("সব শুনুন") plays a page's recorded
  items in reading order and **skips** unrecorded ones — never substitutes. A tap, `stopClip`, a page
  change to another page, starting the explanation/lecture, or going to the background ends a sequence.
  Speed and repeat are learner settings that `_layout.tsx` pushes into the service.
- **Clip player (reader only):** while a recorded item is playing, paused or just ended,
  `ClipPlayer` takes the place of the reader's bottom bar; it can be shrunk to a strip above the page
  buttons. `toggleClip` pauses and resumes (after the end it plays the clip again), `seekClip` moves
  within the clip, and `skipClip` goes to the nearest recorded item of the page the clip is printed on
  (a running sequence goes on from it). Pausing in the gap before a repetition or the next sequence item
  holds that step until the learner resumes. `stopClip` clears `clip.id`, which closes the player; so do a
  page change, a pending item, the explanation and going to the background. Position and duration are in
  `clipProgress`, separate from `clip`, so items do not redraw on every tick.
- **App to background:** both players pause (`AppState` listener). Nothing plays in the background.
- **Memory:** players are reused, never one per clip; sources are bundled assets loaded on demand.

## 7. Navigation flow
```
Splash ─► Home ─┬─► Continue learning ─────────────────────► Reader(p last)
                ├─► Table of Contents ─► lesson row ─────────► Reader(p start)
                ├─► Lessons ─► Lesson detail (pages) ────────► Reader(p)
                ├─► Practice ─► choose lesson ─┬► Practice(lesson)   (tap and listen)
                │                              └► Quiz(lesson)       (শুনে চিনুন: hear, pick the written form)
                ├─► Bookmarks ─► Reader(p)
                ├─► Progress
                ├─► Settings
                └─► About (parent/teacher guide)
First launch: the language screen (before any route, deep links included), then a 3-slide introduction (Onboarding) over Home; re-openable from About.
Every stack screen has a header back arrow; a screen opened directly (web reload, deep link) goes Home.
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
- **English:** Nunito (SIL OFL); the cover images use Lora. `textFont()` in `src/constants/theme.ts` picks it in English mode;
  text containing Bengali letters keeps Noto Serif Bengali.
- Arabic text components always set `writingDirection: 'rtl'` and never apply `letterSpacing`, which
  breaks Arabic joining.

## 10. Performance
- The page list is a virtualized `FlatList` (small render window, removed clipped views); page data is
  a plain object per page, and scans are only decoded for pages near the viewport.
- Scans: WebP, about 70–200 KB each, shown with expo-image at screen size.
- No `console.log` in release builds; Hermes enabled; release builds use R8/minify.

## 11. Folder layout
```
src/app/                 routes (Expo Router)
src/components/{reader,arabic,audio,ui}/
src/services/{audio,content}/
src/database/            schema, migrations, queries
src/hooks/ src/types/ src/constants/
src/i18n/                languages, interface text in Bengali and English, number formats
content/pages/pNNN.ts    curated page data (one file per page)
content/lessons.json     lesson map (verbatim titles)
content/translations/en.json  English for each Bengali line of the book
content/generated/        generated by build-content-index.ts: audio-registry, scans, curated-pages
content/_extracted/      generated from the DOCX (do not edit)
assets/book-pages/ assets/audio/{explanations,letters,harakat,makharij,exercises}/ assets/fonts/
scripts/extract/         DOCX/PDF extraction + docs generation (Python)
scripts/                 registry builder, content validator (TypeScript)
```

## 12. Languages (Bengali and English)
- **Setting:** `language` in `kv` is `bn`, `en` or absent. While it is absent, `_layout.tsx` shows
  `LanguageScreen` instead of any route. Settings changes it at once, without a restart.
- **Interface text:** `src/i18n/bn.ts` and `en.ts` have the same typed shape; components read it with `useT()`.
  A test fails if Bengali text is written directly in a screen or component.
- **Book text:** `src/services/content/translate.ts` builds an English view of a page (`localizePage`) or lesson
  (`lessonsIn`) from `content/translations/en.json` (`CONTENT_SCHEMA.md §7`). A line without a usable
  translation shows its Bengali.
- The view is for **drawing only**. Audio, progress, bookmarks and scan hotspots use the original pages, so Arabic,
  element IDs and recordings are the same in both languages. Scans of the printed pages stay Bengali.
- The reader shows no draft notices on the page. The bottom bar still says "Digital (draft)", and Settings and the
  guide say the pages await checking.
