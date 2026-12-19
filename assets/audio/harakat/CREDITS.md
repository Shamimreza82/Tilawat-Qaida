# Harakat clip credits

The 84 harakat clips `ar__harakat__*.m4a` (printed pages 9–10: the 28 letters with zabar, zer and pesh)
are cut from `../lectures/lecture__lesson-02.m4a`: **Qamar Apps**, *Noorani Qaida – Indian Edition,
Lesson 03* ("تختی نمبر ۳ — حرکات"). The source and its permission are recorded in
`../lectures/CREDITS.md`. The app owner asked for these cuts on 2026-12-19. That permission was given for
the full lecture, so confirm with the channel owner that it also covers per-item clips.

- Each clip is the full spelling of one cell: letter name, haraka name, sound (e.g. بَ → "با زبر بَ"),
  the method page 9 itself teaches. The app owner chose this on 2026-12-19.
- These audio IDs are shared: the same clips also play on pages 11–15, 24 and 28 wherever the
  syllable appears.
- The recitation comes from a different book (Noorani Qaida, Indian edition), in its own reading style.
  `approved_by` stays empty until the Qari/proofreader listens to every clip.
- `ar.harakat.sad.damma` (صُ) and `ar.harakat.dad.damma` (ضُ): in the source the صُ sound runs straight
  into the name ضاد, so the two are split at the quietest point between them (725.26 s). The app owner
  checked both by ear and approved the import on 2026-12-19. `ar.harakat.alif.sukun` (اْ) is not in this
  recording.
- Cut points: the ElevenLabs Scribe transcript (word timestamps) locates each cell; the loudness of the
  source then finds its three speech bursts (letter name, haraka name, sound). Every clip contains all
  three bursts whole. It starts at the quietest point of the pause before the name (at most 0.30 s
  before it) and ends at the quietest point of the pause after the sound, keeping at least 0.10 s and at
  most 0.45 s of tail, so the pronunciation is never cut short. Re-cut on 2026-12-19 after the first cut
  clipped the end or start of 18 clips. Re-cut with ffmpeg from `docs/audio/audio-file/audio (3).mp3`,
  then convert with `npm run audio:import`.

