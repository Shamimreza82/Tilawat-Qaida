"""Generate the Phase-1 analysis documents from the extracted DOCX data.

Usage:
    python scripts/extract/build_docs.py

Reads:  content/_extracted/pages.json, content/_extracted/comments.json, content/lessons.json
Writes: docs/PAGE_MAPPING.md
        docs/BOOK_CONTENT_INVENTORY.md
        docs/UNRESOLVED_CONTENT.md
        docs/AUDIO_REQUIREMENTS.md
        docs/audio/arabic-recording-list.csv
        docs/audio/explanation-recording-list.csv

Every generated file says it is generated. Re-run after re-extracting; do not hand-edit
the generated tables (hand-written sections live in the templates below).
"""

from __future__ import annotations

import csv
import hashlib
import json
import re
import unicodedata
from collections import Counter, OrderedDict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
EXTRACTED = ROOT / "content" / "_extracted"
DOCS = ROOT / "docs"

BN_DIGITS = str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯")

# Arabic letters (base glyphs) and the marks that sit on them.
MARKS = set(chr(c) for c in list(range(0x064B, 0x0660)) + [0x0670] + list(range(0x06D6, 0x06EE)))
TATWEEL = "ـ"
SEPARATORS_RE = re.compile(r"\s*[○◆•▪■۝]\s*")
DIGITS_AR_RE = re.compile(r"[٠-٩]+")

LETTER_IDS = OrderedDict([
    ("ا", "alif"), ("ب", "ba"), ("ت", "ta"), ("ث", "tha"), ("ج", "jim"), ("ح", "hha"),
    ("خ", "kha"), ("د", "dal"), ("ذ", "dhal"), ("ر", "ra"), ("ز", "zay"), ("س", "sin"),
    ("ش", "shin"), ("ص", "sad"), ("ض", "dad"), ("ط", "tta"), ("ظ", "zza"), ("ع", "ain"),
    ("غ", "ghain"), ("ف", "fa"), ("ق", "qaf"), ("ك", "kaf"), ("ل", "lam"), ("م", "mim"),
    ("ن", "nun"), ("و", "waw"), ("ه", "ha"), ("ء", "hamza"), ("ي", "ya"), ("ے", "ya-barree"),
])
# Glyph variants the book uses for the same letter (see UNRESOLVED_CONTENT for ى / ی).
LETTER_VARIANTS = {"ی": "ي", "ى": "ي", "ك": "ك", "ک": "ك", "ہ": "ه", "ھ": "ه", "ۀ": "ه"}
HARAKA_IDS = {"َ": "fatha", "ِ": "kasra", "ُ": "damma", "ْ": "sukun"}


def nfc(s: str) -> str:
    return unicodedata.normalize("NFC", s)


def bn(n: int) -> str:
    return str(n).translate(BN_DIGITS)


def base_letters(s: str) -> list[str]:
    return [c for c in s if "؀" <= c <= "ۿ" and c not in MARKS and c != TATWEEL
            and not DIGITS_AR_RE.fullmatch(c)]


def classify_ar(seg: str) -> str:
    letters = base_letters(seg)
    words = seg.split()
    if len(letters) == 1:
        has_haraka = any(c in MARKS for c in seg)
        return "harakat" if has_haraka else "letter"
    if len(words) >= 4:
        return "verse"
    if len(letters) <= 3 and len(words) <= 2:
        return "drill"
    return "word"


def audio_id(seg: str, kind: str) -> str:
    """Stable, human-traceable audio ID. Single letters / letter+haraka get readable IDs;
    everything else gets a content hash, so a text correction produces a new ID and an
    old recording can never silently attach to corrected text."""
    letters = base_letters(seg)
    if kind in ("letter", "harakat") and len(letters) == 1:
        ch = LETTER_VARIANTS.get(letters[0], letters[0])
        name = LETTER_IDS.get(ch)
        if name:
            marks = [HARAKA_IDS[c] for c in seg if c in HARAKA_IDS]
            if kind == "letter" and not marks:
                return f"ar.letter.{name}"
            if len(marks) == 1 and not any(c in MARKS and c not in HARAKA_IDS for c in seg):
                return f"ar.harakat.{name}.{marks[0]}"
    digest = hashlib.sha1(nfc(seg).encode("utf8")).hexdigest()[:8]
    return f"ar.{kind}.{digest}"


