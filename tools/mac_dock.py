# Dock simgeleri (mac-ekran.py kullanır). Günlük araçların simgeleri burada kendi çizimimiz (Apple'ın simgeleri
# değil): macOS biçiminde süper elips "squircle" kutu, yumuşak degrade, üstte ince ışık. Benim projelerimin
# simgeleri kendi dosyalarından gelir; kare ya da saydam olanlar aynı kutuya oturtulur.
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

B = 512  # çizim ölçüsü; dock'a küçültülerek girer
F = r"C:\Windows\Fonts"
P = r"C:\Projeler\Perabayt"
LOGO = os.path.join(P, "perabayt", "logolar", "png")


def yazi(ad, boy):
    return ImageFont.truetype(os.path.join(F, ad), int(boy))


def kutu_maske(n=5.0, pay=0):
    # süper elips |x|^n + |y|^n <= 1, kenar yumuşatma için 4× örnekleyip küçültülür
    k = B * 4
    y, x = np.mgrid[0:k, 0:k].astype(np.float32)
    r = (k - 2 * pay * 4) / 2
    u, v = np.abs((x - k / 2 + 0.5) / r), np.abs((y - k / 2 + 0.5) / r)
    m = ((u ** n + v ** n) <= 1).astype(np.uint8) * 255
    return Image.fromarray(m, "L").resize((B, B), Image.LANCZOS)


MASKE = None


def maske():
    global MASKE
    if MASKE is None:
        MASKE = kutu_maske()
    return MASKE


def degrade(ust, alt, aci=90):
    a, b = np.array(ust, np.float32), np.array(alt, np.float32)
    y, x = np.mgrid[0:B, 0:B].astype(np.float32) / (B - 1)
    t = y if aci == 90 else np.clip(0.5 * x + 0.5 * y, 0, 1)
    c = a[None, None, :] * (1 - t[..., None]) + b[None, None, :] * t[..., None]
    return Image.fromarray(c.astype(np.uint8), "RGB").convert("RGBA")


def kutula(zemin):
    # zemini kutu biçimine kes; üstte çok ince bir ışık, kenarda ince çizgi
    k = Image.new("RGBA", (B, B), (0, 0, 0, 0))
    k.paste(zemin, (0, 0), maske())
    isik = Image.new("RGBA", (B, B), (0, 0, 0, 0))
    ImageDraw.Draw(isik).ellipse([-B * 0.2, -B * 0.75, B * 1.2, B * 0.42], fill=(255, 255, 255, 26))
    bos = Image.new("RGBA", (B, B), (0, 0, 0, 0))
    k.alpha_composite(Image.composite(isik, bos, maske()))
    return k


def golgeli(k, ciz, golge=40):
    # ön plandaki şekle hafif alt gölge ver
    on = Image.new("RGBA", (B, B), (0, 0, 0, 0))
    ciz(ImageDraw.Draw(on))
    sg = Image.new("RGBA", (B, B), (0, 0, 0, 0))
    a = on.getchannel("A").filter(ImageFilter.GaussianBlur(10)).point(lambda v: v * golge // 255)
    sg.putalpha(a)
    k.alpha_composite(sg, (0, 8))
    k.alpha_composite(on)
    return k


# ---- araç simgeleri ----

def dosyalar():
    k = kutula(degrade((250, 250, 252), (226, 228, 234)))
    def c(d):
        d.rounded_rectangle([86, 140, 250, 210], radius=26, fill=(78, 160, 240))
        d.rounded_rectangle([86, 170, 426, 392], radius=30, fill=(98, 178, 248))
        d.rounded_rectangle([86, 196, 426, 392], radius=30, fill=(120, 192, 252))
        d.line([118, 236, 394, 236], fill=(255, 255, 255, 90), width=6)
    return golgeli(k, c)


def tarayici():
    k = kutula(degrade((252, 252, 253), (230, 232, 238)))
    def c(d):
        cx, cy, r = B / 2, B / 2, 176
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(36, 132, 235))
        d.ellipse([cx - r + 14, cy - r + 14, cx + r - 14, cy + r - 14], fill=(58, 156, 245))
        w = (255, 255, 255, 215)
        d.ellipse([cx - r + 14, cy - r + 14, cx + r - 14, cy + r - 14], outline=w, width=9)
        d.ellipse([cx - 70, cy - r + 14, cx + 70, cy + r - 14], outline=w, width=9)
        d.line([cx, cy - r + 14, cx, cy + r - 14], fill=w, width=9)
        d.line([cx - r + 14, cy, cx + r - 14, cy], fill=w, width=9)
        for dy in (-82, 82):
            ww = (r - 14) * (1 - (dy / (r - 14)) ** 2) ** 0.5
            d.line([cx - ww, cy + dy, cx + ww, cy + dy], fill=w, width=8)
    return golgeli(k, c)


