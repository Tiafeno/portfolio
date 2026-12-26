"""Portrait tramé en noir et blanc, à la manière des images du Macintosh de 1984.

    python3 scripts/build-portrait.py      (nécessite Pillow)
"""

from pathlib import Path

from PIL import Image, ImageEnhance, ImageOps

PUBLIC = Path(__file__).parent.parent / "public"
CROP = (118, 0, 312, 194)
SIZE = 144

photo = Image.open(PUBLIC / "tiafeno-finel.jpg").convert("L").crop(CROP)
photo = ImageOps.autocontrast(photo.resize((SIZE, SIZE), Image.LANCZOS), cutoff=2)
# Tons moyens éclaircis et traits renforcés : le tramage les assombrit et les adoucit.
photo = photo.point(lambda value: 255 * (value / 255) ** (1 / 1.5))
photo = ImageEnhance.Sharpness(photo).enhance(2)

# Tramage d'Atkinson, celui de MacPaint : il ne diffuse que 6/8 de l'erreur, d'où des blancs francs.
levels = [[float(photo.getpixel((x, y))) for x in range(SIZE)] for y in range(SIZE)]
portrait = Image.new("1", (SIZE, SIZE))
for y in range(SIZE):
    for x in range(SIZE):
        white = levels[y][x] >= 128
        portrait.putpixel((x, y), 255 if white else 0)
        error = (levels[y][x] - (255 if white else 0)) / 8
        for dx, dy in ((1, 0), (2, 0), (-1, 1), (0, 1), (1, 1), (0, 2)):
            if 0 <= x + dx < SIZE and y + dy < SIZE:
                levels[y + dy][x + dx] += error

portrait.save(PUBLIC / "portrait-1bit.png", optimize=True)
