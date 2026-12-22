# UX Improvement Suggestions — As Sirat Tilawat Qaida

A prioritized list of user-experience features for the app, grounded in the current screens
(Home, Reader, Practice, Settings, Progress, Bookmarks) and the project rules: honest audio
(no TTS/substitute clips), offline-only, learner state in SQLite, `content/` read-only,
background playback intentionally disabled.

## High impact (do first)

### 1. Practice quiz mode — "শুনে চিনুন" — ✅ implemented
- Play a letter/sound and show 3–4 options; the learner taps the correct one.
- Record correct/incorrect answers in SQLite and surface mastery per lesson.
- Today the Practice screen only offers tap-and-listen; `practice_taps` is already recorded
  but never turned into feedback.
- Implemented in `src/app/quiz/[lesson].tsx` with the pure logic in `src/services/practice/quiz.ts`
  (unit-tested). Only items **with a recording** are asked; options prefer the same kind (letter,
  harakat …). Results go to the `quiz_stats` table (v2 migration); two right answers in a row = mastered,
  shown per lesson in Practice and Progress. Entry points: Practice list, lesson screen, lesson-end card.

### 2. Lesson completion and "next lesson" flow — ✅ implemented
- When the learner reaches the last page of a lesson, show a small completion card with
  "পরের পাঠে যান".
- Add completion checkmarks in the Lessons list and on Home.
- Implemented in `src/components/reader/LessonEndCard.tsx` (under the last page of each lesson in the
  reader; "পরের পাঠে যান" marks the lesson complete and scrolls on) and lesson chips with ✓ on Home.

### 3. Daily goal and streak on Home — ✅ implemented
- A small "আজকের লক্ষ্য" ring or bar plus a gentle streak counter.
- Built from existing `visited` / `lastPage` data; gives learners a reason to return.
- `page_visits` keeps no day history, so the v2 migration adds `daily_pages` and `daily_quiz`.
  Goal = distinct pages opened today (1/2/3/5, set in Settings); streak = consecutive days with any
  reading or quiz activity (`src/services/progress/daily.ts`, unit-tested). Shown as a bar on Home.

### 4. Reader playback improvements — ✅ implemented
- **Continuous / auto mode:** play all clips on a page in order for listening practice
  (foreground only, since background playback is disabled).
- **Playing highlight:** visually mark which Arabic item is currently playing.
- **Speed control** (0.75× / 1×) using expo-audio playback rate.
- **Repeat button** (🔁) to replay a clip 2–3 times.
- Implemented in `AudioService` (`playSequence`, `setClipRate`, `setClipRepeat`, element-exact
  highlight; unit-tested), the "সব শুনুন" button in each page header, and speed/repeat toggles in the
  reader's bottom bar (also in Settings). Play-all skips items that have no recording.

### 5. First-run onboarding (3 short slides) — ✅ implemented
- Explain: tap Arabic to hear; speaker icon = audio; pending badge = recording not ready;
  zoom and scan toggle.
- Store a one-time flag in SQLite settings.
- Implemented in `src/components/Onboarding.tsx` (flag `onboarded` in `kv`); re-openable from About.

## Medium impact

### 6. Progress / mastery upgrade — ✅ implemented
- Per-lesson progress bars and a "weak items" list derived from practice taps.
- "Reset progress" option in Settings with confirmation.
- Implemented in `src/app/progress.tsx`, `src/app/settings.tsx`, `src/database/queries.ts` (`getPracticeTaps`).

### 7. Search / jump to page — ✅ implemented
- Quick "পৃষ্ঠা নম্বরে যান" input in Contents, or lesson search by title.
- Implemented in `src/app/contents.tsx`: search box filters lessons by title/topics/Arabic title; typing a page number (Bengali or English digits) offers a jump row. `enNum` added to `src/constants/theme.ts`.

### 8. Reading comfort settings — ✅ implemented
- Reading themes (light / sepia / dark) for night study.
- Toggle haptic tap feedback and "auto-play on tap".
- Implemented via `PALETTES` in `src/constants/theme.ts`, `theme`/`haptic`/`autoPlay` settings in
  `src/hooks/useSettings.tsx` (`useTheme`), `src/app/settings.tsx`, and `src/components/arabic/ArabicTappable.tsx`.

### 9. Scan-view hotspots — ✅ implemented
- `bbox` data already exists per element; make the printed scan view tappable directly so
  scan mode is not a dead end.
- `bbox` was only in `content/_extracted/pages.json`, relative to the DOCX image. `content:build` now
  maps it onto the scan and writes `content/generated/hotspots.ts` (1752 of 2176 elements matched
  exactly; the rest have no hotspot). Overlay: `src/components/reader/ScanHotspots.tsx`.

### 10. Pending audio UX — ✅ implemented
- Inline "এই অংশের অডিও এখনো রেকর্ড হয়নি" state instead of only a toast, plus a count in
  the lesson list (e.g., "৩টি অডিও বাকি").
- Inline "অডিও বাকি" tag on the tapped item (`ArabicTappable`), per-page count in the page header, and
  counts in the Lessons list, lesson screen and its page rows (`src/services/content/items.ts`).

## Lower priority / polish

11. Bookmarks with notes or labels (e.g., "আমার দুর্বল হরফ"). — ✅ `bookmarks.note` (v2), preset labels
    and filter chips in `src/app/bookmarks.tsx`.
12. Landscape / tablet layout for wide screens. — ✅ centred column (`MAX_CONTENT_WIDTH`) in `Screen` and
    the reader; `app.json` orientation is now `default` (takes effect in the next native build).
13. Share progress summary as text (offline, no backend). — ✅ system share sheet on the Progress screen.
14. About / parent info page explaining the curriculum and how to study with a teacher. — ✅ `src/app/about.tsx`.
15. Bengali/English UI language toggle (if English-medium learners are expected). — ✅ asked on first launch and
    changeable in Settings; covers the interface and the book text (`APP_ARCHITECTURE.md §12`).

## Constraints to respect
- No TTS or substitute audio; keep missing-recording states honest.
- Any auto-play mode works only while the app is in the foreground.
- All learner state goes in SQLite; `content/` stays read-only.
