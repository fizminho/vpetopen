#!/usr/bin/env python3
"""Draw the 12 original creature sprites (16x16 PNGs) into public/sprites/creatures.

All creatures are original designs drawn procedurally: an element-tinted body,
eyes, and stage-scaling features (horns/leaves/sparks). No existing IP.
"""
import os
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sprites", "creatures")
os.makedirs(OUT, exist_ok=True)

PALETTES = {
    "ember": {"body": (230, 90, 40), "accent": (255, 170, 60), "dark": (140, 40, 20)},
    "verdant": {"body": (70, 160, 80), "accent": (150, 220, 110), "dark": (30, 90, 45)},
    "volt": {"body": (240, 200, 50), "accent": (255, 245, 150), "dark": (160, 120, 20)},
}

# per-species shape params: body shape and stage features
SPECIES = {
    # ember line
    "emberling":   ("ember", 1, "blob"),
    "cinderfur":   ("ember", 2, "quadruped"),
    "cindervale":  ("ember", 3, "bipedal"),
    "blazeback":   ("ember", 3, "quadruped"),
    "pyrolet":     ("ember", 4, "bipedal"),
    # verdant line
    "mosslit":     ("verdant", 1, "blob"),
    "sproutle":    ("verdant", 2, "blob"),
    "thicketram":  ("verdant", 3, "bipedal"),
    "barkhorn":    ("verdant", 3, "quadruped"),
    "mossel":      ("verdant", 4, "bipedal"),
    # volt line
    "sparksqueak": ("volt", 1, "blob"),
    "jolthare":    ("volt", 2, "bird"),
    "thunderope":  ("volt", 3, "bipedal"),
    "stormbeak":   ("volt", 3, "bird"),
    "voltip":      ("volt", 4, "bipedal"),
}


def draw(p, el, stage, shape):
    pal = PALETTES[el]
    body, accent, dark = pal["body"], pal["accent"], pal["dark"]
    scale = 4 + stage  # 5..8 px half-width of body
    cx, cy = 8, 11
    d = ImageDraw.Draw(p)

    if shape == "blob":
        d.rectangle((cx - scale, cy - scale + 2, cx + scale, cy + scale - 2), fill=body)
        d.rectangle((cx - scale, cy - scale + 2, cx + scale, cy - scale + 4), fill=accent)
    elif shape == "quadruped":
        d.rectangle((cx - scale, cy - 3, cx + scale, cy + 2), fill=body)
        d.rectangle((cx - scale, cy + 3, cx + scale - 2, cy + 4), fill=dark)  # legs
        d.rectangle((cx + scale - 3, cy - 6, cx + scale + 1, cy - 2), fill=body)  # head
        d.rectangle((cx - scale, cy - 5, cx + scale, cy - 3), fill=accent)  # back stripe
    elif shape == "bird":
        d.rectangle((cx - 3, cy - scale, cx + 3, cy + scale - 3), fill=body)
        d.rectangle((cx - 1, cy - scale - 3, cx + 3, cy - scale), fill=accent)  # head
        d.rectangle((cx + 2, cy - scale - 1, cx + 4, cy - scale + 1), fill=dark)  # beak
        d.rectangle((cx - 5, cy - 2, cx - 3, cy + 2), fill=accent)  # wing
    else:  # bipedal
        d.rectangle((cx - scale + 1, cy - scale, cx + scale - 1, cy + 1), fill=body)
        d.rectangle((cx - 2, cy + 2, cx - 1, cy + 4), fill=dark)
        d.rectangle((cx + 1, cy + 2, cx + 2, cy + 4), fill=dark)
        d.rectangle((cx - scale + 1, cy - scale, cx + scale - 1, cy - scale + 2), fill=accent)

    # eyes
    d.point((cx - 2, cy - scale + 5), fill=(20, 20, 30))
    d.point((cx + 2, cy - scale + 5), fill=(20, 20, 30))

    # stage features: crown/horns/leaf/spark on top
    if stage >= 2:
        d.point((cx, cy - scale - 1), fill=accent)
    if stage >= 3:
        d.rectangle((cx - 3, cy - scale - 2, cx - 2, cy - scale - 1), fill=dark)
        d.rectangle((cx + 2, cy - scale - 2, cx + 3, cy - scale - 1), fill=dark)
    if stage >= 4:
        d.rectangle((cx - 1, cy - scale - 3, cx + 1, cy - scale - 2), fill=accent)
    return p


def draw_shiny(img):
    """Shiny variant: swap the body channel toward a gold tint (kept as a
    separate file; the runtime tints via the dex sparkle overlay)."""
    px = img.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 0 and (r > 180 or g > 180):
                px[x, y] = (min(255, r + 20), min(255, g + 15), max(0, b - 40), a)
    return img


for name, (el, stage, shape) in SPECIES.items():
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    draw(img, el, stage, shape).save(os.path.join(OUT, f"{name}.png"))
    # shiny tint variant, generated from the same draw call (no new IP)
    draw_shiny(draw(Image.new("RGBA", (16, 16), (0, 0, 0, 0)), el, stage, shape)).save(
        os.path.join(OUT, f"{name}_shiny.png"))
    # 2-frame idle sheet: frame 2 is the same drawing shifted down 1px (a bob).
    # Sheet is 32x16 (2 columns); AnimatedSprite cycles it with steps(2).
    sheet = Image.new("RGBA", (32, 16), (0, 0, 0, 0))
    f1 = draw(Image.new("RGBA", (16, 16), (0, 0, 0, 0)), el, stage, shape)
    f2 = draw(Image.new("RGBA", (16, 16), (0, 0, 0, 0)), el, stage, shape)
    f2 = f2.transform((16, 16), Image.AFFINE, (1, 0, 0, 0, 1, -1))  # shift content down 1px
    sheet.paste(f1, (0, 0), f1)
    sheet.paste(f2, (16, 0), f2)
    sheet.save(os.path.join(OUT, f"{name}_idle2.png"))
    print("wrote", name, "(+ shiny, + idle2)")
