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
1. All `ar.letter.*` and `ar.harakat.*` (used from page 1 on).
2. Page explanations for pages 1–6.
3. Drill/word/verse clips page by page, after that page is marked curated in `DEVELOPMENT_PLAN.md`.

## 5. Recordings per page
| Page | Explanation ID | Arabic clips on page (occurrences) | Unique clips on page |
|---|---|---|---|
| 1 | `exp.p005` | 37 | 37 |
| 2 | `exp.p006` | 33 | 33 |
| 3 | `exp.p007` | 74 | 30 |
| 4 | `exp.p008` | 33 | 30 |
| 5 | `exp.p009` | 33 | 30 |
| 6 | `exp.p010` | 140 | 84 |
| 7 | `exp.p017` | 54 | 38 |
| 8 | `exp.p018` | 70 | 50 |
| 9 | `exp.p019` | 13 | 13 |
| 10 | `exp.p020` | 55 | 55 |
| 11 | `exp.p021` | 23 | 23 |
| 12 | `exp.p011` | 48 | 48 |
| 13 | `exp.p012` | 72 | 72 |
| 14 | `exp.p013` | 72 | 72 |
| 15 | `exp.p014` | 72 | 72 |
| 16 | `exp.p015` | 72 | 72 |
| 17 | `exp.p016` | 61 | 61 |
| 18 | `exp.p022` | 62 | 61 |
| 19 | `exp.p023` | 64 | 63 |
| 20 | `exp.p024` | 93 | 86 |
| 21 | `exp.p025` | 58 | 58 |
| 22 | `exp.p026` | 87 | 87 |
| 23 | `exp.p027` | 53 | 53 |
| 24 | `exp.p028` | 67 | 67 |
| 25 | `exp.p029` | 40 | 40 |
| 26 | `exp.p030` | 42 | 41 |
| 27 | `exp.p031` | 0 | 0 |
| 28 | `exp.p032` | 27 | 27 |
| 29 | `exp.p033` | 28 | 28 |
| 30 | `exp.p034` | 40 | 40 |
| 31 | `exp.p035` | 24 | 24 |
| 32 | `exp.p036` | 39 | 39 |
| 33 | `exp.p037` | 124 | 124 |
| 34 | `exp.p038` | 35 | 33 |
| 35 | `exp.p039` | 30 | 30 |
| 36 | `exp.p040` | 29 | 29 |
| 37 | `exp.p041` | 17 | 17 |
| 38 | `exp.p042` | 22 | 16 |
| 39 | `exp.p043` | 19 | 17 |
| 40 | `exp.p044` | 35 | 32 |
| 41 | `exp.p045` | 20 | 20 |
| 42 | `exp.p046` | 21 | 21 |
| 43 | `exp.p047` | 33 | 33 |
| 44 | `exp.p048` | 23 | 23 |
| 45 | `exp.p049` | 25 | 25 |
| 46 | `exp.p050` | 8 | 8 |
| 47 | `exp.p051` | 12 | 12 |
| 48 | `exp.p052` | 35 | 27 |
| 49 | `exp.p053` | 39 | 27 |
| 50 | `exp.p054` | 42 | 30 |
