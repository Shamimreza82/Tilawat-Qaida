# Bangla and English Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The learner picks Bangla or English on first launch, and all app and book text follows that choice while Arabic and recordings stay the same.

**Architecture:** `language` is one more setting in the existing `kv` table. Interface text lives in two typed dictionaries read through `useT()`. Book text is translated line by line in `content/translations/en.json`; pure functions build an English view of a page or lesson, and everything except drawing keeps using the original page.

**Tech Stack:** Expo SDK 58, React Native 0.88, TypeScript, expo-sqlite, Jest, tsx. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-22-bangla-english-design.md`

## Global Constraints

- Do not edit `content/pages/*`, `content/_extracted/*`, `content/lessons.json` or any recording. Never hand-edit `content/generated/*`.
- Element IDs and audio IDs are identical in both languages.
- No text-to-speech, online translation or new library. No database migration.
- Arabic uses `writingDirection: 'rtl'` and never `letterSpacing`.
- `reviewed` in `en.json` stays `false`; pages stay `status: 'draft'`.
- An invalid or missing English line shows the Bengali original.
- `src/services/content/*` (except `assets.ts`) must not `require()` assets.
- The theme variable is already called `t`, so the dictionary variable is `tr`.
- Work on a new branch, `bangla-english`, made from the current `HEAD`. Every task ends with `npm run lint`, `npm run typecheck` and `npm test` passing, then a commit. No push.

## Review Focus

1. Settings fail to load: the language screen appears, not a blank app (Task 1).
2. The saved language value is unknown or damaged: treated as not chosen (Task 1).
3. An English line that starts with or contains Arabic: the words stay left to right (Task 3).
4. Searching in the other language, or with ৭ instead of 7: the lesson or page is still found (Task 3).
5. A count of one: "1 page", never "1 pages" (Task 2).

## File Map

| File | Responsibility |
|---|---|
| `src/i18n/languages.ts` | `Language` type, language names, the bilingual strings |
| `src/i18n/bn.ts`, `src/i18n/en.ts` | Interface dictionaries |
| `src/i18n/index.ts` | `useT()`, `useLanguage()`, `formatNumber` |
| `src/components/LanguageScreen.tsx` | First-launch choice |
| `src/services/content/runs.ts` | `groupRtl`, moved out of `sections.tsx` so it can be tested |
| `src/services/content/translate.ts` | Line keys, entry checks, `localizePage`, `localizeLesson` |
| `content/translations/en.json` | The English text |
| `scripts/translations.ts` | Adds missing keys; exports the review sheet |

---

### Task 1: Language setting and first-launch screen

**Files:**
- Create: `src/i18n/languages.ts`, `src/components/LanguageScreen.tsx`
- Modify: `src/hooks/useSettings.tsx`, `src/app/_layout.tsx`, `src/app/settings.tsx`
- Test: `src/hooks/__tests__/settings.test.ts`

**Interfaces:**
- Produces: `type Language = 'bn' | 'en'`; `LANGUAGES: { id: Language; name: string }[]` (বাংলা, English); `parseLanguage(v: string | null): Language | null`; `loadSettings(get: (key: string) => Promise<string | null>): Promise<Settings>`; `Settings.language: Language | null`; `setLanguage(v: Language)`.

- [ ] **Step 1: Write the failing tests**

```ts
it('accepts only bn and en', () => {
  expect(parseLanguage('bn')).toBe('bn');
  expect(parseLanguage('en')).toBe('en');
  for (const v of [null, '', 'EN', 'fr']) expect(parseLanguage(v)).toBeNull();
});
it('restores the saved language', async () => {
  const s = await loadSettings(async (k) => (k === 'language' ? 'en' : null));
  expect(s).toMatchObject({ language: 'en', fontScale: 1, onboarded: false });
});
it('falls back to defaults when the database cannot be read', async () => {
  const s = await loadSettings(async () => { throw new Error('locked'); });
  expect(s).toMatchObject({ language: null, viewMode: 'native' });
});
```

- [ ] **Step 2:** Run `npx jest src/hooks`. Expected: FAIL, the functions are not exported.
- [ ] **Step 3:** Implement the interfaces above. The kv key is `language`. `SettingsProvider` calls `loadSettings` and then always sets `ready`.
- [ ] **Step 4:** Build `LanguageScreen` as in the spec: `AppLogo`, "ভাষা বেছে নিন" and "Choose your language", two radio options with বাংলা preselected, and the button "প্রবেশ করুন / Enter". Only the button calls `setLanguage`. It scrolls on small screens and uses the safe area.
- [ ] **Step 5:** In `AppShell`, draw only the background until `ready`, `LanguageScreen` while `language` is null, and the `Stack` otherwise.
- [ ] **Step 6:** Add a "ভাষা / Language" section at the top of Settings, using the existing `Segment`.
- [ ] **Step 7:** Run `npx jest src/hooks`. Expected: PASS. Then run the Global Constraints checks.
- [ ] **Step 8:** Commit: `Ask for the language on first launch`

---

### Task 2: Interface text in both languages

**Files:**
- Create: `src/i18n/bn.ts`, `src/i18n/en.ts`, `src/i18n/index.ts`
- Modify: every file in `src/app/` and `src/components/` with Bengali text, and the cover labels in `src/services/content/assets.ts`
- Test: `src/i18n/__tests__/dictionaries.test.ts`, `src/i18n/__tests__/no-hardcoded-text.test.ts`

**Interfaces:**
- Consumes: `Language`, `useSettings().language`.
- Produces: `type Dictionary = typeof bn`; `en: Dictionary`; `useLanguage(): Language` (`'bn'` when null); `useT(): Dictionary`; `formatNumber(n: number | string, lang: Language): string`. Entries are strings, or functions when they take values. Both dictionaries have `common.num(n)` and `common.pages(n: number)`.

- [ ] **Step 1: Write the failing tests**

```ts
it('formats numbers and plurals', () => {
  expect(bn.common.num(17)).toBe('১৭');
  expect(en.common.num(17)).toBe('17');
  expect(en.common.pages(1)).toBe('1 page');
  expect(en.common.pages(2)).toBe('2 pages');
});
```

Also in `dictionaries.test.ts`, walk `en`, calling function entries with `1` for every parameter: no result may be empty or contain `/[\u0980-\u09FF]/`.

`no-hardcoded-text.test.ts` parses every `.ts` and `.tsx` file in `src/app` and `src/components` with the `typescript` compiler API. It fails on any string literal, template piece or JSX text containing Bengali letters, listing `file:line`. Comments are ignored. Only `LanguageScreen.tsx` is exempt.

- [ ] **Step 2:** Run `npx jest src/i18n`. Expected: FAIL.
- [ ] **Step 3:** Move the Bengali strings unchanged into `bn.ts`, grouped by screen, and write `en.ts`. Module-level lists such as `MENU`, `THEME_LABELS` and the onboarding slides hold dictionary keys or are built inside the component. Cover labels are looked up by side. Dates use the chosen language.
- [ ] **Step 4:** Replace `bnNum` in screens and components with `tr.common.num`. Keep `bnNum` for `bn.ts` and `enNum` for user input.
- [ ] **Step 5:** Leave learners' own bookmark labels exactly as saved. Only the suggested labels are translated.
- [ ] **Step 6:** Run `npx jest src/i18n`. Expected: PASS. Then run the Global Constraints checks.
- [ ] **Step 7:** Commit: `Show the interface in Bangla or English`

---

### Task 3: Translation engine for book text

**Files:**
- Create: `src/services/content/runs.ts`, `src/services/content/translate.ts`, `src/services/content/search.ts`, `content/translations/en.json`, `scripts/translations.ts`
- Modify: `src/components/reader/sections.tsx`, `src/components/reader/PageView.tsx`, `scripts/validate-content.ts`, `package.json`, `src/app/contents.tsx`, and each file that draws lesson labels, topics or lectures
- Test: `src/services/content/__tests__/translate.test.ts`, `runs.test.ts`, `search.test.ts`

**Interfaces:**
- Consumes: `Language`, `useLanguage()`.
- Produces:

```ts
interface Entry { bn: string; en: string }
interface Translations { reviewed: boolean; lines: Record<string, Entry> }
interface SourceLine { key: string; bn: string; arabic: Run[] } // bn uses {1}, {2} for the Arabic runs
pageLines(page: BookPage): SourceLine[]
lessonLines(lesson: Lesson): SourceLine[]
checkEntry(line: SourceLine, entry: Entry | undefined): string[]  // problems; empty means usable
localizePage(page: BookPage, lang: Language, tx?: Translations): BookPage
localizeLesson(lesson: Lesson, lang: Language, tx?: Translations): Lesson
matchesLesson(lesson: Lesson, query: string): boolean
groupRtl(runs: Run[]): RunItem[]
```

`tx` defaults to the bundled `en.json`.

**Line keys.** Lines split at `br` runs and count from 1; a `\n` inside a string does not split it.

| Text | Key |
|---|---|
| banner, heading, paragraph, exercise prompt | `<sectionId>#<line>` |
| grid caption | `<sectionId>.caption#1` |
| groups row label | `<rowId>#1` |
| table header, table cell | `<sectionId>.h<col>#<line>`, `<rowId>.c<col>#<line>` (columns from 1) |
| lesson | `lesson.<id>.label#1`, `.topic<n>#1`, `.lecture<n>.title#1`, `.credit#1`, `.note#1` |

A line without Bengali letters or digits gets no key and is drawn unchanged.

`checkEntry` reports: a missing entry or empty `en`; stored `bn` different from the source; a placeholder missing, repeated or unknown; Arabic inside the `bn` string that is not the same in `en`; Bengali letters or digits in `en`.

- [ ] **Step 1: Write the failing tests**

```ts
const page = getPage(printedFromId('p018'));
const key = 'p018.waw-title#1';
const tx = (en: string, bn = '{1} এর সঙ্গে ১০ অবস্থায় ২২ হরফ মুরাক্কাব হয়') => ({ reviewed: false, lines: { [key]: { bn, en } } });
const title = (p: BookPage) => p.sections.find((s) => s.id === 'p018.waw-title') as HeadingSection;

it('moves the Arabic inside the English sentence', () => {
  expect(title(localizePage(page, 'en', tx('22 letters join with {1} in 10 forms'))).runs)
    .toEqual([{ bn: '22 letters join with ' }, { ar: 'و' }, { bn: ' in 10 forms' }]);
});
it.each([['no placeholder'], ['{1} and {1}'], ['{1} and {2}'], ['২২ letters {1}'], ['']])('keeps the Bengali for "%s"', (en) => {
  expect(title(localizePage(page, 'en', tx(en)))).toEqual(title(page));
});
it('keeps the Bengali when the source line has changed', () => {
  expect(title(localizePage(page, 'en', tx('{1} x', 'পুরনো')))).toEqual(title(page));
});
it('returns the original object for Bengali', () => expect(localizePage(page, 'bn')).toBe(page));
it('keeps every element and recording on all 50 pages', () => {
  const ids = (p: BookPage) => collectElements(p).map((e) => `${e.id}|${e.audioId}|${e.ar}`).sort();
  for (const n of PAGE_NUMBERS) expect(ids(localizePage(getPage(n), 'en'))).toEqual(ids(getPage(n)));
});
it('gives every line a unique key', () => {
  const keys = [...PAGE_NUMBERS.flatMap((n) => pageLines(getPage(n))), ...LESSONS.flatMap(lessonLines)].map((l) => l.key);
  expect(new Set(keys).size).toBe(keys.length);
});

// runs.test.ts
it('keeps an English line left to right around Arabic', () => {
  const runs = [{ ar: 'و' }, { bn: ' joins 22 letters' }];
  expect(groupRtl(runs)).toEqual([{ rtl: [{ run: runs[0], i: 0 }] }, { run: runs[1], i: 1 }]);
});

// search.test.ts
it('finds a lesson in either language', () => {
  const l = LESSONS.find((x) => x.id === 'lesson-10')!;
  for (const q of ['দশম', 'Lesson 10', 'lesson ১০']) expect(matchesLesson(l, q)).toBe(true);
  expect(matchesLesson(l, 'zzz')).toBe(false);
});
```

- [ ] **Step 2:** Run `npx jest src/services/content`. Expected: the new tests FAIL.
- [ ] **Step 3:** Move `groupRtl` and its helpers to `runs.ts`; its word test becomes `/[\u0980-\u09FFA-Za-z]/`. Implement `translate.ts`. Drop text that is only spaces between two placeholders, so letter rows look as they do now. Cache localized pages by page ID when using the bundled file.
- [ ] **Step 4:** Implement `matchesLesson` over the Bengali, English and Arabic text, comparing digits after `enNum`, and use it in `contents.tsx`.
- [ ] **Step 5:** Write `scripts/translations.ts`, run by `npm run content:translations`. It rewrites `en.json` in book order (lessons first), adds missing keys with `en: ""`, keeps existing entries, and prints missing, stale and unused keys. It never deletes or overwrites English text. Run it once.
- [ ] **Step 6:** Fill in the entries for `lesson.*` in `en.json`: labels as "Lesson 1" to "Lesson 12", "The 29 Arabic letters", "Duas of Salah". Names in credits are transliterated.
- [ ] **Step 7:** `PageView` draws sections from `localizePage` but passes the original page to `PlayAll`, `ScanHotspots` and `pendingClipsOnPage`. In English, while `reviewed` is false and digital text is showing, add the notice "Draft translation: awaiting review by a teacher." Lesson text everywhere goes through `localizeLesson`.
- [ ] **Step 8:** Add `checkEntry` for all lines to `validate-content.ts`. Unused keys and every problem are errors, except empty English, which is a counted note until Task 6.
- [ ] **Step 9:** Run `npx jest src/services/content` and `npm run content:validate`. Expected: PASS and `content OK`, with a note counting the untranslated lines.
- [ ] **Step 10:** Commit: `Add line-by-line English translation of book text`

---

### Tasks 4, 5 and 6: Translate the pages

Three tasks with the same steps, each reviewable alone: **Task 4** pages 1–17, **Task 5** pages 18–33, **Task 6** pages 34–50.

**Files:** Modify `content/translations/en.json`; for unclear lines, `scripts/extract/build_docs.py`.

**Interfaces:** Consumes the `en.json` keys made by `content:translations`.

**Fixed terms:** Harakat (short vowels); Fatha (Zabar); Kasra (Zer); Damma (Pesh); Tanween; Sukoon (Jazm); Shaddah (Tashdeed); Madd (lengthening); Leen; Qalqalah (echoing sound); Ghunnah (nasal sound); Makhraj (point of articulation); Murakkab (joined letters); Noon Sakinah; Meem Sakinah; Ikhfa; Idgham; Izhar; Iqlab; heavy (Pur); light (Barik). The part in brackets appears at first use in each lesson. Class names: Nursery, Class 1, Class 2, Class 3.

- [ ] **Step 1:** Fill in `en` for every line in the range, reading each page file and its scan `assets/book-pages/<id>.webp` for context. Follow the spec's translation rules. Translate the numbers too.
- [ ] **Step 2:** For an unclear Bengali line, translate only what is printed and add a `Q-` row to `build_docs.py`, copying the row into `docs/UNRESOLVED_CONTENT.md` by hand so the full extraction is not rerun.
- [ ] **Step 3:** Compare every line in the range with its Bengali a second time: meaning, numbers, letter lists and placeholder order.
- [ ] **Step 4:** Run `npm run content:validate`. Expected: no errors, and no empty lines left in the range.
- [ ] **Step 5 (Task 6 only):** Make empty English an error in `validate-content.ts`. Run it again. Expected: `content OK` with no translation note.
- [ ] **Step 6:** Commit: `Translate pages <range> into English`

---

### Task 7: Review sheet, app check and documentation

**Files:**
- Modify: `scripts/translations.ts`, `docs/APP_ARCHITECTURE.md`, `docs/CONTENT_SCHEMA.md`, `docs/UX_IMPROVEMENTS.md`, `AGENTS.md`, `CLAUDE.md`
- Create: `docs/ENGLISH_TRANSLATION_REVIEW.html` (generated)

- [ ] **Step 1:** Add `npm run content:translations -- --sheet`. It writes a printable HTML table: page and key, Bengali with the Arabic in place, English with the Arabic in place, and an empty "Correction" column. Dua meanings on `p050` come first, then lessons, then pages in book order. Text is HTML-escaped and Arabic cells use `dir="rtl"`.
- [ ] **Step 2:** Generate it. Check that its row count equals the number of entries in `en.json`.
- [ ] **Step 3:** Run the app (`npm run web`, and an Android device or emulator if one is available) and check:
  - first launch shows the language screen, then the cover, then onboarding; a relaunch skips the language screen;
  - opening `/reader/7` directly before choosing still shows the language screen first;
  - switching in Settings updates open screens immediately and keeps progress and bookmarks;
  - in English, pages 2, 5, 8, 27 and 38 at the largest text size have no cut-off text, their Arabic is in the right place, and tapping it plays the same recording;
  - Latin letters look right in the bundled font; add a Latin font only if they do not;
  - Bengali mode looks the same as before.
- [ ] **Step 4:** Document the language setting, dictionaries, translation file, line keys, new command and the `reviewed` rule. Mark item 15 in `UX_IMPROVEMENTS.md` as done.
- [ ] **Step 5:** Run lint, typecheck, all tests and `content:validate`. Expected: all pass.
- [ ] **Step 6:** Commit: `Add the English review sheet and document languages`
