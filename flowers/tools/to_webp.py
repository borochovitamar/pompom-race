"""Turns the PNGs that flowers.py renders into the game's WebP pictures, a little brighter and richer in colour.
usage: to_webp.py PNG_DIR OUT_DIR"""
import glob, os, sys
from PIL import Image, ImageEnhance
for f in glob.glob(sys.argv[1] + '/*.png'):
    im = Image.open(f).convert('RGBA')
    rgb = ImageEnhance.Color(im.convert('RGB')).enhance(1.38).point(lambda v: min(255, round(255 * (v / 255 * 1.17) ** 0.97)))
    rgb.putalpha(im.getchannel('A'))
    rgb.save(os.path.join(sys.argv[2], os.path.basename(f)[:-4] + '.webp'), quality=82, method=6, alpha_quality=88)