def split_arabic(text: str) -> list[str]:
    """Split one text box into tappable segments: verse separators, then lines, then
    space-separated isolated letters (e.g. 'ء ه' in the makharij table)."""
    out = []
    for line in nfc(text).split("\n"):
        for part in SEPARATORS_RE.split(line):
            part = DIGITS_AR_RE.sub("", part).strip(" -=+()")
            part = part.strip()
            if not part or not base_letters(part):
                continue
            tokens = part.split()
            if len(tokens) > 1 and all(len(base_letters(t)) == 1 for t in tokens) and \
                    all(not any(c in MARKS for c in t) for t in tokens):
                out.extend(tokens)
            else:
                out.append(part)
    return out


def load():
    pages = json.loads((EXTRACTED / "pages.json").read_text(encoding="utf8"))
    comments = json.loads((EXTRACTED / "comments.json").read_text(encoding="utf8"))
    lessons = json.loads((ROOT / "content" / "lessons.json").read_text(encoding="utf8"))
    # The extraction carries the earlier edition's page numbers (scanPage). The book order and the
    # current numbers come from pageOrder; comments keep their order, so U-IDs never change.
    number = {pid: lessons["firstPage"] + i for i, pid in enumerate(lessons["pageOrder"])}
    for p in pages:
        p["scanPage"], p["printedPage"] = p["printedPage"], number[p["id"]]
    for c in comments:
        c["scanPage"] = c["printedPage"]
        c["id"] = f"p{c['scanPage']:03d}"
        c["printedPage"] = number[c["id"]]
    pages.sort(key=lambda p: p["printedPage"])
    return pages, comments, lessons


def lesson_for(page: int, lessons: dict) -> dict:
    owner = lessons["pageOwner"].get(str(page))
    if owner:
        return next(l for l in lessons["lessons"] if l["id"] == owner)
    for l in lessons["lessons"]:
        if l["startPage"] <= page <= l["endPage"]:
            return l
    raise KeyError(page)


def is_chrome(box: dict) -> bool:
    """Running header / page number boxes repeated on every page."""
    t = nfc(box["text"]).strip()
    y = box["bbox"][1]
    return (y < 0.05 and t in (nfc("তিলাওয়াত কায়দা"), "قاعدة التلاوة")) or \
        (y > 0.9 and re.fullmatch(r"[০-৯]+", t) is not None)


GENERATED = "> **Generated file** — produced by `scripts/extract/build_docs.py` from the DOCX extraction. Do not edit the tables by hand; fix the source data and re-run.\n"


