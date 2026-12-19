# Audio Requirements

> **Generated file** — produced by `scripts/extract/build_docs.py` from the DOCX extraction. Do not edit the tables by hand; fix the source data and re-run.

The app never uses text-to-speech and never plays a substitute recording. Every clip listed
here shows as **pending** in the app until the real file is added.

## 1. Who records what
| Set | Voice | Content |
|---|---|---|
| Bengali page explanations | A Bengali-speaking teacher who knows the book | One clip per page (50 clips), explaining exactly what is printed on that page in the book's order. No new rules. |
| Arabic pronunciation | A qualified Qari / Quran teacher | One clip per unique Arabic segment (letters, letter+haraka, drills, words, verse phrases). |

The Bengali script for each explanation must be checked against the page before recording;
the developer does **not** write these scripts.

## 2. Recording specification
- Format to deliver: WAV 44.1 kHz/48 kHz, 16- or 24-bit, mono (the build converts to AAC `.m4a`, mono, 64 kbps).
- Loudness: about −16 LUFS integrated, peaks below −1 dBTP; consistent across sessions.
- Quiet room, same microphone and distance for the whole set. No music, no effects, no reverb.
- 0.2–0.3 s of silence before and after each clip; trim nothing else.
- Letters / letter+haraka: one clean, natural utterance per clip (no repetition inside the clip — the learner repeats by tapping).
- Drills and words: read exactly as printed, at teaching speed.
- Explanations: calm teaching pace; 30 s – 3 min per page.

## 3. File naming
The file name is the audio ID with `.` replaced by `__`, e.g. `ar.harakat.ba.fatha` → `ar__harakat__ba__fatha.m4a`.

| Folder | ID pattern | Example |
|---|---|---|
| `assets/audio/explanations/` | `exp.pNNN` | `exp__p009.m4a` |
| `assets/audio/letters/` | `ar.letter.<name>` | `ar__letter__ba.m4a` |
| `assets/audio/harakat/` | `ar.harakat.<name>.<fatha/kasra/damma/sukun>` | `ar__harakat__ba__fatha.m4a` |
| `assets/audio/makharij/` | `ar.drill.<hash>` | `ar__drill__1a2b3c4d.m4a` |
| `assets/audio/exercises/` | `ar.word.<hash>`, `ar.verse.<hash>` | `ar__word__9f8e7d6c.m4a` |
| `assets/audio/lectures/` | `lecture.lesson-NN`, `lecture.lesson-NN-2` … (optional) | `lecture__lesson-01.m4a` |

The optional lecture folder holds supplementary full-lesson recordings, listed in a lesson's `lectures` in
`content/lessons.json`. It is not a per-item clip and never replaces a pending clip or page explanation.

Hash IDs come from the exact Arabic text. If a proofreader corrects the text, the ID changes and the old
recording no longer matches — on purpose, so a recording of the wrong text can never play.

## 4. Recording lists
- `docs/audio/explanation-recording-list.csv` — 50 page explanations.
- `docs/audio/arabic-recording-list.csv` — 1732 unique Arabic clips, each with its text, kind and the pages that use it.

| Kind | Unique clips |
|---|---|
| letter | 38 |
| harakat | 185 |
| drill | 727 |
| word | 631 |
| verse | 151 |

Hash-based IDs for pages that are not hand-curated yet are **provisional**: curating a page can split or
merge segments. Record in this order so audio arrives where it is used first:
1. All `ar.letter.*` and `ar.harakat.*` (used from page 5 on).
2. Page explanations for pages 5–10.
3. Drill/word/verse clips page by page, after that page is marked curated in `DEVELOPMENT_PLAN.md`.

## 5. Recordings per page
| Page | Explanation ID | Arabic clips on page (occurrences) | Unique clips on page |
|---|---|---|---|
| 5 | `exp.p005` | 37 | 37 |
| 6 | `exp.p006` | 33 | 33 |
| 7 | `exp.p007` | 74 | 30 |
| 8 | `exp.p008` | 33 | 30 |
| 9 | `exp.p009` | 33 | 30 |
| 10 | `exp.p010` | 140 | 84 |
| 11 | `exp.p011` | 48 | 48 |
| 12 | `exp.p012` | 72 | 72 |
| 13 | `exp.p013` | 72 | 72 |
| 14 | `exp.p014` | 72 | 72 |
| 15 | `exp.p015` | 72 | 72 |
| 16 | `exp.p016` | 61 | 61 |
| 17 | `exp.p017` | 54 | 38 |
| 18 | `exp.p018` | 70 | 50 |
| 19 | `exp.p019` | 13 | 13 |
| 20 | `exp.p020` | 55 | 55 |
| 21 | `exp.p021` | 23 | 23 |
| 22 | `exp.p022` | 62 | 61 |
| 23 | `exp.p023` | 64 | 63 |
| 24 | `exp.p024` | 93 | 86 |
| 25 | `exp.p025` | 58 | 58 |
| 26 | `exp.p026` | 87 | 87 |
| 27 | `exp.p027` | 53 | 53 |
| 28 | `exp.p028` | 67 | 67 |
| 29 | `exp.p029` | 40 | 40 |
| 30 | `exp.p030` | 42 | 41 |
| 31 | `exp.p031` | 0 | 0 |
| 32 | `exp.p032` | 27 | 27 |
| 33 | `exp.p033` | 28 | 28 |
| 34 | `exp.p034` | 40 | 40 |
| 35 | `exp.p035` | 24 | 24 |
| 36 | `exp.p036` | 39 | 39 |
| 37 | `exp.p037` | 124 | 124 |
| 38 | `exp.p038` | 35 | 33 |
| 39 | `exp.p039` | 30 | 30 |
| 40 | `exp.p040` | 29 | 29 |
| 41 | `exp.p041` | 17 | 17 |
| 42 | `exp.p042` | 22 | 16 |
| 43 | `exp.p043` | 19 | 17 |
| 44 | `exp.p044` | 35 | 32 |
| 45 | `exp.p045` | 20 | 20 |
| 46 | `exp.p046` | 21 | 21 |
| 47 | `exp.p047` | 33 | 33 |
| 48 | `exp.p048` | 23 | 23 |
| 49 | `exp.p049` | 25 | 25 |
| 50 | `exp.p050` | 8 | 8 |
| 51 | `exp.p051` | 12 | 12 |
| 52 | `exp.p052` | 35 | 27 |
| 53 | `exp.p053` | 39 | 27 |
| 54 | `exp.p054` | 42 | 30 |