def mesajlar():
    k = kutula(degrade((104, 222, 116), (36, 176, 66)))
    def c(d):
        d.ellipse([92, 104, 420, 362], fill="white")
        d.polygon([(150, 318), (118, 410), (230, 352)], fill="white")
    return golgeli(k, c)


def posta():
    k = kutula(degrade((96, 182, 255), (22, 108, 230)))
    def c(d):
        d.rounded_rectangle([96, 150, 416, 362], radius=26, fill="white")
        d.line([108, 166, 256, 276, 404, 166], fill=(170, 200, 235), width=12, joint="curve")
    return golgeli(k, c)


def takvim():
    k = kutula(degrade((255, 255, 255), (238, 239, 242)))
    d = ImageDraw.Draw(k)
    d.text((B / 2, 118), "PER", font=yazi("segoeuib.ttf", 78), fill=(242, 62, 58), anchor="mm")
    d.text((B / 2, 300), "3", font=yazi("segoeuil.ttf", 280), fill=(28, 28, 30), anchor="mm")
    return k


def notlar():
    k = kutula(degrade((255, 255, 255), (244, 244, 246)))
    d = ImageDraw.Draw(k)
    band = Image.new("RGBA", (B, B), (0, 0, 0, 0))
    ImageDraw.Draw(band).rectangle([0, 0, B, 132], fill=(255, 204, 0))
    k.alpha_composite(Image.composite(band, Image.new("RGBA", (B, B), (0, 0, 0, 0)), maske()))
    for i in range(5):
        y = 196 + i * 58
        d.line([62, y, 450, y], fill=(214, 214, 219), width=6)
    for x in range(78, 450, 26):
        d.ellipse([x - 4, 128, x + 4, 136], fill=(190, 150, 0))
    return k


def kod():
    k = kutula(degrade((40, 116, 230), (16, 58, 150), aci=45))
    def c(d):
        d.text((B / 2, B / 2 - 8), "{ }", font=yazi("consolab.ttf", 230), fill="white", anchor="mm")
    return golgeli(k, c, 60)


def terminal():
    k = kutula(degrade((58, 58, 62), (18, 18, 20)))
    d = ImageDraw.Draw(k)
    d.text((92, 250), ">", font=yazi("consolab.ttf", 170), fill=(240, 240, 240), anchor="lm")
    d.rounded_rectangle([196, 300, 312, 322], radius=8, fill=(240, 240, 240))
    return k


def ayarlar():
    k = kutula(degrade((170, 172, 180), (106, 108, 116)))
    def c(d):
        cx, cy = B / 2, B / 2
        dis, ic, n = 170, 132, 12
        pts = []
        for i in range(n * 4):
            a = np.pi * 2 * i / (n * 4)
            r = dis if (i % 4) in (1, 2) else ic
            pts.append((cx + r * np.cos(a), cy + r * np.sin(a)))
        d.polygon(pts, fill=(236, 236, 240))
        d.ellipse([cx - 100, cy - 100, cx + 100, cy + 100], fill=(132, 134, 142))
        d.ellipse([cx - 52, cy - 52, cx + 52, cy + 52], fill=(236, 236, 240))
    return golgeli(k, c)


def indirilenler():
    k = Image.new("RGBA", (B, B), (0, 0, 0, 0))
    d = ImageDraw.Draw(k)
    d.rounded_rectangle([40, 96, 210, 160], radius=24, fill=(74, 150, 232))
    d.rounded_rectangle([40, 128, 472, 430], radius=34, fill=(98, 176, 246))
    d.rounded_rectangle([40, 160, 472, 430], radius=34, fill=(120, 192, 252))
    a = (34, 110, 210)
    d.line([256, 210, 256, 360], fill=a, width=26)
    d.polygon([(186, 300), (326, 300), (256, 380)], fill=a)
    return k


