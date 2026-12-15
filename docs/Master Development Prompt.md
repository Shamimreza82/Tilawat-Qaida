# Project: Tilawat Qaida – Interactive Islamic Learning App

Act as a Senior Mobile App Architect, Senior React Native Developer, UI/UX Designer, and Digital Quran Learning Product Engineer.

Your task is to design and develop a complete, production-ready Android mobile application named **Tilawat Qaida**.

This is an educational Islamic application that digitizes the complete physical Tilawat Qaida book and helps beginners learn correct Arabic pronunciation and Quran reading independently.

This is NOT a simple PDF viewer. It must be a fully interactive, audio-enabled learning application.

---

## 1. Project Reference Materials

Carefully inspect all attached project files before starting development:

1. `Tilawat_Qaida_Compared_and_Corrected.docx`
   - Contains the editable version of the Tilawat Qaida book.
   - Use it to understand lesson structure, Arabic letters, exercises, rules, and Bengali explanations.

2. Original PDF file
   - Use it as the primary visual reference for the original book pages.
   - Verify Arabic text, page layout, symbols, and page numbering against the editable document.

3. `Instraction-this-app.txt`
   - Contains the client's original requirements.
   - Follow these requirements carefully.

4. `Referance-app.txt`
   - Contains a reference Quran application link.
   - Study its relevant reading experience, navigation, and interaction patterns.
   - Use it as inspiration, not as a template to copy.

Important:
- The original book is the source of truth.
- Do not invent, rewrite, omit, or automatically correct any Arabic or Bengali educational content.
- If the PDF and DOCX differ, flag the difference for human verification.
- The editable document contains unresolved scan details. Do not silently assume those details are correct.
- Preserve the original book's lesson order and page numbering.
- Have Arabic pronunciation and Tajweed-related content reviewed by a qualified Quran teacher or Qari.

---

## 2. Core Product Requirements

The application must allow a learner to learn the complete book without requiring another person to explain every lesson.

The core learning experience:

**Listen → Understand → Read → Practice**

### A. Complete Digital Book

- Digitize the complete book page by page.
- Include all available lessons, examples, exercises, Arabic letters, and educational rules.
- Create a complete table of contents.
- Users can open any lesson or page directly.
- Maintain original page numbering and lesson order.
- Preserve the original visual layout as closely as practical.
- Support smooth vertical page navigation.
- Include previous-page and next-page navigation.
- Allow zooming for Arabic text readability.
- Provide a clear page indicator.

Do not simply embed the PDF and call the project complete.

Every page must have structured digital content and interactive elements.

### B. Page-Based Bengali Audio Explanation

When a learner opens a page:

- Provide a Bengali audio explanation for that specific page.
- Display a clear Play/Pause control.
- Allow replay and seek controls.
- Allow the learner to replay the explanation as many times as needed.
- Show audio playback progress.
- Provide an option to replay the explanation.
- Do not automatically interrupt another audio unexpectedly.

The explanation must follow the actual educational content of that page.

Do not generate fake or placeholder explanations and mark them as completed.

### C. Interactive Arabic Letter Pronunciation

This is one of the most important features.

Every relevant Arabic letter and learning example must be interactive.

When the learner taps an Arabic letter:

1. Play its correct Arabic pronunciation.
2. Show a visual tap/active state.
3. Allow repeated taps to replay the pronunciation.
4. Ensure a new tap behaves consistently if another audio is already playing.
5. Support the correct pronunciation of letters with their Harakat where applicable.

The interactive system should support:

- Individual Arabic letters.
- Letters with Fatha (Zabar).
- Letters with Kasra (Zer).
- Letters with Damma (Pesh).
- Sukoon/Jazm.
- Letter combinations.
- Makharij practice.
- Other examples and exercises in the book.

Do not use generic text-to-speech as a replacement for authentic Arabic pronunciation recordings.

Pronunciation audio must be recorded or approved by a qualified Arabic/Quran pronunciation teacher.

### D. Interactive Exercises

Where the original book contains exercises:

- Digitize the exercises.
- Make relevant Arabic letters and examples tappable.
- Let users listen and practice.
- Provide simple practice interactions where appropriate.
- Preserve the original educational objective.
- Do not introduce new religious or Tajweed rules that are not supported by the book.

