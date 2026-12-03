# Compose renders into a labelled sheet on the bench's paper colours.
# Each picture is cropped to its middle 70% across and scaled to 560 px wide, whatever DPR it was rendered at.
# usage: python3 runs/028-foliage/tools/sheet.py OUT.png COLS "label|file.png" "label|file.png" ...
import sys
from PIL import Image, ImageDraw, ImageFont
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', 40)
except Exception: F = ImageFont.load_default()
out, cols = sys.argv[1], int(sys.argv[2]); ims = []
for a in sys.argv[3:]:
    lab, f = a.split('|', 1); im = Image.open(f).convert('RGB'); w, h = im.size
    im = im.crop((int(0.15 * w), int(0.02 * h), int(0.85 * w), int(0.96 * h))); k = 560 / im.size[0]; im = im.resize((560, int(im.size[1] * k)))
    ImageDraw.Draw(im).text((12, 10), lab, fill=(40, 36, 32), font=F); ims.append(im)
w, h = ims[0].size; rows = (len(ims) + cols - 1) // cols
W = Image.new('RGB', (cols * w + 8 * (cols - 1), rows * h + 8 * (rows - 1)), (60, 56, 50))
for i, im in enumerate(ims): W.paste(im, ((i % cols) * (w + 8), (i // cols) * (h + 8)))
W.save(out); print(out, W.size)
