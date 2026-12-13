"""Draw Rakk's app icons: a loaded barbell in the app's plate colours on its iron background.
Usage: python3 tools/make-icons.py   (writes icons/*.png)"""
from PIL import Image, ImageDraw

IRON = (18, 21, 26)
BONE = (233, 231, 225)
BLUE, YELLOW, RED = (43, 92, 196), (229, 176, 21), (192, 52, 44)
S = 1024

def art():
    im = Image.new("RGB", (S, S), IRON)
    d = ImageDraw.Draw(im)
    cy = S // 2
    # bar shaft and sleeves
    d.rounded_rectangle((150, cy - 14, S - 150, cy + 14), 10, fill=BONE)
    # plates, inner to outer, mirrored. (width, height, colour)
    plates = [(62, 380, BLUE), (52, 300, YELLOW), (42, 210, RED)]
    x = 330
    for w, h, c in plates:
        for left in (x - w, S - x):
            d.rounded_rectangle((left, cy - h // 2, left + w, cy + h // 2), 12, fill=c)
        x -= w + 10
    # collars
    for left in (338, S - 338 - 18):
        d.rounded_rectangle((left, cy - 40, left + 18, cy + 40), 5, fill=BONE)
    return im

big = art()
for name, size in [("icon-512.png", 512), ("icon-192.png", 192), ("apple-touch-icon.png", 180),
                   ("icon-maskable-512.png", 512)]:
    big.resize((size, size), Image.LANCZOS).save("icons/" + name, optimize=True)
print("icons written")
