# Claude Code Tooling — Setup Guide

> Written 2026-12-15, based on the project's state that day. Nothing below has been installed yet;
> each step needs your approval. The stack in `APP_ARCHITECTURE.md` does not change.

## 0. Where the project stands
| Item | State |
|---|---|
| Expo app | **Not scaffolded yet**: no `package.json` and no `src/` (Phase 3, step 1) |
| Content | 50 WebP scans (p005–p054), `lessons.json`, DOCX extraction, 1,732 Arabic + 50 explanation clips listed |
| Scripts | Python extraction (`scripts/extract/`). The TS validator and registry builder are planned |
| Git | **Not a git repository** |
| Machine | Node 24, npm 11, Git, Python 3.14 ✅. **Missing:** Android SDK/emulator, `adb`, JDK, `ffmpeg` |
| Claude Code | 20 plugins enabled globally; about half have nothing to do with this app |

---

## 1. Recommended Claude Code plugins

### Install (2)
| Plugin | Publisher | What it does | How it helps this project |
|---|---|---|---|
| **`expo`** | Expo team (official marketplace) | Expo skills for Expo Router, SDK upgrades, dev clients, EAS Build/Submit, CI workflows | Keeps code on current Expo patterns (typed routes, `expo-audio` instead of the old `expo-av`, `expo-sqlite`). Guides the Phase 7 Android AAB release through EAS |
| **`typescript-lsp`** | Anthropic (official marketplace) | Connects Claude to the TypeScript language server for go-to-definition, find-references and live type errors | The content model (`Section`, `Element`, `audioId`) is `strict` TS across about 50 page files. Claude sees type errors right after each edit instead of waiting for `tsc` |

```bash
claude plugin install expo@claude-plugins-official
claude plugin install typescript-lsp@claude-plugins-official
npm install -g typescript-language-server typescript   # binary needed by typescript-lsp
```

### Already installed and useful here (keep)
| Plugin | Use in this project |
|---|---|
| `context7` | Current docs for `expo-audio`, `expo-sqlite`, `expo-image`, Reanimated and Expo Router. These APIs change between SDKs |
| `superpowers` | TDD for the `AudioService` state machine (re-tap, switching, stale tokens, background pause), plus plan and verify workflows |
| `feature-dev` / `code-review` / `code-simplifier` | Building screens and reviewing changes to each page |
| `frontend-design` | Visual direction for Home, Reader and Practice |
| `claude-md-management` | Creating and maintaining the project `CLAUDE.md` (see §4) |
| `skill-creator` | Building the `curate-page` project skill (see §4) |
| `ffmpeg-llm` skills | Writing the WAV → AAC conversion and loudness commands (needs `ffmpeg`, §3) |

### Turn off for this project only (optional, reduces noise)
`render`, `vercel`, `prisma`, `liquid-skills`, `remotion`, `playground`, `firecrawl`, `playwright`,
`chrome-devtools-mcp`, `notion`. There is no backend, web deploy, database server, Shopify, video or
browser target here. You can disable them in a project-level `.claude/settings.json`
(`"enabledPlugins": { "vercel@anthropic-plugin-directory": false, … }`), so other projects keep them.

### Considered and not recommended
- **Third-party Android/ADB MCP servers** (such as mobile-mcp): not official. Expo MCP (below) covers screenshots and taps.
- **`pyright-lsp`**: the Python scripts are small, finished extraction tools, so it adds little.
- **Playwright / Chrome DevTools**: these drive web browsers, and this is an Android app.

---

## 2. MCP server

### Expo MCP Server (official): recommended once the app runs
| | |
|---|---|
| What | Expo's hosted MCP (`https://mcp.expo.dev/mcp`): Expo docs search and EAS info. With the `expo-mcp` dev package (SDK 54+), it also gets **local capabilities**: take screenshots, tap views, find elements by `testID`, open React Native DevTools, and generate the Expo Router sitemap |
| Why | Claude can open the Reader on the emulator, tap an Arabic letter and check the screenshot. Arabic shaping, harakat placement and the "pending audio" badge need visual checks that unit tests cannot do |
| Needs | An Expo account. Usage counts against your Expo plan, so check plan limits before relying on it |

```bash
claude mcp add --transport http expo https://mcp.expo.dev/mcp   # then run /mcp to sign in
# after the app is scaffolded:
npx expo install expo-mcp --dev
npx expo whoami || npx expo login
EXPO_UNSTABLE_MCP_SERVER=1 npx expo start
```

### GitHub MCP: fix it, don't add it
The installed `github` plugin is failing with **HTTP 401 (token rejected)**. Once the repo is on
GitHub, refresh the token so Claude can open the planned "one PR per page" pull requests.

---

## 3. Development tools (outside Claude Code)
| Tool | Why it's needed | Install (Windows) |
|---|---|---|
| **Android Studio** (SDK, emulator, `adb`, bundled JDK 17) | Run and debug the Android app; required for Expo MCP local capabilities and development builds | `winget install Google.AndroidStudio`, then set `ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk` and add `platform-tools` to PATH |
| **A real low-end Android phone** | `DEVELOPMENT_PLAN.md` asks for a device check of every page (Arabic rendering of U+06CC/0649/0670/0657/06E2, audio, performance) | Expo Go or a dev build over USB/Wi-Fi |
| **FFmpeg** | The audio pipeline: WAV → AAC `.m4a`, mono, 64 kbps, normalized to about −16 LUFS / −1 dBTP (`AUDIO_REQUIREMENTS.md §2`) | `winget install Gyan.FFmpeg` |
| **EAS CLI** | Android AAB builds and Play Store submission (Phase 7) | `npx eas-cli@latest …` (no global install needed) |
| **Git** (initialize the repo) | The project has no version control yet; the plan expects reviewable per-page changes | `git init` (installed already; just not initialized) |

No extra font tooling is needed. Bundle an OFL-licensed Arabic font with full harakat and Quranic-mark
coverage through `expo-font`, as the architecture already specifies.

---

## 4. Project-specific setup (after scaffolding, with approval)
These are small, local files. They give the most value for the 45 pages still to curate.

1. **`CLAUDE.md`** at the project root, containing the non-negotiable rules: copy text verbatim from
   `pages.json`; never "correct" Arabic or Bengali; no TTS and no substitute audio; never mark a page
   verified; book content is read-only and SQLite stores only user state; no `letterSpacing` on Arabic;
   and `npm run content:validate` must pass.
2. **Project skill `curate-page`** (`.claude/skills/curate-page/SKILL.md`, built with `skill-creator`):
   one repeatable workflow for "curate page NNN". It reads `content/_extracted/pages.json`, compares with
   `assets/book-pages/pNNN.webp`, writes `content/pages/pNNN.ts`, logs doubts in `UNRESOLVED_CONTENT.md`,
   runs the validator and updates the checklist in `DEVELOPMENT_PLAN.md`.
3. **Hook** (`.claude/settings.json`, PostToolUse on edits to `content/**`): runs
   `npm run content:validate`, so a bad `audioId` or schema error shows up as soon as it is written.

---

## 5. Suggested order
1. `git init` → install Android Studio and FFmpeg.
2. Install the `expo` and `typescript-lsp` plugins (and the `typescript-language-server` binary).
3. Optionally disable the unrelated plugins for this project.
4. Scaffold the Expo app (Phase 3, step 1).
5. Add Expo MCP and `expo-mcp`, then `CLAUDE.md`, then the `curate-page` skill and the validation hook.
