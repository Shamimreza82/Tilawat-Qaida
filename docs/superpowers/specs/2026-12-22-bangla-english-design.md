# Bangla and English: design

Status: waiting for approval. Nothing here is built yet.

## Intent

The learner chooses Bangla or English when the app first starts, presses Enter, and then sees all text in
that language. Requested by the app owner: all text in both languages, except the Arabic and the recordings.
Who the English readers are has not been stated. This design assumes they may not read Bengali.

## Goals

- A language screen on first launch, and a language option in Settings.
- English for all interface text and all Bengali book text (about 500 distinct pieces, 2,800 words).
- The Bengali book text stays exactly as it is.

## Non-goals

- Translating or changing Arabic text, recordings, or page scans. Scans stay Bengali. (Covers have an English version, made by
  `scripts/build_english_covers.py`.)
- New recordings, text-to-speech, online translation, or a third language.

## What would make this a failure

- An Arabic item changes, moves to the wrong place in a sentence, or plays a different clip.
- Unreviewed English is presented as approved teaching.
- Progress, bookmarks or settings are lost.

## Approaches considered

1. **Separate English file (chosen by the owner).** Original pages stay untouched, the translation can be
   reviewed as one list, and gaps can be checked. Cost: each line needs a key linking it to its original.
2. **English inside each page file.** Easy to compare, but edits all the page files and risks the original text.
3. **A second English copy of each page.** Free layout, but every Arabic correction must be made twice.

## Decided by the owner

- Two languages, chosen at the start with an Enter button.
- All text is translated; Arabic and recordings are not.
- Approach 1.

Everything below is a proposal, approved together with this document.

## Language screen

- Shown before the cover and onboarding: logo, "ভাষা বেছে নিন / Choose your language", two large options
  (বাংলা, English), and one button, "প্রবেশ করুন / Enter". বাংলা is preselected.
- The choice is saved only when Enter is pressed. Closing the app earlier shows the screen again.
- Existing users see it once after updating.
- Saved as `language` (`bn` or `en`) in the existing `kv` table, so no database migration is needed.
- The app shell shows this screen in place of the navigator until a language is saved, so a deep link
  cannot skip it. Nothing is drawn until settings load, to avoid a flash for returning users. If loading
  settings fails, the app continues with defaults and shows this screen.
- Settings has "ভাষা / Language". A change applies immediately, without a restart.

## Interface text

- Typed `bn` and `en` dictionaries in `src/i18n/`, with a `useT()` hook. A missing English key is a type error.
- No new library: two languages and a few hundred strings do not need one.
- Includes screen titles, accessibility labels, toasts, onboarding, the guide, quiz and practice.
- Numbers follow the language (৭ / 7). English handles singular and plural ("1 page", "2 pages").
- Lesson names, topics and lecture titles and notes come from the translation file. Search on the contents
  screen matches either language in both modes.

## Book text

`content/translations/en.json` holds one entry per printed line:

```json
"p018.waw-title#1": {
  "bn": "{1} এর সঙ্গে ১০ অবস্থায় ২২ হরফ মুরাক্কাব হয়",
  "en": "22 letters join with {1} in 10 forms"
}
```

- Keys come from the existing section and row IDs, plus the cell and line where needed.
- `{1}`, `{2}` stand for the Arabic pieces of that line, in printed order. English may move them, but each
  appears exactly once. The app inserts the original Arabic item, with the same ID and the same recording.
- `bn` is a copy of the original line. If the book text changes later, validation reports the stale entry.
- A pure function, `localizePage(page, language)`, returns the page to draw. Bengali returns the original
  object. Progress, quiz, recordings and hotspots keep using the original page.
- A line without a valid English entry shows its Bengali original, never a blank.
- `groupRtl` in `sections.tsx` recognises only Bengali letters as words. It must recognise Latin letters too,
  or lines mixing English and Arabic will be laid out right to left.

## Translation rules

- Translate meaning faithfully; add no teaching that is not in the book.
- Tajweed terms use a common English spelling, with a short meaning at first use in a lesson, for example
  "Makhraj (point of articulation)". Zabar, Zer and Pesh are written "Fatha (Zabar)", "Kasra (Zer)" and
  "Damma (Pesh)".
- Bengali pronunciation spellings (such as আ) become Latin transliteration.
- Meanings of duas are translated from the printed Bengali and listed first for review.
- An unclear Bengali line goes in the unresolved list; it is not guessed. That list is generated, so the
  entry is added in `scripts/extract/build_docs.py`.

## Review status

- The English is a draft. The file has a `reviewed` flag, initially `false`, that only the Qari or
  proofreader's approval can change.
- Until then, English reader pages show: "Draft translation: awaiting review by a teacher."
- A script exports a Bengali | Arabic | English sheet, in book order, for the reviewer.

## Checks

`npm run content:validate` also fails when:

- a Bengali line has no English entry, or an entry matches no line;
- the stored Bengali differs from the page;
- a placeholder is missing, repeated or unknown;
- Arabic written inside a Bengali string is not the same in the English;
- the English contains Bengali letters.

Unit tests cover `localizePage` (every element ID and audio ID is unchanged on all 50 pages), the fallback,
number formatting and the saved setting. In the running app: first launch, relaunch, switching in Settings,
long English in tables and buttons at the largest text size, and mixed English and Arabic lines.

## Order of work

1. Language setting, first-launch screen and Settings option.
2. Interface text.
3. Translation file format, `localizePage` and validation.
4. English for lessons and all pages, then the review sheet.
5. Checks in the running app, and updates to `APP_ARCHITECTURE.md` and `CONTENT_SCHEMA.md`.

Release after step 5, so nobody gets a half-translated app.

## Left to the builder

File names inside `src/i18n/`, dictionary key names, visual details within the current theme, and whether the
bundled Bengali font's Latin letters are good enough. Add a Latin font only if they are not, because app size
matters.