def cop():
    k = Image.new("RGBA", (B, B), (0, 0, 0, 0))
    d = ImageDraw.Draw(k)
    d.rounded_rectangle([96, 64, 416, 104], radius=18, fill=(232, 234, 238, 235))
    d.polygon([(112, 116), (400, 116), (372, 460), (140, 460)], fill=(236, 238, 242, 210))
    for i in range(7):
        x = 150 + i * 36
        d.line([x, 138, x - (x - 256) * 0.08, 440], fill=(170, 174, 184, 220), width=7)
    d.polygon([(112, 116), (400, 116), (372, 460), (140, 460)], outline=(190, 194, 204, 255), width=5)
    return k


# ---- proje simgeleri ----

def dosya_simgesi(yol, zemin=None, olcek=1.0, ico=False, daire=False):
    im = Image.open(yol)
    if ico:
        im.size = max(im.info["sizes"])
    im = im.convert("RGBA")
    if zemin is None:
        k = Image.new("RGBA", (B, B), (0, 0, 0, 0))
        k.paste(im.resize((B, B), Image.LANCZOS), (0, 0), maske())
        return k
    k = kutula(degrade(*zemin))
    s = int(B * olcek)
    im = im.resize((s, s), Image.LANCZOS)
    if daire:  # yuvarlak amblem: köşelerdeki artıkları at
        m = Image.new("L", (s * 4, s * 4), 0)
        ImageDraw.Draw(m).ellipse([s * 4 * 0.035, s * 4 * 0.035, s * 4 * 0.965, s * 4 * 0.965], fill=255)
        a = Image.fromarray(np.minimum(np.array(im.getchannel("A")), np.array(m.resize((s, s), Image.LANCZOS))))
        im.putalpha(a)
    k.alpha_composite(im, ((B - s) // 2, (B - s) // 2))
    return k


def logo(ad):
    return Image.open(os.path.join(LOGO, f"{ad}-simge-180.png")).convert("RGBA").resize((B, B), Image.LANCZOS)


SIMGELER = {
    "dosyalar": dosyalar, "tarayici": tarayici, "mesajlar": mesajlar, "posta": posta, "takvim": takvim,
    "notlar": notlar, "kod": kod, "terminal": terminal,
    "karbon": lambda: logo("karbon"), "hidrojen": lambda: logo("hidrojen"), "oksijen": lambda: logo("oksijen"),
    "peramar": lambda: logo("peramar"), "pera-online": lambda: logo("pera-online"),
    "perasistan": lambda: dosya_simgesi(os.path.join(P, "pera", "arayuz", "pera.ico"), ((52, 54, 58), (20, 20, 22)), 0.78, ico=True),
    "koza": lambda: dosya_simgesi(os.path.join(P, "koza", "app", "public", "icon-512.png")),
    "denetim": lambda: dosya_simgesi(os.path.join(P, "denetim", "icons", "icon-512.png")),
    "les-clefs-dor": lambda: dosya_simgesi(os.path.join(P, "lesclefsdor", "site", "public", "apple-touch-icon.png"), ((24, 64, 50), (8, 30, 23)), 0.84, daire=True),
    "ayarlar": ayarlar, "indirilenler": indirilenler, "cop": cop,
}
_onbellek = {}


def simge(ad, boy):
    if (ad, boy) not in _onbellek:
        _onbellek[(ad, boy)] = SIMGELER[ad]().resize((boy, boy), Image.LANCZOS)
    return _onbellek[(ad, boy)]


if __name__ == "__main__":  # önizleme: bütün simgeler yan yana
    adlar = list(SIMGELER)
    t = Image.new("RGBA", (len(adlar) * 140, 150), (150, 120, 130, 255))
    for i, a in enumerate(adlar):
        t.alpha_composite(simge(a, 128), (i * 140 + 6, 11))
    t.save(os.path.join(os.environ["TEMP"], "dock-simgeler.png"))
