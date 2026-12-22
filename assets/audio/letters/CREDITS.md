# Letter clip credits

The 30 letter clips `ar__letter__*.m4a` (printed page 5 alphabet: ا … ي ے) are cut from a new recording
of the page 5 sheet, `recordings/P005.wav` (48 kHz mono WAV, 2 min 49 s), which the app owner supplied on
2026-12-20. The reciter's name has not been recorded yet: fill in `recorded_by` in
`docs/audio/curated-arabic-recording-list.csv`. Not yet approved by the Qari (`approved_by` is empty).

- These replace the earlier cuts from the Qamar Apps *Noorani Qaida – Indian Edition, Lesson 01* lecture
  (`../lectures/lecture__lesson-01.m4a`, 2026-12-19); that lecture itself is still credited in
  `../lectures/CREDITS.md`.
- The take was split by loudness at the reciter's pauses (room noise about −48 dB, speech about −11 dB,
  split at −23 dB), the same method `npm run audio:import -- --take` now uses. Each cut keeps the word's
  soft ending plus 0.15 s before and 0.2 s after, and never reaches past the middle of a pause. The
  held letters (madd: ج د ذ س ش ص ض ع غ ق ك ل م ن و) came out 2–4 s and the short ones about 1 s,
  which confirms the clips are in sheet order.

| audio ID | letter | start (s) | end (s) |
|---|---|---|---|
| ar.letter.alif | ا | 40.10 | 41.00 |
| ar.letter.ba | ب | 42.40 | 43.90 |
| ar.letter.ta | ت | 45.25 | 46.65 |
| ar.letter.tha | ث | 48.30 | 49.85 |
| ar.letter.jim | ج | 51.50 | 53.80 |
| ar.letter.hha | ح | 55.55 | 57.15 |
| ar.letter.kha | خ | 59.35 | 60.75 |
| ar.letter.dal | د | 62.85 | 65.30 |
| ar.letter.dhal | ذ | 66.95 | 69.80 |
| ar.letter.ra | ر | 71.25 | 72.75 |
| ar.letter.zay | ز | 74.65 | 76.45 |
| ar.letter.sin | س | 78.05 | 81.75 |
| ar.letter.shin | ش | 83.70 | 87.00 |
| ar.letter.sad | ص | 89.05 | 92.45 |
| ar.letter.dad | ض | 94.65 | 98.25 |
| ar.letter.tta | ط | 100.35 | 101.65 |
| ar.letter.zza | ظ | 103.65 | 105.35 |
| ar.letter.ain | ع | 108.00 | 111.05 |
| ar.letter.ghain | غ | 113.35 | 117.25 |
| ar.letter.fa | ف | 118.90 | 120.85 |
| ar.letter.qaf | ق | 123.15 | 126.00 |
| ar.letter.kaf | ك | 129.20 | 131.60 |
| ar.letter.lam | ل | 134.05 | 137.50 |
| ar.letter.mim | م | 140.50 | 144.80 |
| ar.letter.nun | ن | 147.05 | 150.80 |
| ar.letter.waw | و | 152.15 | 155.45 |
| ar.letter.ha | ه | 157.20 | 158.80 |
| ar.letter.hamza | ء | 160.20 | 161.80 |
| ar.letter.ya | ي | 163.60 | 165.10 |
| ar.letter.ya-barree | ے | 166.65 | 168.15 |

## Page 20 — hamza seats (2026-12-20)

ؤ أ ئ are the last three items of `recordings/p020.wav` (supplied 2026-12-20), cut the same way. Reciter
not recorded yet; `approved_by` is empty.

| audio ID | text | page | take | start (s) | end (s) |
|---|---|---|---|---|---|
| ar.letter.b8ff4bd5 | ؤ | 20 | `new-re-record/10j2.wav` (re-recorded 2026-12-22) | 1.15 | 2.90 |
| ar.letter.5326c036 | أ | 20 | `new-re-record/10j2.wav` (re-recorded 2026-12-22) | 3.60 | 5.55 |
| ar.letter.46e5a9a9 | ئ | 20 | `new-re-record/10j2.wav` (re-recorded 2026-12-22) | 6.45 | 8.30 |
