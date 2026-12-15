"""Render the scanned PDF pages to WebP for the Reader's "original page" view.

Usage (needs PyMuPDF + Pillow, e.g. in a throwaway venv):
    python scripts/extract/render_pdf.py <path-to-pdf> <out-dir> [target_height_px]

Writes <out-dir>/p005.webp ... p054.webp (PDF page 1 = printed page 5).
"""

from __future__ import annotations

import io
import sys
from pathlib import Path

import pymupdf
from PIL import Image

FIRST_PRINTED_PAGE = 5


def main(pdf_path: str, out_dir: str, target_h: int = 1600) -> None:
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    doc = pymupdf.open(pdf_path)
    for i, page in enumerate(doc):
        zoom = target_h / page.rect.height
        pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=False)
        img = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
        name = f"p{FIRST_PRINTED_PAGE + i:03d}.webp"
        img.save(out / name, "WEBP", quality=82, method=6)
        print(name, img.size, (out / name).stat().st_size // 1024, "KB")
    print(f"pages={len(doc)}")


if __name__ == "__main__":
    if len(sys.argv) not in (3, 4):
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) == 4 else 1600)
