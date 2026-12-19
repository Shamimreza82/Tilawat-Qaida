# Drill clip credits

Thirteen joined-form clips on printed pages 17 and 20 are cut from `../lectures/lecture__lesson-04.m4a`:
**Qamar Apps**, *Noorani Qaida – Indian Edition, Lesson 02* ("تقطیع نمبر ۲ — مرکبات"). The source and
its permission are recorded in `../lectures/CREDITS.md`. The app owner asked for these cuts on
2026-12-19. That permission was given for the full lecture, so confirm with the channel owner that it
also covers per-item clips.

- Each clip spells the joined form out by letter name (e.g. با → "با، الف"), as the app owner decided
  for Q-002 (2026-12-19).
- The recitation follows a different book (Noorani Qaida, Indian edition) in its own order and style.
  Only items read in this book's order were cut. `approved_by` stays empty until the Qari/proofreader
  listens to every clip.
- Cut points: the ElevenLabs Scribe transcript locates each item; the loudness of the source then finds its
  letter-name bursts. Every clip contains all of them whole, starts at the quietest point of the pause
  before, and ends at the quietest point of the pause after (keeping 0.10–0.45 s of tail), with fades.
  Re-cut on 2026-12-19 because the first cut ended حث, جت and تحت while the last vowel was still fading.
  Re-cut with ffmpeg from `docs/audio/audio-file/audio (2).mp3`, then convert with `npm run audio:import`.

| audio ID | text | page | start (s) | end (s) |
|---|---|---|---|---|
| ar.drill.e24a793e | با | 17 | 73.14 | 75.56 |
| ar.drill.19330ade | تا | 17 | 75.55 | 77.55 |
| ar.drill.2c179b41 | ثا | 17 | 77.54 | 80.00 |
| ar.drill.990db788 | نا | 17 | 79.99 | 83.05 |
| ar.drill.9a954ff0 | يا | 17 | 83.04 | 85.45 |
| ar.drill.d1786a88 | بنن | 20 | 175.04 | 179.37 |
| ar.drill.98ec5b65 | تين | 20 | 179.37 | 183.17 |
| ar.drill.5a873cd7 | يتن | 20 | 183.50 | 187.64 |
| ar.drill.0a2c3a03 | ثثن | 20 | 187.63 | 191.93 |
| ar.drill.2510c409 | حث | 20 | 202.68 | 205.77 |
| ar.drill.32b5bf8b | خب | 20 | 205.76 | 208.40 |
| ar.drill.ffdb5a21 | جت | 20 | 208.45 | 211.06 |
| ar.drill.0e3f64b4 | تحت | 20 | 211.05 | 214.93 |

## Page 24 — lin contrast table (from lesson 05 lecture)

Fourteen clips for the contrast table on printed page 24 (بَوْ بَىْ … دَوْ دَىْ) are cut from
`../lectures/lecture__lesson-05.m4a`: **Qamar Apps**, *Noorani Qaida – Indian Edition, Lesson 05*
("تختی نمبر ۵ — حروف لین"). Same permission and caveats as above; `approved_by` stays empty.

- Each clip is the full spelling the reciter gives, e.g. بَوْ → "با واو زبر بَوْ", بَىْ → "با یا زبر بَىْ"
  (spelled-out form, Q-002 decision of 2026-12-19).
- Cut points: the Scribe transcript locates each item; the loudness of the source finds its speech. Every
  clip contains all of it, starts at the quietest point of the pause before (at most 0.30 s early) and ends
  at the quietest point of the pause after, keeping 0.10–0.45 s of tail. Cut with ffmpeg from
  `docs/audio/audio-file/audio (5).mp3`, converted with `npm run audio:import`.
- The 28 paired cells of the lin grid (e.g. بَوْ بَىْ in one cell) are two real cuts from this recording
  joined with a short pause, because it reads the وْ and ىْ forms in two separate runs; see
  `../exercises/CREDITS.md`.

