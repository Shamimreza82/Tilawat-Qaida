"""Build the Bengali audio recording guide (docs/AUDIO_RECORDING_GUIDE_BN.pdf) from the recording lists.

    python scripts/build_recording_guide.py            # writes docs/AUDIO_RECORDING_GUIDE_BN.html and .pdf
    python scripts/build_recording_guide.py --full     # writes docs/AUDIO_RECORDING_GUIDE_BN_FULL.html and .pdf

The sheets list only the clips that are still pending, in the order `npm run audio:import` fills them
(CSV order, which `npm run content:build` writes in book reading order and `content:validate` checks).
Items are laid out right to left, row by row, like the book, so reading the sheet in book order and
reading it by number give the same order. Re-run after every import session so the sheets and tracker stay in step with the CSV.
--full prints every clip, recorded or not, for re-recording the whole book in one voice. Each sheet's
import command then carries `--force --start <row>`, so it replaces the old clips (clearing their
recorded_by/approved_by) and lands on its own rows whatever order the sheets are imported in.

The PDF is printed with headless Chrome or Edge; the HTML is kept next to it.
"""

from __future__ import annotations

import argparse
import csv
import datetime as dt
import html
import json
import shutil
import subprocess
import sys
from collections import Counter, OrderedDict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CURATED = ROOT / "docs" / "audio" / "curated-arabic-recording-list.csv"
LESSONS = ROOT / "content" / "lessons.json"
EXPLAIN = ROOT / "docs" / "audio" / "explanation-recording-list.csv"
OUT_NAME = "AUDIO_RECORDING_GUIDE_BN"
FONTS = ROOT / "assets" / "fonts"

KIND_BN = {"letter": "হরফ", "harakat": "হরকত", "drill": "অনুশীলন", "word": "শব্দ", "verse": "বাক্য"}
KIND_ORDER = ["letter", "harakat", "drill", "word", "verse"]
SESSION_TARGET = 170  # items per session, roughly 60–90 minutes of reading

BN_DIGITS = str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯")


RULE_PENDING = (
    "<li>শিটে <b>শুধু বাকি আইটেম</b> আছে। যেগুলো আগেই অ্যাপে আছে, সেগুলো বাদ দেওয়া হয়েছে, তাই আবার পড়বেন না।</li>"
)
RULE_FULL = (
    "<li>শিটে এই পৃষ্ঠার <b>সব আইটেম</b> আছে, অ্যাপে আগে থেকে থাকা ক্লিপসহ (পাশে \"আগের ক্লিপ\" লেখা)। "
    "<b>সবগুলো পড়ুন</b>; নতুন রেকর্ডিং পুরোনোটার জায়গা নেবে।</li>"
)
FULL_SWAPS = [
    (
        "<li>পরের শিটও একইভাবে করুন। <code>--start</code> যোগ করবেন না: ইমপোর্ট হওয়া ক্লিপ আর বাকি তালিকায় থাকে না, "
        "তাই পরের শিট আবার প্রথম বাকি আইটেম থেকেই শুরু হয়।</li>",
        "<li>পরের শিটও একইভাবে করুন। <b>শিটে ছাপা কমান্ড হুবহু চালান</b>, কিছু বদলাবেন না। এতে <code>--force --start</code> আছে: "
        "<code>--force</code> পুরোনো ক্লিপ বদলে দেয় এবং তার <code>recorded_by</code>/<code>approved_by</code> মুছে দেয়; "
        "<code>--start</code> শিটটিকে তালিকায় তার নিজের সারিতে বসায়।</li>",
    ),
    (
        "<li><b>আগে থেকে থাকা লেকচার-ক্লিপগুলোও</b> একইভাবে শুনুন",
        "<li>শিটের বাইরে কোনো একটি ক্লিপ ঠিক করতে হলে নিচের পদ্ধতি। <b>আগে থেকে থাকা লেকচার-ক্লিপগুলোও</b> একইভাবে শুনুন",
    ),
    (
        "<b>লক্ষ্য করুন:</b> প্রতিটি শিটে শুধু <b>সেই পৃষ্ঠায় নতুন</b> এবং <b>এখনো বাকি</b> ক্লিপগুলো আছে। আগের পৃষ্ঠায় পড়া হরফ বা শব্দ, "
        "আর লেকচার থেকে আগেই পাওয়া ক্লিপ আবার আসে না, তাই শিট ছাপা পৃষ্ঠার চেয়ে অনেক ছোট হতে পারে।",
        "<b>লক্ষ্য করুন:</b> প্রতিটি শিটে <b>সেই পৃষ্ঠায় প্রথমবার আসা</b> সব ক্লিপ আছে, অ্যাপে আগে থেকে থাকাগুলোসহ। "
        "আগের পৃষ্ঠায় পড়া হরফ বা শব্দ আবার আসে না: প্রতিটি ক্লিপ একবারই রেকর্ড হয়, আর অ্যাপ বইয়ের সব জায়গায় সেটিই বাজায়। "
        "তাই শিট ছাপা পৃষ্ঠার চেয়ে ছোট হতে পারে।",
    ),
]


def bn(n: object) -> str:
    return str(n).translate(BN_DIGITS)


def esc(s: str) -> str:
    return html.escape(s, quote=True)


