"""Make the English versions of the book covers from the print originals.

    python scripts/build_english_covers.py <Lora.ttf>

Needs Pillow and the Lora variable font (OFL, https://fonts.google.com/specimen/Lora), the covers' own
Latin typeface. Only the Bengali text is replaced; the artwork, Arabic and publisher lines are untouched.
Writes assets/images/cover-{front,back}-en.webp. The English wording is a draft translation of the print.
"""
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

IMAGES = Path(__file__).resolve().parent.parent / 'assets' / 'images'
OUT_SIZE = (1000, 1413)
TEAL, BROWN, INK = (0, 62, 57), (92, 80, 66), (38, 58, 52)
CENTER = 1240
# Boxes are (left, top, right, bottom) in the 2480 x 3505 originals.
FRONT_TITLE, FRONT_SUBTITLE = (450, 1100, 2030, 1385), (850, 1420, 1630, 1565)
BACK_TITLE, BACK_BODY = (680, 1090, 1800, 1270), (580, 1460, 1900, 2060)


def ink_mask(crop):
    """White where there is ink: the paper is bright in red, all text here is dark in it."""
    return crop.getchannel('R').point(lambda v: 255 if v < 212 else 0).filter(ImageFilter.MaxFilter(17))


def erase(img, box, grain_box):
    """Fill the ink with the surrounding paper colour, then add real paper grain from `grain_box`."""
    crop = img.crop(box)
    mask = ink_mask(crop)
    fill = Image.composite(Image.new('RGB', crop.size, crop.resize((1, 1), Image.BOX).getpixel((0, 0))), crop, mask)
    for radius in (160, 80, 80, 40, 40, 40, 20, 20, 20, 10, 10):
        fill = Image.composite(fill.filter(ImageFilter.GaussianBlur(radius)), crop, mask)
    strip = img.crop(grain_box)
    grain = ImageChops.subtract(strip, strip.filter(ImageFilter.GaussianBlur(20)), 1, 128)
    tiled = Image.new('RGB', crop.size)
    flip = False
    for y in range(0, crop.height, grain.height):
        tiled.paste(grain.transpose(Image.FLIP_TOP_BOTTOM) if flip else grain, (0, y))
        flip = not flip
    fill = ImageChops.add(fill, tiled, 1, -128)
    img.paste(Image.composite(fill, crop, mask.filter(ImageFilter.GaussianBlur(3))), box[:2])


def write(img, font_path, text, baseline, size, weight, color):
    font = ImageFont.truetype(font_path, size)
    font.set_variation_by_axes([weight])
    ImageDraw.Draw(img).text((CENTER, baseline), text, font=font, fill=color, anchor='ms')


def front(img, font):
    # The printed Bengali title becomes the small second line, as the English one is on the Bengali cover.
    title = img.crop(FRONT_TITLE)
    alpha = title.getchannel('R').point(lambda v: max(0, min(255, round((215 - v) * 255 / 190))))
    grain = (450, 1720, 2030, 1880)
    erase(img, FRONT_TITLE, grain)
    erase(img, FRONT_SUBTITLE, (850, 1720, 1630, 1880))
    write(img, font, 'Tilawat Qaida', 1335, 232, 700, TEAL)
    small = alpha.crop(alpha.getbbox())
    small = small.resize((680, round(small.height * 680 / small.width)), Image.LANCZOS)
    img.paste(BROWN, (CENTER - small.width // 2, 1435), small)


def back(img, font):
    erase(img, BACK_TITLE, (680, 2100, 1800, 2250))
    erase(img, BACK_BODY, (580, 2100, 1900, 2250))
    write(img, font, 'From Letters to Surahs', 1218, 112, 700, TEAL)
    for baseline, line in (
        (1540, 'First we learn the Arabic letters. We listen to'),
        (1672, 'the teacher say each letter, then say it ourselves.'),
        (1890, 'We read words with Harakat, Tanween and Madd.'),
        (2022, 'Finally, we recite short surahs with the teacher.'),
    ):
        write(img, font, line, baseline, 57, 500, INK)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    for side, edit in (('front', front), ('back', back)):
        img = Image.open(IMAGES / 'cover-photo' / f'Telawat_Qaida_{side.title()}_Cover.jpg.jpeg').convert('RGB')
        edit(img, sys.argv[1])
        out = IMAGES / f'cover-{side}-en.webp'
        img.resize(OUT_SIZE, Image.LANCZOS).save(out, quality=80, method=6)
        print(out.name, out.stat().st_size)


if __name__ == '__main__':
    main()