| audio ID | text | start (s) | end (s) |
|---|---|---|---|
| ar.drill.d2507b29 | بَوْ | 25.94 | 28.16 |
| ar.drill.8d1d44cd | تَوْ | 28.23 | 30.29 |
| ar.drill.3eb4ab7c | ثَوْ | 30.29 | 32.73 |
| ar.drill.a3e94a81 | جَوْ | 32.72 | 34.90 |
| ar.drill.ae64cde4 | حَوْ | 34.89 | 37.08 |
| ar.drill.123dd65b | خَوْ | 37.07 | 39.36 |
| ar.drill.3f96f41e | دَوْ | 39.35 | 41.87 |
| ar.drill.fd7be708 | بَىْ | 192.72 | 195.43 |
| ar.drill.be0c3107 | تَىْ | 195.65 | 198.34 |
| ar.drill.1c73d736 | ثَىْ | 198.36 | 201.26 |
| ar.drill.4f734b41 | جَىْ | 201.25 | 204.16 |
| ar.drill.942c378c | حَىْ | 204.15 | 206.86 |
| ar.drill.e1a4a819 | خَىْ | 206.85 | 209.83 |
| ar.drill.4c3c28e0 | دَىْ | 209.85 | 212.86 |

## Pages 22–24 — madd forms (from Noorani Qaida lesson 06)

Five clips are cut from `docs/audio/audio-file/audio (6).mp3`: **Qamar Apps**, *Noorani Qaida – Indian
Edition, Lesson 06* ("تختی نمبر ۶ — مشق حرکات و حروف مدہ و حروف لین"). The full recording is
lesson 5's second lecture (`../lectures/lecture__lesson-05-2.m4a`). Same permission and caveats as above; `approved_by` stays empty. The sixth clip from it, بٰ, is
listed in `../harakat/CREDITS.md`.

- Each clip is the full spelling the reciter gives, e.g. بَا → "با الف زبر بَا", بُوْ → "با واو پیش بُوْ"
  (spelled-out form, Q-002 decision of 2026-12-19). Same cut method as the page 24 clips above; every edge
  is in the pause, at least 32 dB below the speech.
- Not used: the recording's 20 spelled Qur'anic practice words (خلق، وكواعب، يقول …), which this book
  does not print as separate items, and بٖ بٗ جٖ, which it does not have.

| audio ID | text | start (s) | end (s) |
|---|---|---|---|
| ar.drill.52dff1df | بَا | 11.32 | 13.75 |
| ar.drill.15c5caa9 | بِىْ | 23.93 | 26.23 |
| ar.drill.3a6f8397 | بُوْ | 41.28 | 43.40 |
| ar.drill.25ade063 | جُوْ | 55.14 | 57.20 |
| ar.drill.662f4188 | جِىْ | 61.70 | 64.09 |

## Page 37 — tanween table (from lesson 09 lecture)

All 84 cells of the tanween table on printed page 37 (28 letters × بًا / بٍ / بٌ) are cut from
`../lectures/lecture__lesson-09.m4a`: **Qamar Apps**, *Noorani Qaida – Indian Edition, Lesson 07*
("تختی نمبر ۷ — تنوین"). The do-zabar clips (`ar.drill.*`) are in this folder; the do-zer and do-pesh
clips (`ar.harakat.*`) are in `../harakat/`. Same permission and caveats as above; `approved_by` stays
empty.

- Each clip is the full spelling the reciter gives, e.g. بًا → "با دو زبر بً", بٍ → "با دو زیر بٍ".
  The reciter reads ء and ي twice in some runs; the first reading is used.
- Same cut method as above. The Scribe transcript places ز and ظ late (their buzz starts before the
  vowel), so رًا, رٌ and طٌ first took in the next item's name; they were re-cut in the pause before
  it (−37 dB or quieter).
- مٌ and نٌ: the reciter runs "مٌ" straight into "نون" with only about 0.1 s between them, so they
  are split at the quietest point (245.62 s, −30 dB). The app owner checked both by ear and approved
  the import on 2026-12-19.