---

## 3. App Screens and Navigation

Build a clean, beginner-friendly mobile application.

### Required screens

1. Splash Screen
2. Home Screen
3. Table of Contents
4. Lesson List
5. Digital Book Reader
6. Interactive Practice Screen
7. Audio Player
8. Bookmarks / Saved Pages
9. Learning Progress
10. Settings / About

### Home Screen

Include:

- App logo and name.
- Continue Learning.
- Table of Contents.
- Browse Lessons.
- Practice.
- Learning progress.
- Last opened page.

### Table of Contents

- Display the complete lesson list.
- Show lesson names and page numbers.
- Clicking a lesson opens the correct page.
- Keep the order consistent with the original book.

### Reader Screen

This is the primary screen of the application.

It should include:

- Original book page layout.
- Interactive Arabic text.
- Bengali explanation audio.
- Audio playback controls.
- Previous and next page.
- Page number.
- Zoom support.
- Bookmark option.

The reader must feel like reading a real Quran or Qaida book, while providing interactive learning functionality.

---

## 4. UI/UX Design Requirements

Create a premium, elegant Islamic educational interface.

Design direction:

- Clean and minimal Islamic visual identity.
- Comfortable reading experience.
- Excellent Arabic typography.
- Proper RTL support for Arabic.
- Proper Bengali typography.
- Warm, calm, educational color palette.
- Clear and accessible buttons.
- Large touch targets for children and beginners.
- Avoid unnecessary animations and visual distractions.

Arabic text must be rendered correctly.

Use an appropriate Arabic/Quranic font that supports the required Arabic characters, Harakat, and Quranic marks.

Do not use ordinary system fonts if they cause incorrect Arabic rendering.

Prioritize reading clarity over decorative design.

---

## 5. Recommended Technology Stack

Use:

- React Native
- Expo
- TypeScript
- Expo Router
- React Native Reanimated where necessary
- A suitable audio playback library
- SQLite for local structured data
- Local asset storage for audio files and book pages

Android is the first target platform.

Keep the architecture ready for future iOS support.

Prefer an offline-first architecture.

The core reading, lesson navigation, pronunciation audio, and Bengali explanations should work without an internet connection once the required content is installed.

Do not introduce a backend unless it is genuinely required.

Keep the application architecture modular, maintainable, and scalable.

---

## 6. Content and Audio Data Architecture

Do not hardcode the complete book content directly inside UI components.

Create a structured content system.

Suggested structure:

```text
src/
  app/
  components/
    reader/
    audio/
    arabic/
    navigation/
    practice/
  features/
    lessons/
    book-reader/
    pronunciation/
    progress/
    bookmarks/
  database/
  services/
  hooks/
  types/
  constants/

assets/
  book-pages/
  audio/
    explanations/
    letters/
    harakat/
    makharij/
    exercises/
  fonts/
```

Use structured data for each page.

Example conceptual data model:

```ts
type BookPage = {
  id: string;
  pageNumber: number;
  lessonId: string;
  title: string;
  pageImage?: string;
  explanationAudio?: string;
  elements: BookElement[];
};

type BookElement = {
  id: string;
  type: "letter" | "word" | "example" | "rule" | "exercise";
  arabicText?: string;
  bengaliText?: string;
  pronunciationAudio?: string;
  position?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
};
```

Adapt this model based on the actual book.

For the original page layout, use a suitable rendering approach such as page images with accurately positioned transparent interaction areas, or structured Arabic layouts.

Every interactive area must map to the correct audio file.

Use stable IDs for content and audio references.

Never associate audio with letters using unreliable array indexes.

---

## 7. Audio Management

Create a reusable audio service.

It should support:

- Play
- Pause
- Resume
- Stop
- Replay
- Playback status
- Audio completion events
- Safe switching between audio clips

Use separate audio assets for:

1. Bengali page explanations.
2. Arabic letter pronunciation.
3. Harakat pronunciation.
4. Letter combinations.
5. Makharij examples.
6. Exercise examples.

Audio requirements:

- Clear recordings.
- Consistent volume.
- Correct pronunciation.
- No unnecessary background music.
- Offline playback.
- Efficient loading and memory management.

If an audio recording is not available, show a clearly identifiable pending state. Never play an unrelated recording as a fallback.