def read_csv(p: Path) -> list[dict[str, str]]:
    with p.open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def first_page(row: dict[str, str]) -> int:
    return int(row["pages"].split()[0])


def take_name(page: int) -> str:
    """A take is named after the page ID (p017.wav for page 7), so it never clashes with an earlier take."""
    return json.loads(LESSONS.read_text(encoding="utf8"))["pageOrder"][page - 1] + ".wav"


def import_cmd(page: int, n: int, start: int | None = None) -> str:
    # --start counts rows in the whole list, which is only right together with --force (full sheets).
    pin = f"--force --start {start} " if start is not None else ""
    return (
        f"npm run audio:import -- --take E:/recordings/{take_name(page)} --set curated "
        f"{pin}--limit {n} --min-silence 0.8 --dry-run"
    )


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--full", action="store_true", help="list every clip, recorded ones too, for re-recording")
    full = ap.parse_args().full
    out_html = ROOT / "docs" / f"{OUT_NAME}{'_FULL' if full else ''}.html"
    out_pdf = out_html.with_suffix(".pdf")

    rows = read_csv(CURATED)
    expl = read_csv(EXPLAIN)

    # Pages in CSV order; the CSV is in book reading order (first page, then position on the page),
    # which the import relies on.
    pages: OrderedDict[int, dict[str, list]] = OrderedDict()
    pending_index = 0
    for row_no, r in enumerate(rows, 1):
        p = first_page(r)
        bucket = pages.setdefault(p, {"pending": [], "recorded": [], "all": []})
        if bucket["all"] and bucket["all"][-1][0] != row_no - 1:
            sys.exit(f"Page {p}'s rows are not together in the recording list; --start would be wrong.")
        bucket["all"].append((row_no, r))
        if r["status"] == "recorded":
            bucket["recorded"].append(r)
        else:
            pending_index += 1
            bucket["pending"].append((pending_index, r))
    if list(pages) != sorted(pages):
        sys.exit("Recording list is not sorted by page; the sheets would not match the import order.")

    total = len(rows)
    done = sum(len(b["recorded"]) for b in pages.values())
    left = total - done
    # A sheet's items: (number to show in the tracker, row). Full sheets list every row, with its row
    # number in the whole list (the import's --start); normal sheets list only pending rows.
    def sheet(p: int) -> list:
        return pages[p]["all"] if full else pages[p]["pending"]

    sheet_pages = [p for p in pages if sheet(p)]
    complete_pages = [] if full else [p for p, b in pages.items() if not b["pending"]]
    on_sheets = sum(len(sheet(p)) for p in sheet_pages)
    approved = sum(1 for r in rows if r.get("approved_by", "").strip())
    kinds_total = Counter(r["kind"] for r in rows)
    kinds_done = Counter(r["kind"] for r in rows if r["status"] == "recorded")
    expl_done = sum(1 for r in expl if r["status"] == "recorded")
    scripts_written = sum(1 for r in expl if r.get("script_status", "") not in ("", "not written"))

    # Sessions: pages 1–6 first as a test, then ~SESSION_TARGET items each, in book order.
    sessions: list[list[int]] = []
    test = [p for p in sheet_pages if p <= 6]
    rest = [p for p in sheet_pages if p > 6]
    if test:
        sessions.append(test)
    cur: list[int] = []
    count = 0
    for p in rest:
        n = len(sheet(p))
        if cur and count + n > SESSION_TARGET:
            sessions.append(cur)
            cur, count = [], 0
        cur.append(p)
        count += n
    if cur:
        sessions.append(cur)

    today = dt.date.today()
    date_bn = bn(today.strftime("%d-%m-%Y"))
    h: list[str] = []
    w = h.append

    w(f"""<!DOCTYPE html><html lang="bn"><head><meta charset="utf-8">
<title>অডিও রেকর্ডিং নির্দেশিকা{' (পূর্ণ)' if full else ''} (হালনাগাদ {date_bn})</title>
<style>
@font-face {{ font-family: Bn; src: url("{(FONTS / 'NotoSerifBengali-Regular.ttf').as_uri()}"); }}
@font-face {{ font-family: Bn; font-weight: 700; src: url("{(FONTS / 'NotoSerifBengali-Bold.ttf').as_uri()}"); }}
@font-face {{ font-family: Ar; src: url("{(FONTS / 'NotoNaskhArabic-Regular.ttf').as_uri()}"); }}
@font-face {{ font-family: Ar; font-weight: 700; src: url("{(FONTS / 'NotoNaskhArabic-Bold.ttf').as_uri()}"); }}
@page {{ size: A4; margin: 14mm 13mm; }}
* {{ box-sizing: border-box; }}
body {{ font-family: Bn, serif; font-size: 10.5pt; line-height: 1.55; color: #1c1c1c; margin: 0; }}
h1 {{ font-size: 21pt; margin: 0 0 2mm; }}
h2 {{ font-size: 14pt; color: #1d5b37; border-bottom: 2px solid #1d5b37; padding-bottom: 1mm; margin: 6mm 0 3mm; break-after: avoid; }}
h3 {{ font-size: 11pt; margin: 4mm 0 1.5mm; break-after: avoid; }}
.meta {{ color: #555; font-size: 9pt; }}
code {{ font-family: Consolas, monospace; font-size: 8.5pt; background: #f1f1f1; padding: 0 1mm; border-radius: 1mm; }}
.box {{ border: 1px solid #c9dccf; background: #f4f9f5; border-radius: 2mm; padding: 3mm 4mm; margin: 3mm 0; break-inside: avoid; }}
.warn {{ border-color: #e3c3b5; background: #fdf4f0; }}
table {{ border-collapse: collapse; width: 100%; margin: 2mm 0; font-size: 9.5pt; }}
th, td {{ border: 1px solid #c4c4c4; padding: 1.2mm 2mm; text-align: left; vertical-align: top; }}
th {{ background: #eef3ef; }}
tr {{ break-inside: avoid; }}
td.num {{ text-align: center; }}
.total td {{ background: #eef3ef; font-weight: 700; }}
.page {{ break-before: page; }}
.sheet-head {{ display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #1d5b37; padding-bottom: 1mm; }}
.sheet-head .l {{ color: #1d5b37; font-weight: 700; font-size: 13pt; }}
.sheet-head .r {{ font-weight: 700; font-size: 13pt; }}
.sheet-sub {{ font-size: 8.5pt; color: #444; margin: 1mm 0 3mm; }}
/* Two columns filled right to left, row by row (book order), not column by column. */
.items {{ display: grid; grid-template-columns: 1fr 1fr; column-gap: 6mm; direction: rtl; }}
.item {{ display: flex; align-items: center; gap: 3mm; border-bottom: 1px solid #ddd; padding: 1.2mm 0; break-inside: avoid; }}
.item:nth-child(odd) {{ border-left: 1px solid #ddd; padding-left: 3mm; }}
.item .n {{ font-weight: 700; width: 9mm; flex: none; }}
.item .k {{ color: #777; font-size: 7.5pt; width: 13mm; flex: none; }}
.item .old {{ display: block; color: #a0522d; }}
.item .ar {{ font-family: Ar, serif; font-size: 19pt; line-height: 1.75; direction: rtl; text-align: right; flex: 1; overflow-wrap: anywhere; }}
.check {{ font-size: 10pt; }}
</style></head><body>
""")

    # ---------------- Part ক: guide ----------------
    w("<h1>অডিও রেকর্ডিং নির্দেশিকা (পূর্ণ: সব আইটেম)</h1>" if full else "<h1>অডিও রেকর্ডিং নির্দেশিকা (হালনাগাদ)</h1>")
    w(f'<div class="meta">আস সিরাত তিলাওয়াত কায়দা · তৈরি: {date_bn} · উৎস: '
      "<code>docs/audio/curated-arabic-recording-list.csv</code> ও <code>explanation-recording-list.csv</code> · "
      + ("<b>পূর্ণ সংস্করণ:</b> পুরো বই এক কণ্ঠে নতুন করে রেকর্ড করার জন্য। প্রতিটি শিটে অ্যাপে আগে থেকে থাকা ক্লিপও আছে। "
         if full else "")
      + "এর আগে ছাপা সব নির্দেশিকা ও শিটের জায়গায় এটি ব্যবহার করুন। আগের শিটের ক্রম ও নম্বর এখন আর মিলবে না।</div>")

    w('<div class="box"><b>এখন পর্যন্ত অগ্রগতি</b><ul>')
    if full:
        w(f"<li>আরবি ক্লিপ: মোট <b>{bn(total)}</b>টি, এখন অ্যাপে আছে <b>{bn(done)}</b>টি। এই সংস্করণে <b>সব {bn(on_sheets)}টি</b> "
          f"আইটেম <b>{bn(len(sheet_pages))}টি শিটে</b> আছে (পর্ব গ)। নতুন রেকর্ডিং ইমপোর্ট করলে পুরোনো ক্লিপের জায়গা নেবে।</li>")
    else:
        w(f"<li>আরবি ক্লিপ: মোট <b>{bn(total)}</b>টির মধ্যে <b>{bn(done)}</b>টি অ্যাপে আছে। "
          f"বাকি <b>{bn(left)}টি</b>, <b>{bn(len(sheet_pages))}টি শিটে</b> (পর্ব গ)।</li>")
    w(f"<li>যে {bn(done)}টি ক্লিপ আছে, সেগুলো Qamar Apps-এর <i>Noorani Qaida</i> লেকচার থেকে কাটা। "
      f"এর মধ্যে <b>{bn(approved)}টি</b> কারী সাহেব অনুমোদন করেছেন। সবগুলো শুনে যাচাই করতে হবে (অনুচ্ছেদ ৭)।</li>")
    if complete_pages:
        w(f"<li>যেসব পৃষ্ঠার সব আরবি ক্লিপ আছে, সেগুলোর শিট নেই: পৃষ্ঠা {', '.join(bn(p) for p in complete_pages)}।</li>")
    no_new = [p for p in range(1, 51) if p not in pages]
    if no_new:
        w(f"<li>পৃষ্ঠা {', '.join(bn(p) for p in no_new)}-এর শিট নেই: সেখানের সব আইটেম আগের পৃষ্ঠাতেই আছে, "
          "আর সেই রেকর্ডিংই সেখানে বাজে।</li>")
    w(f"<li>বাংলা পৃষ্ঠা-ব্যাখ্যা: <b>৫০টির মধ্যে {bn(expl_done)}টি</b> রেকর্ড হয়েছে; "
      f"স্ক্রিপ্ট লেখা হয়েছে {bn(scripts_written)}টির (পর্ব ঘ)।</li>")
    w("<li>শুধু আসল মানুষের কণ্ঠ। টেক্সট-টু-স্পিচ, এআই কণ্ঠ বা অন্য কোথাও থেকে নেওয়া ক্লিপ চলবে না।</li></ul>")
    w("<table><tr><th>ধরন</th><th>মোট</th><th>আছে</th><th>বাকি</th></tr>")
    for k in KIND_ORDER:
        w(f"<tr><td>{KIND_BN[k]}</td><td class='num'>{bn(kinds_total[k])}</td>"
          f"<td class='num'>{bn(kinds_done[k])}</td><td class='num'>{bn(kinds_total[k] - kinds_done[k])}</td></tr>")
    w(f"<tr class='total'><td>মোট</td><td class='num'>{bn(total)}</td><td class='num'>{bn(done)}</td>"
      f"<td class='num'>{bn(left)}</td></tr></table></div>")

    block1 = """<h2>১. যা যা লাগবে (সবই বিনামূল্যে)</h2><ul>
<li><b>একটি অ্যান্ড্রয়েড ফোন</b>, যাতে <b>WAV</b> ফরম্যাটে রেকর্ড করা যায় এমন অ্যাপ আছে: Play Store থেকে <i>ASR Voice Recorder</i> বা <i>Voice Recorder: Memos &amp; Editor</i>।</li>
<li>ফাইলগুলো কম্পিউটারে নেওয়ার জন্য <b>একটি USB কেবল</b> বা Google Drive।</li>
<li><b>এই প্রজেক্টসহ কম্পিউটার</b>, আর <b>ffmpeg</b>। ডেভেলপারের কম্পিউটারে এটি এখন ইনস্টল করা আছে; নতুন কম্পিউটারে: <code>winget install Gyan.FFmpeg</code>, তারপর টার্মিনাল বন্ধ করে আবার খুলুন।</li>
<li>ঐচ্ছিক: ফাইল শোনা বা যাচাইয়ের জন্য কম্পিউটারে <b>Audacity</b> (বিনামূল্যে)।</li>
<li>এই নির্দেশিকার প্রিন্ট: পর্ব গ কারী সাহেবকে আর পর্ব ঘ শিক্ষককে দিন।</li></ul>

<h2>২. ফোন অ্যাপের সেটিং (একবারই করতে হবে)</h2>
<table><tr><th>সেটিং</th><th>যা দিতে হবে</th></tr>
<tr><td>ফরম্যাট (Format)</td><td><b>WAV</b> (PCM)। MP3 বা M4A নয়।</td></tr>
<tr><td>স্যাম্পল রেট (Sample rate)</td><td><b>48 kHz</b> (44.1 kHz হলেও চলবে)</td></tr>
<tr><td>চ্যানেল (Channels)</td><td><b>Mono</b></td></tr>
<tr><td>Skip silence / নীরবতা বাদ দেওয়া</td><td><b>বন্ধ (OFF)</b>। বিরতি দেখেই ইমপোর্ট ক্লিপগুলো আলাদা করে, তাই বিরতি থাকতে হবে।</td></tr>
<tr><td>Auto gain, noise suppression, ইফেক্ট</td><td><b>বন্ধ (OFF)</b></td></tr></table>

<h2>৩. ঘর (বিনা খরচে "স্টুডিও")</h2><ul>
<li>নরম জিনিস আছে এমন ছোট ঘর: পর্দা, বিছানা, কার্পেট। কাপড়ভর্তি আলমারির ভেতরে হলে আরও ভালো।</li>
<li>ফ্যান, এসি ও টিভি বন্ধ; দরজা-জানালা বন্ধ; ফোন <b>এয়ারপ্লেন মোডে</b>।</li>
<li>ফোনটি স্ট্যান্ডে বা কয়েকটি বইয়ের ওপর রাখুন, <b>মুখ থেকে ১৫–২০ সেমি দূরে</b>, একটু পাশে (ঠিক সামনে নয়, যাতে নিঃশ্বাসের "ফুঁ" শব্দ না আসে)।</li>
<li><b>প্রতিটি সেশনে একই ঘর, একই জায়গা ও একই দূরত্ব</b>, যাতে সব ক্লিপের আওয়াজ এক রকম হয়।</li></ul>

<h2>৪. প্রতি সেশনের আগে সাউন্ড চেক</h2><ol>
<li>বিরতি দিয়ে ৫টি হরফ রেকর্ড করুন, তারপর হেডফোনে শুনুন।</li>
<li>আওয়াজ খুব কম বা শব্দ মিশে আছে → ফোন একটু কাছে আনুন, বা শব্দের উৎস বন্ধ করুন। আওয়াজ ফেটে যায় বা কড়কড় করে → ফোন একটু দূরে সরান।</li>
<li>বিরতির অংশে পেছনের শব্দ শুনুন। ফ্যানের মতো হালকা একটানা শব্দ থাকলেও ইমপোর্ট কাজ করে, তবে তা কথার চেয়ে অনেক আস্তে হতে হবে। যত নিরিবিলি, তত ভালো।</li>
<li>লেকচার থেকে কাটা ক্লিপগুলোর পাশে নতুন ক্লিপ বাজবে। আওয়াজের মাত্রা কাছাকাছি রাখার চেষ্টা করুন: খুব জোরে বা খুব আস্তে নয়।</li></ol>

<h2>৫. রেকর্ডিংয়ের সময় কারী সাহেবের জন্য নিয়ম</h2>
<div class="box"><ol>
<li><b>একটি শিট = একটি WAV ফাইল</b>। প্রতিটি শিটের জন্য নতুন রেকর্ডিং শুরু করুন, আর শিটে ছাপা নামে সেভ করুন (যেমন <code>p011.wav</code>)।</li>
<li><b>শিটের নম্বর অনুযায়ী</b> পড়ুন: ১, ২, ৩ … শিটের আইটেম বইয়ের ক্রমেই সাজানো, বইয়ের মতো ডান থেকে বাঁয়ে, উপরের সারি থেকে নিচে। ইমপোর্টও এই ক্রমেই ক্লিপ বসায়।</li>
<li>শিটে <b>শুধু বাকি আইটেম</b> আছে। যেগুলো আগেই অ্যাপে আছে, সেগুলো বাদ দেওয়া হয়েছে, তাই আবার পড়বেন না।</li>
<li>প্রতিটি আইটেম <b>একবার</b> পড়ুন, শান্ত শিক্ষাদানের গতিতে, ঠিক যেভাবে ছাপা আছে।</li>
<li>প্রতিটি আইটেমের পর <b>প্রায় ২ সেকেন্ড চুপ</b> থাকুন, তারপর পরেরটি পড়ুন।</li>
<li><b>আর কিছু বলবেন না</b>: নম্বর, "পরেরটা", পৃষ্ঠার নাম, কিছুই না। প্রতিটি আওয়াজই একটি ক্লিপ হয়ে যায়।</li>
<li><b>একটি আইটেমের ভেতরে লম্বা বিরতি দেবেন না।</b> «ت - ط» এর মতো জোড়া বা «بَا بُوْ بِيْ» এর মতো বানান এক টানে পড়ুন। লম্বা আয়াতের মাঝে ছোট করে শ্বাস নেওয়া যাবে, তবে ভেতরের যেকোনো বিরতি আইটেমের পরের বিরতির চেয়ে অনেক ছোট হতে হবে।</li>
<li>ফাইলের শুরুতে ও শেষে প্রায় ১ সেকেন্ড নীরবতা রাখুন।</li></ol></div>
<div class="box warn"><b>কোনো সমস্যা হলে</b> (ভুল পড়া, কাশি, কোনো আওয়াজ, ফোনের শব্দ): থামুন এবং <b>পুরো শিটটি আবার রেকর্ড করুন</b>। শিটগুলো ছোট, তাই এডিট করার চেয়ে এটাই দ্রুত ও নিরাপদ।</div>
"""
    if full:
        assert RULE_PENDING in block1
        block1 = block1.replace(RULE_PENDING, RULE_FULL)
    w(block1)

    w("<h3>প্রস্তাবিত সেশন ও ক্রম</h3><ul>")
    w(f"<li>প্রথম সেশনটি পরীক্ষা: শুধু পৃষ্ঠা ১–৬-এর {'সব' if full else 'বাকি'} আইটেমগুলো রেকর্ড করুন। "
      "সেগুলো ইমপোর্ট করে ফোনে অ্যাপ পরীক্ষা করুন, তারপর বাকিগুলো।</li>")
    if full:
        w("<li>প্রতিটি শিটের কমান্ডে তালিকায় তার নিজের সারি (<code>--start</code>) দেওয়া আছে, তাই কোনো শিট পরে করলেও "
          "অন্য শিটের ক্লিপ ভুল জায়গায় যায় না। তবু বইয়ের ক্রমে করাই ভালো।</li></ul>")
    else:
        w("<li><b>কোনো শিট বাদ দেবেন না বা ক্রম বদলাবেন না।</b> ইমপোর্ট সবসময় তালিকার প্রথম বাকি আইটেম থেকে পূরণ করে।</li></ul>")
    w("<table><tr><th>সেশন</th><th>শিট (পৃষ্ঠা)</th><th>আইটেম</th><th>হয়েছে</th></tr>")
    for i, s in enumerate(sessions, 1):
        n = sum(len(sheet(p)) for p in s)
        w(f"<tr><td class='num'>{bn(i)}</td><td>{', '.join(bn(p) for p in s)}</td>"
          f"<td class='num'>{bn(n)}</td><td></td></tr>")
    w(f"<tr class='total'><td colspan='2'>মোট {bn(len(sessions))}টি সেশন</td><td class='num'>{bn(on_sheets)}</td><td></td></tr></table>")

    block2 = """<h2>৬. শিট ইমপোর্ট করা (কম্পিউটারে)</h2><ol>
<li>ফোন থেকে WAV ফাইলটি প্রজেক্টের <b>বাইরের</b> একটি ফোল্ডারে কপি করুন, যেমন <code>E:\\recordings\\</code>।</li>
<li>প্রজেক্ট ফোল্ডারে টার্মিনাল খুলে শিটে ছাপা <b>ড্রাই রান</b> কমান্ডটি চালান, যেমন:<br><code>npm run audio:import -- --take E:/recordings/p005.wav --set curated --limit 4 --min-silence 0.8 --dry-run</code></li>
<li>আউটপুট মিলিয়ে দেখুন: প্রথম লাইনে রুমের শব্দ, কথার মাত্রা আর কয়টি ক্লিপ হলো তা লেখা থাকে। এরপর <b>Planned N clip(s)</b> লেখা থাকতে হবে, যেখানে N হলো শিটের আইটেম সংখ্যা, আর <b>কোনো warning লাইন থাকা চলবে না</b>।</li>
<li><b>প্রথম ও শেষ লাইনের «আরবি লেখা» শিটের ১ নম্বর ও শেষ আইটেমের সাথে মিলতে হবে।</b> না মিললে থামুন: শিট ভুল ক্রমে এসেছে।</li>
<li>সব ঠিক থাকলে <b>একই কমান্ড <code>--dry-run</code> ছাড়া</b> চালান। এটি ক্লিপগুলো কনভার্ট করে <code>assets/audio/</code>-এ সেভ করবে এবং রেজিস্ট্রি আবার তৈরি করবে।</li>
<li>পরের শিটও একইভাবে করুন। <code>--start</code> যোগ করবেন না: ইমপোর্ট হওয়া ক্লিপ আর বাকি তালিকায় থাকে না, তাই পরের শিট আবার প্রথম বাকি আইটেম থেকেই শুরু হয়।</li>
<li>প্রতি সেশনের পর <code>python scripts/build_recording_guide.py</code> চালালে এই নির্দেশিকা নতুন অবস্থা অনুযায়ী আবার তৈরি হয়।</li></ol>
<h3>ড্রাই রান না মিললে</h3>
<table><tr><th>সমস্যা</th><th>কারণ</th><th>সমাধান</th></tr>
<tr><td>Error "Too many unnamed clips"</td><td>কোনো আইটেমের ভেতরে বিরতি ছিল (জোড়া হরফ, বানান, আয়াতের মাঝে শ্বাস), বা কাশি/টোকার মতো বাড়তি আওয়াজ রেকর্ড হয়েছে</td><td><code>--min-silence 2</code> দিয়ে চেষ্টা করুন (ভেতরের বিরতির চেয়ে লম্বা)। তাতেও না হলে আইটেমগুলো এক টানে পড়ে আর মাঝে লম্বা বিরতি দিয়ে শিটটি আবার রেকর্ড করুন।</td></tr>
<tr><td>কম ক্লিপ + একটি warning</td><td>দুটি আইটেম জুড়ে গেছে: বিরতি খুব ছোট, বা বিরতিতে জোরালো শব্দ আছে</td><td>প্রথমে <code>--min-silence 0.5</code>, তারপর <code>--silence -18dB</code> দিয়ে চেষ্টা করুন। তাতেও না হলে আরও নিরিবিলি জায়গায়, লম্বা বিরতি দিয়ে আবার রেকর্ড করুন।</td></tr>
<tr><td>প্রথম লাইনের লেখা অন্য পৃষ্ঠার</td><td>আগের কোনো শিট ইমপোর্ট হয়নি, বা ক্রম বদলে গেছে</td><td>ইমপোর্ট করবেন না। আগের শিটটি আগে ইমপোর্ট করুন, অথবা ডেভেলপারকে জানান।</td></tr>
<tr><td>কোনো ক্লিপের পাশে ভুল লেখা</td><td>আইটেম ভুল ক্রমে পড়া হয়েছে বা একটি বাদ পড়েছে</td><td>শিটটি আবার রেকর্ড করুন।</td></tr>
<tr><td>"destination file(s) already exist"</td><td>এই শিট আগেই ইমপোর্ট হয়েছে</td><td>বাদ দিন, অথবা যাচাই করে ঠিক করা রেকর্ডিং <code>--force</code> দিয়ে আবার ইমপোর্ট করুন।</td></tr></table>

<h2>৭. যাচাই ও অনুমোদন</h2><ol>
<li>প্রতিটি শিটের পর অ্যাপে সেই পৃষ্ঠা খুলুন (<code>npm start</code>, ফোনে Expo Go) এবং প্রতিটি আইটেমে ট্যাপ করুন। প্রতিটিতে তার নিজের লেখাটিই বাজতে হবে।</li>
<li>এগুলোও পরীক্ষা করুন: আবার ট্যাপ করলে ক্লিপ শুরু থেকে বাজে; অন্য আইটেমে ট্যাপ করলে ঠিকভাবে বদলায়; ট্যাপ করলে পৃষ্ঠার ব্যাখ্যা থেমে যায়; অ্যাপ ব্যাকগ্রাউন্ডে গেলে আওয়াজ বন্ধ হয়।</li>
<li><b>আগে থেকে থাকা লেকচার-ক্লিপগুলোও</b> একইভাবে শুনুন (পর্ব খ-এর "আগে থেকে আছে" কলাম)। কোনোটি ভুল বা অস্পষ্ট হলে সেই একটি আইটেম আলাদা ফাইলে রেকর্ড করুন, ফাইলের নাম দিন তার অডিও আইডি দিয়ে (যেমন <code>ar__harakat__ba__fatha.wav</code>), এবং ইমপোর্ট করুন: <code>npm run audio:import -- --dir E:/recordings/fix --force --dry-run</code>, তারপর <code>--dry-run</code> ছাড়া। আইডি CSV-তে আছে।</li>
<li>পৃষ্ঠা ঠিক থাকলে কারী সাহেব অনুমোদন দেবেন: <code>docs/audio/curated-arabic-recording-list.csv</code>-এ <code>recorded_by</code> ও <code>approved_by</code> পূরণ করুন। ডেভেলপার কখনো অনুমোদন দেবেন না।</li>
<li><code>npm run content:validate</code> চালান। প্রতিটি শিটের পর বাকি ক্লিপের সংখ্যা কমবে।</li>
<li>ট্র্যাকারে (পর্ব খ) শিটে টিক দিন এবং <code>docs/DEVELOPMENT_PLAN.md</code>-এর পৃষ্ঠাভিত্তিক চেকলিস্ট হালনাগাদ করুন।</li></ol>

<h2>৮. বাংলা পৃষ্ঠা-ব্যাখ্যা (শিক্ষক)</h2><ol>
<li><b>আগে স্ক্রিপ্ট লিখুন।</b> প্রতিটি পৃষ্ঠায় কী শেখানো হয়েছে তা বইয়ের ক্রমে লিখুন, নতুন কোনো নিয়ম যোগ না করে। ছাপা পৃষ্ঠার সাথে মিলিয়ে নিন।</li>
<li>প্রতি পৃষ্ঠার জন্য <b>একটি WAV ফাইল</b> রেকর্ড করুন: ৩০ সেকেন্ড থেকে ৩ মিনিট, শান্ত গতিতে, একই ফোন সেটিং ও একই ঘরে।</li>
<li>প্রতিটি ফাইলের নাম ঠিক পর্ব ঘ-এর মতো দিন (যেমন <code>exp__p005.wav</code>) এবং সবগুলো একটি ফোল্ডারে রাখুন, যেমন <code>E:\\recordings\\explanations\\</code>।</li>
<li>প্রথমে ড্রাই রান, তারপর পুরো ফোল্ডার ইমপোর্ট করুন (নাম দেখে মেলানো হয়, কিছু কাটা হয় না):<br><code>npm run audio:import -- --dir E:/recordings/explanations --set explanations --dry-run</code><br>তারপর একই কমান্ড <code>--dry-run</code> ছাড়া।</li>
<li>অ্যাপে শুনুন (প্রতিটি পৃষ্ঠার ব্যাখ্যা বার), তারপর <code>docs/audio/explanation-recording-list.csv</code>-এ <code>recorded_by</code> / <code>approved_by</code> পূরণ করুন।</li></ol>

<h2>৯. প্রতি শিটের দ্রুত চেকলিস্ট</h2>
<div class="box check">☐ সাউন্ড চেক &nbsp; ☐ শিট রেকর্ড → <code>pNNN.wav</code> &nbsp; ☐ কম্পিউটারে কপি &nbsp; ☐ ড্রাই রান: N ক্লিপ, কোনো warning নেই, প্রথম ও শেষ লেখা মিলেছে &nbsp; ☐ ইমপোর্ট &nbsp; ☐ অ্যাপে শোনা &nbsp; ☐ কারী সাহেবের অনুমোদন &nbsp; ☐ ট্র্যাকারে টিক</div>
<div class="box warn"><b>লক্ষ্য করুন:</b> প্রতিটি শিটে শুধু <b>সেই পৃষ্ঠায় নতুন</b> এবং <b>এখনো বাকি</b> ক্লিপগুলো আছে। আগের পৃষ্ঠায় পড়া হরফ বা শব্দ, আর লেকচার থেকে আগেই পাওয়া ক্লিপ আবার আসে না, তাই শিট ছাপা পৃষ্ঠার চেয়ে অনেক ছোট হতে পারে। প্রুফরিডার পরে কোনো আরবি লেখা সংশোধন করলে তার ক্লিপ আইডি বদলে যাবে। তখন এই নির্দেশিকা আবার তৈরি করে সেই আইটেম আবার রেকর্ড করুন।</div>
"""
    if full:
        first = sheet_pages[0]
        swaps = FULL_SWAPS + [(import_cmd(1, 4), import_cmd(first, len(sheet(first)), sheet(first)[0][0]))]
        for a, b in swaps:
            assert a in block2, a[:60]
            block2 = block2.replace(a, b)
    w(block2)

    # ---------------- Part খ: tracker ----------------
    w('<h2 class="page">পর্ব খ · অগ্রগতি ট্র্যাকার</h2>')
    if full:
        w("<p>\"তালিকার সারি\" হলো পুরো রেকর্ডিং তালিকায় শিটের সারি; শিটের কমান্ডের <code>--start</code> এখান থেকেই আসে।</p>")
    else:
        w("<p>\"বাকি ক্রম\" হলো আজকের হিসাবে বাকি তালিকায় শিটের অবস্থান; শিটগুলো ক্রমমতো ইমপোর্ট করলে প্রতিবার এটি ১ থেকে শুরু হয়।</p>")
    w(f"<table><tr><th>শিট / ফাইল</th><th>{'শিটের আইটেম' if full else 'বাকি আইটেম'}</th><th>আগে থেকে আছে</th>"
      f"<th>{'তালিকার সারি' if full else 'বাকি ক্রম'}</th>"
      "<th>রেকর্ড হয়েছে</th><th>ইমপোর্ট হয়েছে</th><th>অ্যাপে যাচাই</th><th>অনুমোদন (কারী)</th></tr>")
    for p, b in pages.items():
        items, nr = sheet(p), len(b["recorded"])
        np_ = len(items)
        if np_:
            lo, hi = items[0][0], items[-1][0]
            w(f"<tr><td>পৃষ্ঠা {bn(p)} · {take_name(p)}</td><td class='num'>{bn(np_)}</td><td class='num'>{bn(nr)}</td>"
              f"<td class='num'>{bn(lo)}–{bn(hi)}</td><td></td><td>{'' }</td><td></td><td></td></tr>")
        else:
            w(f"<tr><td>পৃষ্ঠা {bn(p)} · শিট নেই</td><td class='num'>০</td><td class='num'>{bn(nr)}</td>"
              f"<td>সব আছে</td><td>—</td><td>—</td><td></td><td></td></tr>")
    w(f"<tr class='total'><td>মোট</td><td class='num'>{bn(on_sheets)}</td><td class='num'>{bn(done)}</td><td colspan='5'></td></tr></table>")

    # ---------------- Part গ: sheets ----------------
    for p in sheet_pages:
        items = sheet(p)
        n = len(items)
        nr = 0 if full else len(pages[p]["recorded"])
        w('<div class="page">')
        w(f'<div class="sheet-head"><span class="l">পর্ব গ · পৃষ্ঠা {bn(p)}</span>'
          f'<span class="r">{bn(n)}টি আইটেম · সেভ করুন {take_name(p)}</span></div>')
        extra = f" · এই পৃষ্ঠার আরও {bn(nr)}টি আগে থেকে আছে, সেগুলো এখানে নেই" if nr else ""
        w(f'<div class="sheet-sub">নম্বর অনুযায়ী পড়ুন (বইয়ের ক্রম: ডান থেকে বাঁয়ে, সারি ধরে), প্রতিটি একবার, এক টানে, প্রতিটির পর প্রায় ২ সেকেন্ড বিরতি, আর কিছু বলবেন না{extra}<br>'
          f"ইমপোর্ট: <code>{esc(import_cmd(p, n, items[0][0] if full else None))}</code></div>")
        w('<div class="items">')
        for i, (_, r) in enumerate(items, 1):
            old = '<span class="old">আগের ক্লিপ</span>' if full and r["status"] == "recorded" else ""
            w(f'<div class="item"><span class="n">{bn(i)}</span><span class="k">{KIND_BN.get(r["kind"], r["kind"])}{old}</span>'
              f'<span class="ar" dir="rtl" lang="ar">{esc(r["arabic_text"])}</span></div>')
        w("</div></div>")

    # ---------------- Part ঘ: explanations ----------------
    w(f'<h2 class="page">পর্ব ঘ · বাংলা ব্যাখ্যা ({bn(len(expl))}টি ফাইল)</h2>')
    w("<p>প্রতি পৃষ্ঠার জন্য একটি ফাইল, ঠিক নিচের নামে। রেকর্ড করার আগে প্রতিটি স্ক্রিপ্ট লিখে ছাপা পৃষ্ঠার সাথে মিলিয়ে নিন।</p>")
    w("<table><tr><th>পৃষ্ঠা</th><th>পাঠ</th><th>ফাইলের নাম</th><th>অবস্থা</th><th>স্ক্রিপ্ট লেখা</th><th>রেকর্ড</th><th>অনুমোদন</th></tr>")
    for r in expl:
        wav = r["file_name"].replace(".m4a", ".wav")
        state = "আছে" if r["status"] == "recorded" else "বাকি"
        w(f"<tr><td class='num'>{bn(r['printed_page'])}</td><td>{esc(r['lesson'])}</td><td><code>{esc(wav)}</code></td>"
          f"<td>{state}</td><td></td><td></td><td></td></tr>")
    w("</table></body></html>")

    out_html.write_text("\n".join(h), encoding="utf-8")
    print(f"Wrote {out_html.relative_to(ROOT)}: {on_sheets} clips on {len(sheet_pages)} sheets, {len(sessions)} sessions.")

    browser = find_browser()
    if not browser:
        print("No Chrome/Edge found; open the HTML and print it to PDF by hand.")
        return
    subprocess.run(
        [browser, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--allow-file-access-from-files",
         f"--print-to-pdf={out_pdf}", out_html.as_uri()],
        check=True, capture_output=True,
    )
    print(f"Wrote {out_pdf.relative_to(ROOT)}")


def find_browser() -> str | None:
    for c in (
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    ):
        if Path(c).exists():
            return c
    return shutil.which("chrome") or shutil.which("msedge") or shutil.which("google-chrome")


if __name__ == "__main__":
    main()