| audio ID | text | start (s) | end (s) |
|---|---|---|---|
| ar.harakat.alif.fatha | اَ | 28.84 | 31.95 |
| ar.harakat.ba.fatha | بَ | 31.94 | 34.94 |
| ar.harakat.ta.fatha | تَ | 34.93 | 37.96 |
| ar.harakat.tha.fatha | ثَ | 37.95 | 41.91 |
| ar.harakat.jim.fatha | جَ | 41.90 | 45.84 |
| ar.harakat.hha.fatha | حَ | 45.86 | 49.24 |
| ar.harakat.kha.fatha | خَ | 49.23 | 52.50 |
| ar.harakat.dal.fatha | دَ | 52.60 | 56.23 |
| ar.harakat.dhal.fatha | ذَ | 56.84 | 60.70 |
| ar.harakat.ra.fatha | رَ | 60.69 | 64.47 |
| ar.harakat.zay.fatha | زَ | 64.46 | 69.32 |
| ar.harakat.sin.fatha | سَ | 69.31 | 73.46 |
| ar.harakat.shin.fatha | شَ | 73.45 | 77.16 |
| ar.harakat.sad.fatha | صَ | 77.26 | 80.75 |
| ar.harakat.dad.fatha | ضَ | 80.74 | 84.64 |
| ar.harakat.tta.fatha | طَ | 84.71 | 87.90 |
| ar.harakat.zza.fatha | ظَ | 88.14 | 91.65 |
| ar.harakat.ain.fatha | عَ | 91.68 | 95.63 |
| ar.harakat.ghain.fatha | غَ | 95.62 | 99.25 |
| ar.harakat.fa.fatha | فَ | 99.27 | 102.77 |
| ar.harakat.qaf.fatha | قَ | 102.76 | 106.20 |
| ar.harakat.kaf.fatha | كَ | 106.19 | 109.57 |
| ar.harakat.lam.fatha | لَ | 109.56 | 113.13 |
| ar.harakat.mim.fatha | مَ | 113.13 | 116.41 |
| ar.harakat.nun.fatha | نَ | 116.93 | 120.42 |
| ar.harakat.waw.fatha | وَ | 120.41 | 123.63 |
| ar.harakat.ha.fatha | هَ | 123.71 | 126.65 |
| ar.harakat.ya.fatha | يَ | 129.79 | 132.72 |
| ar.harakat.alif.kasra | اِ | 287.80 | 290.79 |
| ar.harakat.ba.kasra | بِ | 290.78 | 294.23 |
| ar.harakat.ta.kasra | تِ | 294.22 | 297.49 |
| ar.harakat.tha.kasra | ثِ | 297.48 | 300.85 |
| ar.harakat.jim.kasra | جِ | 301.00 | 304.98 |
| ar.harakat.hha.kasra | حِ | 304.97 | 309.04 |
| ar.harakat.kha.kasra | خِ | 309.03 | 312.71 |
| ar.harakat.dal.kasra | دِ | 312.72 | 316.88 |
| ar.harakat.dhal.kasra | ذِ | 317.33 | 321.59 |
| ar.harakat.ra.kasra | رِ | 321.58 | 324.85 |
| ar.harakat.zay.kasra | زِ | 324.84 | 328.50 |
| ar.harakat.sin.kasra | سِ | 328.49 | 332.17 |
| ar.harakat.shin.kasra | شِ | 332.23 | 336.13 |
| ar.harakat.sad.kasra | صِ | 336.16 | 339.67 |
| ar.harakat.dad.kasra | ضِ | 339.68 | 343.33 |
| ar.harakat.tta.kasra | طِ | 343.32 | 346.29 |
| ar.harakat.zza.kasra | ظِ | 346.78 | 350.31 |
| ar.harakat.ain.kasra | عِ | 350.30 | 354.00 |
| ar.harakat.ghain.kasra | غِ | 353.99 | 357.57 |
| ar.harakat.fa.kasra | فِ | 357.56 | 361.12 |
| ar.harakat.qaf.kasra | قِ | 361.11 | 365.13 |
| ar.harakat.kaf.kasra | كِ | 365.12 | 368.36 |
| ar.harakat.lam.kasra | لِ | 368.35 | 371.95 |
| ar.harakat.mim.kasra | مِ | 371.94 | 375.53 |
| ar.harakat.nun.kasra | نِ | 375.98 | 379.58 |
| ar.harakat.waw.kasra | وِ | 379.57 | 382.95 |
| ar.harakat.ha.kasra | هِ | 382.94 | 386.84 |
| ar.harakat.ya.kasra | يِ | 389.75 | 392.64 |
| ar.harakat.alif.damma | اُ | 677.67 | 680.50 |
| ar.harakat.ba.damma | بُ | 680.49 | 683.38 |
| ar.harakat.ta.damma | تُ | 683.37 | 686.21 |
| ar.harakat.tha.damma | ثُ | 686.31 | 689.64 |
| ar.harakat.jim.damma | جُ | 689.63 | 693.11 |
| ar.harakat.hha.damma | حُ | 693.10 | 696.38 |
| ar.harakat.kha.damma | خُ | 696.37 | 700.05 |
| ar.harakat.dal.damma | دُ | 700.04 | 703.46 |
| ar.harakat.dhal.damma | ذُ | 703.90 | 707.41 |
| ar.harakat.ra.damma | رُ | 707.40 | 710.98 |
| ar.harakat.zay.damma | زُ | 711.21 | 714.85 |
| ar.harakat.sin.damma | سُ | 714.84 | 718.39 |
| ar.harakat.shin.damma | شُ | 718.38 | 722.05 |
| ar.harakat.sad.damma | صُ | 722.04 | 725.27 |
| ar.harakat.dad.damma | ضُ | 725.26 | 728.85 |
| ar.harakat.tta.damma | طُ | 728.84 | 732.48 |
| ar.harakat.zza.damma | ظُ | 732.74 | 736.25 |
| ar.harakat.ain.damma | عُ | 736.28 | 739.77 |
| ar.harakat.ghain.damma | غُ | 739.76 | 743.42 |
| ar.harakat.fa.damma | فُ | 743.41 | 746.89 |
| ar.harakat.qaf.damma | قُ | 746.88 | 750.15 |
| ar.harakat.kaf.damma | كُ | 750.14 | 753.32 |
| ar.harakat.lam.damma | لُ | 753.31 | 756.79 |
| ar.harakat.mim.damma | مُ | 756.78 | 760.30 |
| ar.harakat.nun.damma | نُ | 760.61 | 764.10 |
| ar.harakat.waw.damma | وُ | 764.09 | 767.32 |
| ar.harakat.ha.damma | هُ | 767.31 | 770.38 |
| ar.harakat.ya.damma | يُ | 773.25 | 776.43 |

## Page 23 — بٰ (from Noorani Qaida lesson 06)

`ar.harakat.dc876166` (بٰ, khara zabar) is cut from `docs/audio/audio-file/audio (6).mp3`, Qamar Apps
*Noorani Qaida – Indian Edition, Lesson 06*, 8.77–10.90 s: "با کھڑا زبر بٰ". Same method and caveats as
above; see `../makharij/CREDITS.md` for the other clips from that recording.

## Page 37 — tanween (from Noorani Qaida lesson 07)

The 56 do-zer and do-pesh clips of page 37 (e.g. بٍ, بٌ; IDs `ar.harakat.<hash>`) are cut from the
lesson 09 lecture. Their source, method and cut times are listed with the do-zabar clips in
`../makharij/CREDITS.md` ("Page 37 — tanween table"). مٌ and نٌ were approved by ear by the app owner on 2026-12-19.