| audio ID | text | start (s) | end (s) |
|---|---|---|---|
| ar.drill.f8ea25c2 | ءًا | 9.54 | 12.39 |
| ar.drill.06261ca2 | بًا | 12.38 | 14.94 |
| ar.drill.182b9ced | تًا | 14.93 | 17.61 |
| ar.drill.b9415deb | ثًا | 17.77 | 20.44 |
| ar.drill.b642be4a | جًا | 20.73 | 23.48 |
| ar.drill.f779854e | حًا | 23.51 | 26.45 |
| ar.drill.2a5c5a0a | خًا | 26.44 | 29.44 |
| ar.drill.70e99681 | دًا | 29.43 | 32.31 |
| ar.drill.1492eed7 | ذًا | 32.30 | 35.09 |
| ar.drill.4d32c5c7 | رًا | 35.40 | 38.40 |
| ar.drill.dc1fc16b | زًا | 38.39 | 41.32 |
| ar.drill.6939e2f2 | سًا | 41.33 | 43.90 |
| ar.drill.cfbcd02a | شًا | 44.14 | 47.10 |
| ar.drill.05087722 | صًا | 47.09 | 50.00 |
| ar.drill.dfef2b53 | ضًا | 49.99 | 53.02 |
| ar.drill.972d4a0d | طًا | 53.02 | 55.57 |
| ar.drill.fc3af39c | ظًا | 55.56 | 58.41 |
| ar.drill.56aa9376 | عًا | 58.40 | 61.15 |
| ar.drill.80589645 | غًا | 61.14 | 63.79 |
| ar.drill.c9302cdc | فًا | 64.35 | 67.18 |
| ar.drill.629bf7fb | قًا | 67.17 | 69.99 |
| ar.drill.5c8b80c3 | كًا | 70.12 | 72.74 |
| ar.drill.f2d6d630 | لًا | 73.02 | 75.73 |
| ar.drill.70e6b5c4 | مًا | 75.72 | 78.58 |
| ar.drill.db1d8394 | نًا | 78.58 | 81.10 |
| ar.drill.7381469f | وًا | 81.20 | 84.01 |
| ar.drill.ccb274d5 | هًا | 84.00 | 86.58 |
| ar.drill.86c987e1 | يًا | 89.32 | 91.84 |
| ar.harakat.943d809e | ءٍ | 93.52 | 95.99 |
| ar.harakat.57ad67b2 | بٍ | 96.09 | 98.50 |
| ar.harakat.cb6f7417 | تٍ | 98.64 | 101.50 |
| ar.harakat.d8a555eb | ثٍ | 101.49 | 104.40 |
| ar.harakat.733c221d | جٍ | 104.39 | 107.03 |
| ar.harakat.c265c9a3 | حٍ | 107.03 | 109.73 |
| ar.harakat.529d7a3d | خٍ | 109.72 | 112.56 |
| ar.harakat.313ce3fd | دٍ | 112.57 | 115.13 |
| ar.harakat.f69a8005 | ذٍ | 115.12 | 117.94 |
| ar.harakat.292ec216 | رٍ | 117.93 | 120.54 |
| ar.harakat.2ca84ef4 | زٍ | 121.00 | 124.39 |
| ar.harakat.f6893bb4 | سٍ | 124.45 | 127.24 |
| ar.harakat.ae9699c0 | شٍ | 127.27 | 130.34 |
| ar.harakat.d55191d2 | صٍ | 130.33 | 132.90 |
| ar.harakat.0c240d56 | ضٍ | 132.89 | 135.65 |
| ar.harakat.02bb85e9 | طٍ | 135.69 | 138.24 |
| ar.harakat.e8cecbce | ظٍ | 138.25 | 141.11 |
| ar.harakat.322727c3 | عٍ | 141.15 | 143.80 |
| ar.harakat.d77946f2 | غٍ | 143.79 | 146.40 |
| ar.harakat.bba3627d | فٍ | 146.39 | 149.19 |
| ar.harakat.c24f2830 | قٍ | 149.74 | 152.04 |
| ar.harakat.c099855c | كٍ | 152.32 | 154.87 |
| ar.harakat.d450442b | لٍ | 154.98 | 157.53 |
| ar.harakat.b258c399 | مٍ | 157.52 | 160.23 |
| ar.harakat.880e4631 | نٍ | 160.22 | 162.83 |
| ar.harakat.dac1992e | وٍ | 162.82 | 165.64 |
| ar.harakat.a9bdbf43 | هٍ | 165.63 | 167.87 |
| ar.harakat.1654e7c2 | يٍ | 170.70 | 173.11 |
| ar.harakat.6c9b0506 | ءٌ | 177.53 | 180.21 |
| ar.harakat.3216d1ef | بٌ | 180.20 | 182.95 |
| ar.harakat.aa6bdd2c | تٌ | 182.94 | 185.76 |
| ar.harakat.65aa0cbd | ثٌ | 185.75 | 188.36 |
| ar.harakat.b1db289c | جٌ | 188.47 | 191.49 |
| ar.harakat.9f73b182 | حٌ | 191.53 | 194.10 |
| ar.harakat.91c942f9 | خٌ | 194.09 | 197.20 |
| ar.harakat.2992554a | دٌ | 197.19 | 199.81 |
| ar.harakat.5f0d3557 | ذٌ | 199.80 | 202.71 |
| ar.harakat.e99189e2 | رٌ | 202.70 | 205.48 |
| ar.harakat.b745a38a | زٌ | 205.76 | 208.87 |
| ar.harakat.9569d213 | سٌ | 208.86 | 211.75 |
| ar.harakat.65d9d9e2 | شٌ | 211.80 | 214.51 |
| ar.harakat.87046fe5 | صٌ | 214.54 | 217.34 |
| ar.harakat.f0fc7fad | ضٌ | 217.33 | 220.21 |
| ar.harakat.7b67cf85 | طٌ | 220.23 | 222.89 |
| ar.harakat.db2d850d | ظٌ | 222.88 | 225.94 |
| ar.harakat.5e9f0dc8 | عٌ | 225.93 | 228.86 |
| ar.harakat.e441fef4 | غٌ | 228.85 | 231.80 |
| ar.harakat.5fdef5f2 | فٌ | 231.79 | 234.56 |
| ar.harakat.8e41a086 | قٌ | 234.55 | 237.57 |
| ar.harakat.51122c85 | كٌ | 237.56 | 240.40 |
| ar.harakat.84460944 | لٌ | 240.40 | 243.30 |
| ar.harakat.536476d7 | مٌ | 243.29 | 245.63 |
| ar.harakat.6feeaaea | نٌ | 245.61 | 248.14 |
| ar.harakat.8dacae6e | وٌ | 248.13 | 250.91 |
| ar.harakat.65f55d3b | هٌ | 250.90 | 253.50 |
| ar.harakat.195a109a | يٌ | 256.78 | 259.47 |