def build_page_mapping(pages, comments, lessons) -> str:
    cmap = {c["printedPage"]: c for c in comments}
    rows = []
    for p in pages:
        n = p["printedPage"]
        l = lesson_for(n, lessons)
        starts = [x["label"] for x in lessons["lessons"] if x["startPage"] == n]
        c = cmap.get(n, {})
        rows.append(f"| {n} ({bn(n)}) | {p['scanPage']} | {p['pdfPage']} | {p['docxPage']} | `{p['id']}` | {l['label']} | "
                    f"{', '.join(starts) or '—'} | `assets/book-pages/{p['id']}.webp` | "
                    f"{len(c.get('confirmedCorrections', []))} | {len(c.get('unresolved', []))} |")
    toc = "\n".join(
        f"| {l['label']} | {l['titleAr'] or '—'} | {l['startPage']} | {l['endPage']} | {'; '.join(l['topics'])} |"
        for l in lessons["lessons"])
    return f"""# Page Mapping

{GENERATED}
## Sources
| Source | File | Pages |
|---|---|---|
| New edition (source of the page order and numbers) | PDF of 2026-12-21, not in the repository | 50 (pages 1–50, no text layer) |
| Original scan, earlier edition (source of the text) | `docs/Sourch docs/00015296c21c9f9adca014713f2f2cbc.PDF` | 50 (image-only, no text layer) |
| Editable transcription | `docs/Sourch docs/Tilawat_Qaida_Compared_and_Corrected.docx` | 50 (positioned text boxes over the scan + 1 reviewer comment per page) |

Pages follow the new edition's order and numbers (`pageOrder` in `content/lessons.json`). In the earlier edition's scan and DOCX, PDF page *k* = DOCX page *k* = scan page *k + 4*; its pages 1–4 are in neither source (see `UNRESOLVED_CONTENT.md`, U-000). The page ID keeps the scan page number: `p017` is now page 7. Scan images still show the earlier page numbers and the earlier titles of lessons 3 and 4.

## Table of contents (book order)
| Lesson | Arabic title | Start page | End page | Topics (verbatim headings) |
|---|---|---|---|---|
{toc}

Pages 21, 33 and 39 are shared: the earlier lesson ends and the next one starts on the same page.

## Page-by-page mapping
| Page | Scan page (earlier edition) | Scan PDF page | DOCX page | Page ID | Lesson | Lesson starts here | Scan asset | DOCX confirmed corrections | Unresolved items |
|---|---|---|---|---|---|---|---|---|---|
{chr(10).join(rows)}
"""


