"""Extract structured raw content from the Tilawat Qaida DOCX.

Usage:
    python -I scripts/extract/extract_docx.py <path-to-docx> <out-dir>

Outputs (generated -- never edit by hand):
    <out-dir>/pages.json     one entry per book page: printed page number, scan image name,
                             and every positioned text box (text, script, fonts, bbox 0..1
                             relative to the scan image).
    <out-dir>/comments.json  the reviewer comment for each page, split into
                             confirmed corrections and unresolved details.
    <out-dir>/scans/         the page scan PNGs embedded in the DOCX, renamed pNNN.png.

Only the standard library is used. The DOCX is read, never modified.
"""

from __future__ import annotations

import json
import re
import sys
import zipfile
from html import unescape
from pathlib import Path

EMU_PER_PT = 12700
FIRST_PRINTED_PAGE = 5

ARABIC_RE = re.compile(r"[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]")
BENGALI_RE = re.compile(r"[ঀ-৿]")

ANCHOR_RE = re.compile(r"<wp:anchor\b.*?</wp:anchor>", re.S)
RECT_RE = re.compile(r'<v:rect\b[^>]*style="([^"]*)"[^>]*>(.*?)</v:rect>', re.S)
PARA_RE = re.compile(r"<w:p\b[^>]*>(.*?)</w:p>", re.S)
RUN_TEXT_RE = re.compile(r"<w:t(?:\s[^>]*)?>(.*?)</w:t>", re.S)
FONT_RE = re.compile(r'<w:rFonts\b[^>]*?w:(?:cs|ascii|hAnsi)="([^"]+)"')
COMMENT_RE = re.compile(r'<w:comment\b[^>]*w:id="(\d+)"[^>]*>(.*?)</w:comment>', re.S)


def style_pt(style: str, key: str) -> float:
    m = re.search(rf"(?:^|;){key}:(-?[\d.]+)pt", style)
    return float(m.group(1)) if m else 0.0


def classify(text: str) -> str:
    has_ar = bool(ARABIC_RE.search(text))
    has_bn = bool(BENGALI_RE.search(text))
    if has_ar and has_bn:
        return "mixed"
    if has_ar:
        return "ar"
    if has_bn:
        return "bn"
    return "other"


def textbox_text(inner: str) -> str:
    lines = []
    for para in PARA_RE.findall(inner):
        para = para.replace("<w:tab/>", "\t")
        lines.append("".join(unescape(t) for t in RUN_TEXT_RE.findall(para)))
    return "\n".join(lines).strip("\n")


def main(docx_path: str, out_dir: str) -> None:
    out = Path(out_dir)
    (out / "scans").mkdir(parents=True, exist_ok=True)

    with zipfile.ZipFile(docx_path) as z:
        doc = z.read("word/document.xml").decode("utf8")
        rels = z.read("word/_rels/document.xml.rels").decode("utf8")
        comments_xml = z.read("word/comments.xml").decode("utf8")
        rel_map = dict(re.findall(r'Id="([^"]+)"[^>]*Target="([^"]+)"', rels))

        anchors = list(ANCHOR_RE.finditer(doc))
        pages = []
        for idx, a in enumerate(anchors):
            seg_end = anchors[idx + 1].start() if idx + 1 < len(anchors) else len(doc)
            segment = doc[a.end():seg_end]
            anchor = a.group(0)
            embed = re.search(r'r:embed="([^"]+)"', anchor)
            if not embed:
                continue
            ox = int(re.search(r"<wp:positionH[^>]*>\s*<wp:posOffset>(-?\d+)", anchor).group(1)) / EMU_PER_PT
            oy = int(re.search(r"<wp:positionV[^>]*>\s*<wp:posOffset>(-?\d+)", anchor).group(1)) / EMU_PER_PT
            ext = re.search(r'<wp:extent cx="(\d+)" cy="(\d+)"', anchor)
            iw, ih = int(ext.group(1)) / EMU_PER_PT, int(ext.group(2)) / EMU_PER_PT

            boxes = []
            for r in RECT_RE.finditer(segment):
                style, inner = r.group(1), r.group(2)
                text = textbox_text(inner)
                if not text.strip():
                    continue
                left, top = style_pt(style, "left"), style_pt(style, "top")
                w, h = style_pt(style, "width"), style_pt(style, "height")
                fonts = sorted(set(FONT_RE.findall(inner)))
                boxes.append({
                    "text": text,
                    "script": classify(text),
                    "fonts": fonts,
                    "bbox": [round((left - ox) / iw, 4), round((top - oy) / ih, 4),
                             round(w / iw, 4), round(h / ih, 4)],
                })

            # Drop the draft watermark/footer line; it is not book content.
            boxes = [b for b in boxes if not b["text"].startswith("COMPARED EDITABLE DRAFT")]
            boxes.sort(key=lambda b: (round(b["bbox"][1], 2), -b["bbox"][0]))

            n = len(pages)
            printed = FIRST_PRINTED_PAGE + n
            page_id = f"p{printed:03d}"
            target = rel_map[embed.group(1)]
            img_bytes = z.read("word/" + target)
            (out / "scans" / f"{page_id}.png").write_bytes(img_bytes)
            pages.append({
                "id": page_id,
                "docxPage": n + 1,
                "pdfPage": n + 1,
                "printedPage": printed,
                "docxImage": target,
                "boxes": boxes,
            })

    comments = []
    for cid, body in COMMENT_RE.findall(comments_xml):
        paras = [unescape("".join(RUN_TEXT_RE.findall(p))).strip() for p in PARA_RE.findall(body)]
        paras = [p for p in paras if p]
        head = paras[0] if paras else ""
        m = re.search(r"Source PDF page (\d+) / printed page (\d+)", head)
        confirmed, unresolved, other, mode = [], [], [], None
        for p in paras[1:]:
            low = p.lower()
            if low.startswith("confirmed corrections"):
                mode = "c"; continue
            if low.startswith("unresolved source details"):
                mode = "u"; continue
            (confirmed if mode == "c" else unresolved if mode == "u" else other).append(p)
        comments.append({
            "commentId": int(cid),
            "pdfPage": int(m.group(1)) if m else None,
            "printedPage": int(m.group(2)) if m else None,
            "confirmedCorrections": confirmed,
            "unresolved": unresolved,
            "notes": other,
        })

    (out / "pages.json").write_text(json.dumps(pages, ensure_ascii=False, indent=1), encoding="utf8")
    (out / "comments.json").write_text(json.dumps(comments, ensure_ascii=False, indent=1), encoding="utf8")
    total_boxes = sum(len(p["boxes"]) for p in pages)
    print(f"pages={len(pages)} boxes={total_boxes} comments={len(comments)}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