## Pages 26–40 — cut from Noorani Qaida lessons 08–13 (lectures of lessons 6, 7 and 9)

Audio from **Qamar Apps**, *Noorani Qaida – Indian Edition*, lessons 08–13, used with the same permission
as lesson 01. Each clip is cut from that lesson's full recording, which the app also bundles as a lecture
(see `../lectures/CREDITS.md`). Every clip holds the reciter's full spelling of the item, ending with the
whole word, and starts and ends in a pause at least 30 dB quieter than the speech; the vowel's fade is kept.
Times are seconds in the source file. Not yet approved by the Qari.

اَتَّ and اِتَّ were split at 71.63 s, where the reciter runs one into the next with only a short pause
(the quietest point, at the noise floor).

| Audio ID | Item | Page | Source | Cut (s) |
|---|---|---|---|---|
| ar.drill.d1ede29f | اَبْ | 27 | `audio (11).mp3`, lesson 11 | 33.00–36.00 |
| ar.drill.b2f1a4aa | اِبْ | 27 | `audio (11).mp3`, lesson 11 | 36.04–38.77 |
| ar.drill.ae35a855 | اُبْ | 27 | `audio (11).mp3`, lesson 11 | 38.76–41.44 |
| ar.drill.71d549d5 | اَتَّ | 28 | `audio (13).mp3`, lesson 13 | 65.86–71.63 |
| ar.drill.813d87d3 | اِتَّ | 28 | `audio (13).mp3`, lesson 13 | 71.63–77.32 |
| ar.drill.dc020226 | اُتَّ | 28 | `audio (13).mp3`, lesson 13 | 77.31–82.68 |
| ar.drill.7d7aeb1c | ثُمَّ | 29 | `audio (13).mp3`, lesson 13 | 306.67–312.23 |
| ar.drill.90550efe | اَنْتَ | 40 | `audio (10).mp3`, lesson 10 | 55.66–61.99 |