def build_inventory(pages, lessons, seg_index) -> str:
    total = Counter()
    rows = []
    for p in pages:
        n = p["printedPage"]
        boxes = [b for b in p["boxes"] if not is_chrome(b)]
        kinds = Counter()
        for b in boxes:
            if b["script"] in ("ar", "mixed"):
                for s in split_arabic(b["text"]):
                    kinds[classify_ar(s)] += 1
        bn_boxes = [b for b in boxes if b["script"] in ("bn", "mixed")]
        headings = [nfc(b["text"]).replace("\n", " ") for b in bn_boxes
                    if len(b["text"]) < 45 and not re.fullmatch(r"[০-৯ ]+(হরফ)?", b["text"].strip())][:4]
        ex = sum(1 for b in bn_boxes if "অনুশীলনী" in b["text"] or "মডেল টেস্ট" in b["text"])
        total.update(kinds)
        total["bn"] += len(bn_boxes)
        total["exercise"] += ex
        rows.append(f"| {n} | {lesson_for(n, lessons)['label']} | {kinds['letter']} | {kinds['harakat']} | "
                    f"{kinds['drill']} | {kinds['word']} | {kinds['verse']} | {len(bn_boxes)} | {ex or ''} | "
                    f"{' · '.join(headings).replace('|', '/')} |")
    uniq = Counter(v["kind"] for v in seg_index.values())
    return f"""# Book Content Inventory — Tilawat Qaida (তিলাওয়াত কায়দা)

{GENERATED}
## Summary
- **Pages in sources:** 50, numbered 1–50 as in the new edition (5–54 in the earlier edition's scan, whose pages 1–4 are missing).
- **Lessons:** 12 numbered lessons (প্রথম–দ্বাদশ পাঠ) + an unnumbered alphabet page (page 1) + an unnumbered *সালাতের দু‘আসমূহ* section (pages 46–47).
- **Model tests:** প্রথম মডেল টেস্ট (page 11, at the end of lesson 3; the book says it covers lessons 1–4), ২য় মডেল টেস্ট (page 27, after lessons 5–7).
- **Suras (lesson 12):** al-Fatiha, an-Nas, al-Falaq (page 48); al-Ikhlas, al-Lahab, an-Nasr, al-Kafirun (page 49); al-Kawthar, al-Ma'un, Quraysh, al-Fil (page 50).
- **Text boxes transcribed:** {sum(len(p['boxes']) for p in pages)} (incl. running headers/page numbers).
- **Arabic tappable segments (occurrences):** letters {total['letter']}, letter+haraka {total['harakat']}, drills/pairs {total['drill']}, words/joined forms {total['word']}, verse phrases {total['verse']}.
- **Unique Arabic segments (= recordings needed):** {len(seg_index)} — letters {uniq['letter']}, letter+haraka {uniq['harakat']}, drills {uniq['drill']}, words {uniq['word']}, verse phrases {uniq['verse']}.
- **Bengali text blocks (rules/explanations/questions):** {total['bn']}.

Segment kinds are a mechanical first pass (by letter count / word count). Hand-curated pages
(`content/pages/*.ts`) replace them with the book's real structure (grids, tables, rules, exercises).

## Lesson structure
| Lesson | Pages | What the learner does |
|---|---|---|
| আরবী ২৯ হরফ | 1 | Bismillah + two duas; the alphabet grid (30 cells incl. ے). |
| ১ম পাঠ | 2–4 | Letters in 8 writing groups; name differences (4 pairs); 7 heavy letters; exercise (name/write/dot); 17 makharij table. |
| ২য় পাঠ | 5–6 | Harakat: spelling method (finger on letter / haraka / below); 28 letters × fatha, kasra, damma; writing exercise. |
| ৩য় পাঠ | 7–11 | Murakkab (joined letters): heads of letters, joining with ا / و / ى, 13- and 9-letter patterns, joined words, reading drill, exercise, model test 1. |
| ৪র্থ পাঠ | 12–17 | 12 harakat combinations for every letter grouped by makhraj; pronunciation contrasts of similar letters. |
| ৫ম পাঠ | 18–21 | Madd letters, madd harakat (standing fatha/kasra, inverted damma), leen letters, comparison, drill, exercise. |
| ৬ষ্ঠ পাঠ | 21–23 | Sukun/jazm, reading with jazm, qalqalah (ق ط ب ج د), drills. |
| ৭ম পাঠ | 24–27 | Tashdid, wajib ghunnah, the word Allah (heavy/light), drills, exercise, model test 2. |
| ৮ম পাঠ | 28–33 | The 10 kinds of madd with examples, drill, exercise. |
| ৯ম পাঠ | 33–37 | Nun sakin & tanwin: iqlab, idgham (with/without ghunnah), izhar, ikhfa; drills; exercise. |
| ১০ম পাঠ | 38–39 | Mim sakin: ikhfa shafawi, idgham shafawi, izhar shafawi; exercise. |
| ১১শ পাঠ | 39–45 | Rules for ر (heavy/light); long Quranic reading practice pages 41–45. |
| সালাতের দু‘আসমূহ | 46–47 | Prayer duas with Bengali meaning (takbir … dua qunut). |
| ১২শ পাঠ | 48–50 | 11 short suras. |

## Page-by-page counts
| Page | Lesson | Letters | Letter+haraka | Drills | Words | Verse phrases | Bengali blocks | Exercise/test headings | First headings on page |
|---|---|---|---|---|---|---|---|---|---|
{chr(10).join(rows)}
"""


