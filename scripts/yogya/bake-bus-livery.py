#!/usr/bin/env python3
"""Trans Jogja bus atlas in the layout of public/logos/tj-bus-*.png (6 rows, 2048x1536).

Yellow and green follow photographs of the fleet; the name is plain lettering, not the official logo.
Routes: Kompas TV route list, March 2026. Usage: python3 scripts/yogya/bake-bus-livery.py
"""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public", "logos")
FONT = "/usr/share/fonts/liberation-sans-fonts/LiberationSans-%s.ttf"
YELLOW, GREEN, LIME, INK, RED, BLUE, AMBER = "#e3a91c", "#0f8a3c", "#8cc63f", "#1c211c", "#d8342b", "#1f5fae", "#ff9a1f"
ROUTES = [("1A", "PRAMBANAN - MALIOBORO"), ("2A", "CONDONGCATUR - MALIOBORO"), ("3A", "CONDONGCATUR - GIWANGAN"),
          ("8", "JOMBOR - JOGOKARYAN"), ("10", "GAMPING - KUSUMANEGARA"), ("11", "GIWANGAN - CONDONGCATUR")]

albedo = Image.new("RGB", (2048, 1536), YELLOW)
glow = Image.new("RGB", (2048, 1536), "black")
A, G = ImageDraw.Draw(albedo), ImageDraw.Draw(glow)


def text(d, box, s, color, style="Bold"):
    x0, y0, x1, y1 = box
    size = int((y1 - y0) * 1.0)
    while size > 8 and ImageFont.truetype(FONT % style, size).getlength(s) > x1 - x0:
        size -= 1
    d.text(((x0 + x1) / 2, (y0 + y1) / 2), s, fill=color, font=ImageFont.truetype(FONT % style, size), anchor="mm")


def name(x, y, size, a, b):
    f = ImageFont.truetype(FONT % "BoldItalic", size)
    A.text((x, y), "Trans", fill=a, font=f, anchor="lm")
    A.text((x + f.getlength("Trans"), y), "Jogja", fill=b, font=f, anchor="lm")


for r, (num, dest) in enumerate(ROUTES):
    y = r * 256
    for i in range(40):  # green rear sweep with lime waves
        A.polygon([(640 + i * 2, y + 256), (760 + i * 4, y), (1024, y), (1024, y + 256)], fill=GREEN) if i == 0 else None
    for k, c in enumerate((LIME, YELLOW)):
        A.line([(700 + t * 8, y + 120 + k * 34 + int(22 * (((t / 20) % 2) - 1) ** 2)) for t in range(41)], fill=c, width=12)
    A.rectangle([0, y + 214, 1024, y + 256], fill=GREEN)
    name(90, y + 108, 104, BLUE, RED)
    text(A, (90, y + 220, 640, y + 248), f"ANGKUTAN PERKOTAAN   ·   JALUR {num}", "white")
    A.ellipse([18, y + 60, 78, y + 120], fill="white", outline=RED, width=5); text(A, (24, y + 76, 72, y + 104), num, RED)
    for x0, x1 in ((1030, 1402), (1410, 1790)):
        A.rectangle([x0 - 6, y, x1 + 6, y + 92], fill="#0b0c0b")
        for d in (A, G):
            text(d, (x0 + 14, y + 20, x0 + 84, y + 74), num, AMBER); text(d, (x0 + 96, y + 26, x1 - 10, y + 66), dest, AMBER)
        A.rectangle([x0 - 6, y + 92, x1 + 6, y + 166], fill=INK if x0 == 1030 else "white")
        name(x0 + 70, y + 130, 50, "white" if x0 == 1030 else BLUE, YELLOW if x0 == 1030 else RED)
        A.rectangle([x0 - 6, y + 166, x1 + 6, y + 256], fill=GREEN)
        A.rectangle([x0 + 90, y + 180, x0 + 280, y + 244], fill="#f2c21a", outline=INK, width=4)
        text(A, (x0 + 100, y + 190, x0 + 270, y + 232), f"AB 7{r}8{r + 2} AK", INK)
    strip = Image.new("RGB", (256, 176), YELLOW)
    f = ImageFont.truetype(FONT % "BoldItalic", 46)
    ImageDraw.Draw(strip).text((128, 88), "TransJogja", fill=GREEN, font=f, anchor="mm")
    albedo.paste(strip.rotate(90, expand=True), (1792, y))
for name_, im in (("albedo", albedo), ("emissive", glow)):
    src = Image.open(f"{ROOT}/tj-bus-{name_}.png").convert("RGB")
    im.paste(src.crop((1968, 0, 2048, 1536)), (1968, 0))  # shared doorway glow column
    im.save(f"{ROOT}/transjogja-bus-{name_}.png", optimize=True)
