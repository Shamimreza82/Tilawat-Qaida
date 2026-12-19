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
| 5 | আরবী ২৯ হরফ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 3 | draft |
| 6 | প্রথম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 7 | প্রথম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 8 | প্রথম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 9 | দ্বিতীয় পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 10 | দ্বিতীয় পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 11 | তৃতীয় পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 12 | তৃতীয় পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 13 | তৃতীয় পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 14 | তৃতীয় পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 15 | তৃতীয় পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 16 | তৃতীয় পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 17 | চতুর্থ পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 18 | চতুর্থ পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 19 | চতুর্থ পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 20 | চতুর্থ পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 3 | draft |
| 21 | চতুর্থ পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 22 | পঞ্চম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 23 | পঞ্চম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 24 | পঞ্চম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 25 | পঞ্চম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 26 | ষষ্ঠ পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 27 | ষষ্ঠ পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 28 | সপ্তম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 29 | সপ্তম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 30 | সপ্তম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 31 | সপ্তম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 32 | অষ্টম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 33 | অষ্টম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 34 | অষ্টম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 35 | অষ্টম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 36 | অষ্টম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 37 | অষ্টম পাঠ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 38 | নবম পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 39 | নবম পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 40 | নবম পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 41 | নবম পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 42 | দশম পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 43 | দশম পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 0 | draft |
| 44 | একাদশ পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 45 | একাদশ পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 46 | একাদশ পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 47 | একাদশ পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 48 | একাদশ পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 49 | একাদশ পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 50 | সালাতের দু‘আসমূহ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 1 | draft |
| 51 | সালাতের দু‘আসমূহ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 52 | দ্বাদশ পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 53 | দ্বাদশ পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 2 | draft |
| 54 | দ্বাদশ পাঠ | ✅ | ✅ | ✅ | ✅ | ⬜ | ⬜ | ⬜ | ⬜ | 3 | draft |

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