---

## 8. Progress and Bookmarks

Implement local learning progress.

Track:

- Last opened page.
- Completed lessons.
- Bookmarked pages.
- Recently opened pages.
- Practice activity where applicable.

Allow the learner to continue from the last visited page.

Do not require user registration for basic learning.

---

## 9. Performance and Quality

The application must:

- Run smoothly on budget Android devices.
- Load book pages efficiently.
- Avoid loading all audio files into memory.
- Use lazy loading where appropriate.
- Handle missing audio assets gracefully.
- Support offline operation.
- Avoid crashes during rapid repeated audio taps.
- Handle Android app background/foreground audio behavior correctly.
- Maintain correct Arabic text rendering across devices.

---

## 10. Development Workflow

Do not start by generating the entire application blindly.

Follow this workflow:

### Phase 1: Source Analysis

- Inspect all attached files.
- Determine the actual number of book pages.
- Extract lesson names and page numbers.
- Identify all Arabic letters, rules, examples, and exercises.
- Compare the DOCX against the original PDF.
- Identify content that needs human verification.
- Prepare a complete content inventory.

Deliver:
- `docs/BOOK_CONTENT_INVENTORY.md`
- `docs/PAGE_MAPPING.md`
- `docs/AUDIO_REQUIREMENTS.md`
- `docs/UNRESOLVED_CONTENT.md`

### Phase 2: Architecture and UI Planning

- Define application architecture.
- Define page rendering strategy.
- Define interaction mapping.
- Define audio asset naming conventions.
- Define database schema.
- Create screen navigation flow.

Deliver:
- `docs/APP_ARCHITECTURE.md`
- `docs/CONTENT_SCHEMA.md`
- `docs/DEVELOPMENT_PLAN.md`

### Phase 3: UI Implementation

Build the main screens and reusable components.

Prioritize:
- Home screen.
- Table of contents.
- Book reader.
- Arabic interactive elements.
- Audio player.

Use real book content for the first implemented pages.

### Phase 4: Audio and Interaction

- Implement the audio service.
- Connect Arabic letters to pronunciation recordings.
- Connect pages to Bengali explanation recordings.
- Implement repeated tap playback.
- Verify audio switching and playback behavior.

### Phase 5: Full Book Digitization

Digitize every page.

Maintain a checklist so no page, lesson, example, or exercise is accidentally omitted.

Do not mark a page complete until its content and interaction mapping have been verified.

### Phase 6: Testing

Test:

- All page navigation.
- Table of contents links.
- Arabic text rendering.
- Repeated letter taps.
- Correct audio mapping.
- Bengali explanation playback.
- Offline playback.
- Bookmarks.
- Progress tracking.
- Android background/foreground behavior.
- Performance on low-end devices.

### Phase 7: Production Readiness

- Remove placeholder data.
- Remove fake audio behavior.
- Validate all content mappings.
- Prepare Android production build.
- Document how to add or replace book pages and audio recordings.

---

## 11. Important Development Rules

1. Never treat this project as a PDF viewer only.
2. Never fabricate Arabic content or pronunciation.
3. Never silently modify the original book's educational material.
4. Never mark placeholder audio as completed.
5. Never create fake interactions that do not actually work.
6. Keep content, UI, and audio assets separate.
7. Use TypeScript properly.
8. Use reusable components and feature-based architecture.
9. Keep the app offline-first.
10. Prioritize educational accuracy and usability.
11. Do not skip any page.
12. Keep the original page sequence and lesson structure.
13. Ask for clarification when source content is unclear instead of guessing.

---

## 12. Definition of Done

The application is not complete merely because the UI looks good.

The project is considered complete when:

- The complete book is digitized.
- The table of contents works.
- Every page can be opened.
- Page-specific Bengali explanations are available and playable.
- Arabic letters and relevant examples are interactive.
- Correct pronunciation audio plays on every tap.
- Audio can be replayed repeatedly.
- Exercises are accessible.
- Learning progress and bookmarks work.
- Core features work offline.
- The Android app has been tested on real devices.
- Unverified content and missing recordings are clearly documented.

Start by analyzing the attached source files and producing the content inventory and development plan.

Do not skip the analysis phase and do not claim that the full book is digitized before verifying every page.