def build_unresolved(comments) -> str:
    rows = []
    k = 0
    for c in comments:
        for item in c["unresolved"]:
            k += 1
            item = nfc(item).replace("|", "/").replace("\n", " ")
            rows.append(f"| U-{k:03d} | {c['printedPage']} (`{c['id']}`) | {item} | Open | | |")
    return f"""# Unresolved Content — needs human verification

{GENERATED}
Nothing in this list may be "fixed" by a developer. Each item needs a decision from a proofreader
with the physical book or a better scan, and Arabic items need a qualified Qari/teacher.
Until an item is closed, the page that contains it stays `status: "draft"` in the app and shows a
small "যাচাই চলছে" (verification pending) marker.

**How to close an item:** write the decision in the *Decision* column, the reviewer's name and date in
*Verified by*, change *Status* to `Closed`, then apply the change to `content/pages/pNNN.ts`.

## A. Project-level questions (raised during analysis)
| ID | Page | Question | Status | Decision | Verified by |
|---|---|---|---|---|---|
| U-000 | — | Pages 1–4 of the earlier edition (cover, title, preface/contents) are absent from both the PDF and the DOCX. Does the book have content there that must be in the app? | Open | App starts at the alphabet page (`p005`, now page 1; client decision 2026-12-15). | |
| Q-001 | 1 | The heading says *আরবী ২৯ হরফ* but the grid shows 30 cells: both ي and ے (yeh barree). Keep exactly as printed? What should the learner hear when tapping ے? | Open | Kept as printed. | |
| Q-002 | 7–10 | Joined forms without harakat (e.g. با, بو, بى, خب): should a tap play the spelled-out letter names (e.g. "বা আলিফ") or a reading? | Open | Spelled-out letter names (client decision 2026-12-19). | |
| Q-003 | 12–17 | Drill pairs such as هَ هِ: one recording for the pair, or each syllable separately? (App supports either; recording list currently assumes one clip per printed cell.) | Open | | |
| Q-004 | all | The book uses three yeh glyphs (ي U+064A, ى U+0649, ی U+06CC) as printed. They are kept distinct in text; the recording list treats them as the same sound for single letters. Confirm. | Open | | |
| Q-005 | all | Font: the DOCX uses fonts named "Qaida Naskh Literal" / "Qaida Verse". Their licence is unknown, so the app uses Noto Naskh Arabic (OFL), which covers all 67 Arabic codepoints the book uses, including the IndoPak marks. A Qari should still confirm on-device rendering of every page. | Font chosen; device check open | | |
| Q-006 | 46–47 | The prayer-dua pages are not numbered as a lesson. Should they appear as their own entry in the contents (as now)? | Open | | |
| Q-007 | 10 | Raised while curating (2026-12-15): in the word table the scan seems to read differently from the DOCX text in three cells: مقطع (scan looks like مفطع, one dot on the second letter), تبليك (scan looks like تمليك) and والؤ (scan seems to show a mim before the hamza-on-waw, والمؤ). The DOCX reviewer had already confirmed جخث and والؤ against an enlarged crop. The app keeps the DOCX text. | Open | | |
| Q-008 | 37, 41–50 | Raised while curating (2026-12-15): on the reading-line, dua and surah pages a phrase that continues onto the next printed line is one tappable item (one recording), and each surah has one item per ayah. On page 37 no separator is printed between عَلَى الْاَرْضِ (end of line 4) and مَثَلًا لِّبَنِيٓ اِسْرَآءِيلَ (start of line 5), so they are one item although they look like two separate phrases. Confirm the units, or say where to split. | Open | One item per printed phrase / ayah. | |
| Q-009 | 11 | Raised while translating (2026-12-22): exercise question 15 says ২০ নং পৃষ্ঠার পাঠ অনুশীলনী (the lesson exercise on page 20). Is 20 the page number of the earlier edition? In this edition page 20 is a Leen page. | Open | Kept and translated as printed. | |
| Q-010 | 46 | Raised while translating (2026-12-22): the Bengali meaning of رَبَّنَا لَكَ الْحَمْدُ says হে আমার রব (my Rabb), but رَبَّنَا means *our* Rabb; and the printed meaning of the Thana does not translate its first words, سُبْحَانَكَ اللّٰهُمَّ; and the Sajdah tasbeeh (رَبِّيَ الْاَعْلٰى, Most High) is given the same meaning as the Ruku one (رَبِّيَ الْعَظِيْمِ, Great). Should the meanings change? | Open | Kept and translated as printed. | |

## B. Unresolved scan details recorded by the DOCX reviewer (per page)
Coordinates are in source-scan pixels as written by the reviewer.

| ID | Page | Detail | Status | Decision | Verified by |
|---|---|---|---|---|---|
{chr(10).join(rows)}

## C. Confirmed corrections
The DOCX comments also list {sum(len(c['confirmedCorrections']) for c in comments)} corrections that the
reviewer says are confirmed against the scan; they are already applied in the DOCX text. They are kept in
`content/_extracted/comments.json`. They still need the same Qari sign-off as the rest of the page before
a page can move from `draft` to `verified`.
"""


