# Development Plan — As Sirat Tilawat Qaida

## Phases
| Phase | Deliverables | Status |
|---|---|---|
| 1. Source analysis | `BOOK_CONTENT_INVENTORY.md`, `PAGE_MAPPING.md`, `AUDIO_REQUIREMENTS.md`, `UNRESOLVED_CONTENT.md`, extraction scripts, page scans | Done (2026-12-15) |
| 2. Architecture | `APP_ARCHITECTURE.md`, `CONTENT_SCHEMA.md`, this plan | Done (2026-12-15) |
| 3. UI implementation | Expo app: all 10 screens, reader, Arabic tappables, explanation player, SQLite state; pages 5–10 curated | Done (2026-12-15); device check pending |
| 4. Audio & interaction | Real recordings dropped in; registry generated; on-device verification of switching and re-tapping | Import tooling done 2026-12-15 (`npm run audio:import` + tests); still waiting for real recordings and on-device check |
| 5. Full digitization | Curate pages 11–54 (one PR per page or lesson); keep this checklist current | All pages 11–54 curated (draft) 2026-12-15; awaiting Qari proofreading and recordings |
| 6. Testing | Navigation, TOC links, rendering, audio mapping, offline, background, low-end device | Not started |
| 7. Production | Remove draft markers on verified pages, Android AAB via EAS, content/audio maintenance guide | Not started |

## Rules for every page (from the master prompt)
- Copy text **verbatim** from `content/_extracted/pages.json`, and compare it with the scan (`assets/book-pages/pNNN.webp`).
- Do not "correct" Arabic or Bengali. Log every doubt in `UNRESOLVED_CONTENT.md` and reference its ID in the page's `unresolved`.
- A page is **never** marked verified by a developer. Only the Qari/proofreader columns can do that.
- `npm run content:validate` must pass before a page is merged.

## Definition of done per page
| Column | Meaning |
|---|---|
| Extracted | Text boxes and scan present (automatic) |
| Structured | `content/pages/pNNN.ts` written with sections/grids/tables matching the printed layout |
| Tappable | Every Arabic letter/example on the page is an `Element` with an `audioId` |
| Text verified | Proofreader compared every Bengali and Arabic character against the book |
| Arabic audio | Every Arabic clip on the page recorded and approved by the Qari |
| Explanation | Bengali page explanation recorded and approved |
| Device check | Rendering and audio checked on a real Android phone |

## Per-page checklist
| Page | Lesson | Extracted | Structured | Tappable | Text verified | Arabic audio | Explanation | Device check | Open DOCX issues | App status |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 (`p005`) | আরবী ২৯ হরফ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 3 | draft |
| 2 (`p006`) | প্রথম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 3 (`p007`) | প্রথম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 4 (`p008`) | প্রথম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 5 (`p009`) | দ্বিতীয় পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 6 (`p010`) | দ্বিতীয় পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 7 (`p017`) | তৃতীয় পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 8 (`p018`) | তৃতীয় পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 9 (`p019`) | তৃতীয় পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 10 (`p020`) | তৃতীয় পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 3 | draft |
| 11 (`p021`) | তৃতীয় পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 12 (`p011`) | চতুর্থ পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 13 (`p012`) | চতুর্থ পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 14 (`p013`) | চতুর্থ পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 15 (`p014`) | চতুর্থ পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 16 (`p015`) | চতুর্থ পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 17 (`p016`) | চতুর্থ পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 18 (`p022`) | পঞ্চম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 19 (`p023`) | পঞ্চম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 20 (`p024`) | পঞ্চম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 21 (`p025`) | পঞ্চম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 22 (`p026`) | ষষ্ঠ পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 23 (`p027`) | ষষ্ঠ পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 24 (`p028`) | সপ্তম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 25 (`p029`) | সপ্তম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 26 (`p030`) | সপ্তম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 27 (`p031`) | সপ্তম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 28 (`p032`) | অষ্টম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 29 (`p033`) | অষ্টম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 30 (`p034`) | অষ্টম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 31 (`p035`) | অষ্টম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 32 (`p036`) | অষ্টম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 33 (`p037`) | অষ্টম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 34 (`p038`) | নবম পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 35 (`p039`) | নবম পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 36 (`p040`) | নবম পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 37 (`p041`) | নবম পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 38 (`p042`) | দশম পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 39 (`p043`) | দশম পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 40 (`p044`) | একাদশ পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 41 (`p045`) | একাদশ পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 42 (`p046`) | একাদশ পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 43 (`p047`) | একাদশ পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 44 (`p048`) | একাদশ পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 45 (`p049`) | একাদশ পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 46 (`p050`) | সালাতের দু‘আসমূহ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 47 (`p051`) | সালাতের দু‘আসমূহ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 48 (`p052`) | দ্বাদশ পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 49 (`p053`) | দ্বাদশ পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 50 (`p054`) | দ্বাদশ পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 3 | draft |

## Phase 3 build order
1. Scaffold Expo (TypeScript, Expo Router) → fonts, theme, SQLite schema.
2. Content layer: types, `audioId` (shared algorithm), `src/services/content/pages.ts`, generated scan/audio registries, validator.
3. `AudioService` + Jest tests (re-tap, switching, stale loads, pending, background).
4. Components: `ArabicTappable`, section renderers, `ExplanationPlayer`, page header/indicator.
5. Screens: Home, Contents, Lessons, Reader, Practice, Bookmarks, Progress, Settings/About, Splash.
6. Curate pages 5–10.
7. Verify: `tsc`, lint, Jest, validator, run on an Android emulator.

Status 2026-12-15: steps 1–6 done; `tsc`, `expo lint`, Jest (23 tests), `content:validate`, `expo-doctor`
and an Android Metro export all pass. No Android SDK on the dev machine, so the on-device run is done in Expo Go.

## Open dependencies on the client
- Qari / teacher to record Arabic clips and approve pronunciation (see `AUDIO_REQUIREMENTS.md`).
- Bengali explanation scripts and recordings for each page.
- Answers to questions Q-001…Q-006 and the U-items in `UNRESOLVED_CONTENT.md`.
- Front pages 1–4, if they are to be included.
- App icon/branding assets (a neutral placeholder logo is used until supplied).