AUDIO_TEMPLATE = """# Audio Requirements

{generated}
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
- Format to deliver: WAV 44.1 kHz/48 kHz, 16- or 24-bit, mono (the build converts to AAC `.m4a`, mono, 48 kbps).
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
- `docs/audio/explanation-recording-list.csv` — {n_exp} page explanations.
- `docs/audio/arabic-recording-list.csv` — {n_ar} unique Arabic clips, each with its text, kind and the pages that use it.

| Kind | Unique clips |
|---|---|
{kind_rows}

Hash-based IDs for pages that are not hand-curated yet are **provisional**: curating a page can split or
merge segments. Record in this order so audio arrives where it is used first:
1. All `ar.letter.*` and `ar.harakat.*` (used from page 1 on).
2. Page explanations for pages 1–6.
3. Drill/word/verse clips page by page, after that page is marked curated in `DEVELOPMENT_PLAN.md`.

## 5. Recordings per page
| Page | Explanation ID | Arabic clips on page (occurrences) | Unique clips on page |
|---|---|---|---|
{page_rows}
"""


def main() -> None:
    pages, comments, lessons = load()
    seg_index: "OrderedDict[str, dict]" = OrderedDict()
    page_rows = []
    for p in pages:
        occ = 0
        page_ids = set()
        for b in p["boxes"]:
            if is_chrome(b) or b["script"] not in ("ar", "mixed"):
                continue
            for s in split_arabic(b["text"]):
                kind = classify_ar(s)
                aid = audio_id(s, kind)
                entry = seg_index.setdefault(aid, {"kind": kind, "text": s, "pages": []})
                if p["printedPage"] not in entry["pages"]:
                    entry["pages"].append(p["printedPage"])
                occ += 1
                page_ids.add(aid)
        page_rows.append(f"| {p['printedPage']} | `exp.{p['id']}` | {occ} | {len(page_ids)} |")

    (DOCS / "audio").mkdir(parents=True, exist_ok=True)
    with open(DOCS / "audio" / "arabic-recording-list.csv", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["audio_id", "file_name", "kind", "arabic_text", "pages", "status", "recorded_by", "approved_by"])
        for aid, e in seg_index.items():
            w.writerow([aid, aid.replace(".", "__") + ".m4a", e["kind"], e["text"],
                        " ".join(map(str, e["pages"])), "pending", "", ""])
    with open(DOCS / "audio" / "explanation-recording-list.csv", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["audio_id", "file_name", "printed_page", "lesson", "script_status", "status", "recorded_by", "approved_by"])
        for p in pages:
            w.writerow([f"exp.{p['id']}", f"exp__{p['id']}.m4a", p["printedPage"],
                        lesson_for(p["printedPage"], lessons)["label"], "not written", "pending", "", ""])

    kinds = Counter(e["kind"] for e in seg_index.values())
    kind_rows = "\n".join(f"| {k} | {kinds[k]} |" for k in ("letter", "harakat", "drill", "word", "verse"))
    (DOCS / "AUDIO_REQUIREMENTS.md").write_text(AUDIO_TEMPLATE.format(
        generated=GENERATED, n_exp=len(pages), n_ar=len(seg_index), kind_rows=kind_rows,
        page_rows="\n".join(page_rows)), encoding="utf8")
    (DOCS / "PAGE_MAPPING.md").write_text(build_page_mapping(pages, comments, lessons), encoding="utf8")
    (DOCS / "BOOK_CONTENT_INVENTORY.md").write_text(build_inventory(pages, lessons, seg_index), encoding="utf8")
    (DOCS / "UNRESOLVED_CONTENT.md").write_text(build_unresolved(comments), encoding="utf8")
    print(f"unique arabic clips={len(seg_index)} {dict(kinds)}")


if __name__ == "__main__":
    main()
