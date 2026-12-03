# MacBook ekranları: Apple'ın 14 inç MacBook Pro çerçevesinin ekranı birebir 3024×1964 piksel (1512×982 nokta, 2×).
# Her ekran görüntüsü gerçek bir macOS masaüstüne yerleşir: markanın tek tonlu duvar kâğıdı, üstte çentikli menü
# çubuğu (uygulama adı + menüler solda, durum simgeleri ve saat sağda), ortada ekranı dolduran uygulama penceresi
# (web sitelerinde Safari benzeri adres çubuğu), altta buzlu camdan Dock ve içinde benim uygulamalarım; açık olanın
# altında nokta. Çıktı: src/assets/ekran/mac-<ad>.jpg  — çalıştırma: python tools/mac-ekran.py
import os
import shutil
import time
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from mac_dock import simge

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(KOK, "src", "assets")
LOGO = r"C:\Projeler\Perabayt\perabayt\logolar\png"
CIKTI = os.path.join(A, "ekran")
os.makedirs(CIKTI, exist_ok=True)
S = 2  # nokta → piksel
W, H = 1512 * S, 982 * S
MENU = 37 * S  # çentikli Mac'lerde menü çubuğu
CENTIK = (1327, 1697)  # çerçevedeki kamera çentiğinin ekrandaki yatay aralığı (px)
F = r"C:\Windows\Fonts"
yazi = lambda b, kalin=True: ImageFont.truetype(os.path.join(F, "seguisb.ttf" if kalin else "segoeui.ttf"), int(b * S))
yazi_k = lambda b: ImageFont.truetype(os.path.join(F, "segoeuib.ttf"), int(b * S))

# ad, kaynak, renk, başlık, adres (web sitesi mi)
ISLER = [
    ("karbon", "galeri/karbon/1.png", "#7a1f35", "Karbon", None),
    ("hidrojen", "galeri/hidrojen/1.png", "#2f7d32", "Hidrojen", None),
    ("oksijen", "galeri/oksijen/1.png", "#2f6bea", "Oksijen", None),
    ("tourpigo", "work/tourpigo.png", "#8700ff", "Safari", "tourpigo.com"),
    ("peramar", "galeri/peramar/d-kampanya.jpg", "#178a7f", "PERAMAR", None),
    ("pera-online", "galeri/pera-online/d-harita.png", "#e8642c", "Pera Online", None),
    ("perasistan", "projeler/perasistan.jpg", "#1d6fa5", "Perasistan", None),
    ("perabayt", "projeler/perabayt.jpg", "#5d8a00", "Safari", "perabayt.com"),
    ("perart", "projeler/perart.jpg", "#c2410c", "Safari", "perabayt.github.io/perart"),
    ("les-clefs-dor", "projeler/les-clefs-dor.jpg", "#9a7434", "Safari", "perabayt.github.io/les-clefs-dor"),
]
# Dock: solda günlük araçlar, ortada projelerim, ayırıcıdan sonra İndirilenler ve Çöp; açık uygulamaların altında nokta
DOCK = ["dosyalar", "tarayici", "mesajlar", "posta", "takvim", "notlar", "kod", "terminal", "karbon", "hidrojen", "oksijen",
        "peramar", "pera-online", "perasistan", "koza", "denetim", "les-clefs-dor", "ayarlar", "|", "indirilenler", "cop"]
HEP_ACIK = {"dosyalar", "mesajlar", "kod", "terminal"}
MENULER = ["Dosya", "Düzenle", "Görüntü", "Pencere", "Yardım"]
SAFARI_MENU = ["Dosya", "Düzenle", "Görüntü", "Geçmiş", "Yer İşaretleri", "Pencere", "Yardım"]


def hexrgb(h):
    h = h.lstrip("#")
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32)


def duvar(renk):
    # tek tonlu, yumuşak macOS duvar kâğıdı: üstte açık, altta derin; iki geniş, bulanık ışık dalgası
    r = hexrgb(renk) / 255
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    u, v = x / W, y / H
    t = np.clip(0.35 * u + 0.85 * v, 0, 1.2) / 1.2
    acik, koyu = r * 0.62 + 0.38, r * 0.22
    c = acik[None, None, :] * (1 - t[..., None]) + koyu[None, None, :] * t[..., None]
    for cx, cy, rx, ry, g in ((0.25, 0.18, 0.7, 0.35, 0.16), (0.78, 0.7, 0.6, 0.3, -0.12), (0.5, 1.05, 0.9, 0.3, 0.07)):
        d = np.sqrt(((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2)
        c = c + (np.clip(1 - d, 0, 1) ** 2 * g)[..., None]
    c = np.clip(c, 0, 1)
    return Image.fromarray((c * 255).astype(np.uint8), "RGB").convert("RGBA")


def katman(img, ciz):
    k = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ciz(ImageDraw.Draw(k))
    img.alpha_composite(k)


def menu_cubugu(img, uygulama, safari):
    def ciz(d):
        d.rectangle([0, 0, W, MENU], fill=(0, 0, 0, 30))
        y = MENU / 2
        beyaz = (255, 255, 255, 245)
        x = 20 * S
        d.text((x, y), uygulama, font=yazi_k(13.5), fill=beyaz, anchor="lm")
        x += d.textlength(uygulama, font=yazi_k(13.5)) + 20 * S
        for mm in (SAFARI_MENU if safari else MENULER):
            w = d.textlength(mm, font=yazi(13.5, False))
            if x + w > CENTIK[0] - 20 * S:
                break
            d.text((x, y), mm, font=yazi(13.5, False), fill=beyaz, anchor="lm")
            x += w + 19 * S
        # sağ: saat, pil, wi-fi, arama
        x = W - 18 * S
        d.text((x, y), "Per 3 Ara  09:41", font=yazi(13.5, False), fill=beyaz, anchor="rm")
        x -= d.textlength("Per 3 Ara  09:41", font=yazi(13.5, False)) + 22 * S
        # pil
        d.rounded_rectangle([x - 24 * S, y - 6 * S, x, y + 6 * S], radius=3.5 * S, outline=beyaz, width=int(1.3 * S))
        d.rounded_rectangle([x - 22 * S, y - 4 * S, x - 6 * S, y + 4 * S], radius=2 * S, fill=beyaz)
        d.rounded_rectangle([x + 1.5 * S, y - 2.5 * S, x + 3 * S, y + 2.5 * S], radius=1 * S, fill=(255, 255, 255, 170))
        x -= 44 * S
        # wi-fi
        for rr in (10, 6.6, 3.2):
            d.arc([x - rr * S, y + 5 * S - rr * S, x + rr * S, y + 5 * S + rr * S], 225, 315, fill=beyaz, width=int(1.6 * S))
        d.ellipse([x - 1.4 * S, y + 3.6 * S, x + 1.4 * S, y + 6.4 * S], fill=beyaz)
        x -= 34 * S
        # arama
        d.ellipse([x - 6 * S, y - 6 * S, x + 3 * S, y + 3 * S], outline=beyaz, width=int(1.5 * S))
        d.line([x + 2 * S, y + 2 * S, x + 6 * S, y + 6 * S], fill=beyaz, width=int(1.7 * S))
    katman(img, ciz)


def kaynak_ac(kaynak, oran_alt):
    im = Image.open(os.path.join(A, kaynak)).convert("RGB")
    iw, ih = im.size
    if iw / ih < oran_alt:  # uzun (dikey) sayfa: üstten kırp
        im = im.crop((0, 0, iw, int(iw / oran_alt)))
    return im


def pencere(kaynak, baslik, adres, en_g, en_y):
    ust = (52 if adres else 30) * S
    R = 12 * S
    im = kaynak_ac(kaynak, en_g / (en_y - ust))
    oran = im.width / im.height
    g = en_g
    y = round(g / oran)
    if y + ust > en_y:
        y = en_y - ust
        g = round(y * oran)
    im = im.resize((g, y), Image.LANCZOS)
    p = Image.new("RGBA", (g, y + ust), (0, 0, 0, 0))
    d = ImageDraw.Draw(p)
    d.rounded_rectangle([0, 0, g - 1, y + ust - 1], radius=R, fill=(246, 246, 247, 255) if adres else (236, 236, 238, 255))
    p.paste(im, (0, ust))
    maske = Image.new("L", p.size, 0)
    ImageDraw.Draw(maske).rounded_rectangle([0, 0, g - 1, y + ust - 1], radius=R, fill=255)
    p.putalpha(maske)
    d = ImageDraw.Draw(p)
    d.line([0, ust - 1, g, ust - 1], fill=(0, 0, 0, 30), width=S)
    for i, c in enumerate(((255, 95, 87), (254, 188, 46), (40, 200, 64))):
        cx, cy = (20 + i * 20) * S, ust / 2
        d.ellipse([cx - 6 * S, cy - 6 * S, cx + 6 * S, cy + 6 * S], fill=c + (255,), outline=tuple(int(v * 0.85) for v in c) + (255,), width=1)
    gri = (60, 60, 67, 255)
    if adres:
        # geri/ileri, adres hapı (kilit + alan adı), sağda paylaş ve yeni sekme
        cy = ust / 2
        for i, yon in enumerate((1, -1)):
            cx = (96 + i * 26) * S
            d.line([cx + yon * 3 * S, cy - 6 * S, cx - yon * 3 * S, cy, cx + yon * 3 * S, cy + 6 * S], fill=gri if i == 0 else (60, 60, 67, 110), width=int(1.8 * S), joint="curve")
        pw = min(620 * S, int(g * 0.46))
        d.rounded_rectangle([g / 2 - pw / 2, cy - 16 * S, g / 2 + pw / 2, cy + 16 * S], radius=9 * S, fill=(229, 229, 232, 255))
        tw = d.textlength(adres, font=yazi(13, False))
        kx = g / 2 - tw / 2 - 12 * S
        d.rounded_rectangle([kx - 4.5 * S, cy - 1 * S, kx + 4.5 * S, cy + 6 * S], radius=1.5 * S, fill=gri)
        d.arc([kx - 3.2 * S, cy - 6.5 * S, kx + 3.2 * S, cy + 1 * S], 180, 360, fill=gri, width=int(1.4 * S))
        d.text((g / 2 + 6 * S, cy), adres, font=yazi(13, False), fill=gri, anchor="mm")
        for i in range(2):
            cx = g - (54 - i * 30) * S
            if i == 0:
                d.rounded_rectangle([cx - 5 * S, cy - 3 * S, cx + 5 * S, cy + 7 * S], radius=2 * S, outline=gri, width=int(1.5 * S))
                d.line([cx, cy - 8 * S, cx, cy + 2 * S], fill=gri, width=int(1.5 * S))
                d.line([cx - 3 * S, cy - 5 * S, cx, cy - 8 * S, cx + 3 * S, cy - 5 * S], fill=gri, width=int(1.5 * S))
            else:
                d.line([cx - 6 * S, cy, cx + 6 * S, cy], fill=gri, width=int(1.6 * S))
                d.line([cx, cy - 6 * S, cx, cy + 6 * S], fill=gri, width=int(1.6 * S))
    else:
        d.text((g / 2, ust / 2), baslik, font=yazi(13), fill=(70, 70, 76, 255), anchor="mm")
    return p


def golge(p, buyuk=34 * S, ofset=14 * S, guc=120):
    a = p.getchannel("A")
    pay = buyuk * 2
    s = Image.new("RGBA", (p.width + pay * 2, p.height + pay * 2), (0, 0, 0, 0))
    m = Image.new("L", s.size, 0)
    m.paste(a, (pay, pay + ofset))
    m = m.filter(ImageFilter.GaussianBlur(buyuk)).point(lambda v: v * guc // 255)
    s.putalpha(m)
    return s, pay


DOCK_IK = 48 * S
DOCK_ARA = 5 * S
DOCK_PAY = 5 * S
DOCK_ALT = 5 * S
DOCK_AYIRICI = 17 * S


def dock(img, etkin):
    adlar = [a for a in DOCK if a != "|"]
    gw = len(adlar) * DOCK_IK + (len(adlar) - 1) * DOCK_ARA + 2 * DOCK_PAY + DOCK_AYIRICI * DOCK.count("|")
    gy = DOCK_IK + 2 * DOCK_PAY
    x0, y0 = (W - gw) // 2, H - gy - DOCK_ALT
    kutu = (x0, y0, x0 + gw, y0 + gy)
    # buzlu cam: arkadaki duvarın bulanık ve açılmış kopyası, ince kenar
    arka = img.crop(kutu).filter(ImageFilter.GaussianBlur(22 * S))
    arka = Image.blend(arka, Image.new("RGBA", arka.size, (255, 255, 255, 255)), 0.32)
    maske = Image.new("L", arka.size, 0)
    ImageDraw.Draw(maske).rounded_rectangle([0, 0, gw - 1, gy - 1], radius=17 * S, fill=255)
    img.paste(arka, kutu[:2], maske)
    katman(img, lambda d: d.rounded_rectangle(kutu, radius=17 * S, outline=(255, 255, 255, 120), width=S))
    d = ImageDraw.Draw(img)
    acik = HEP_ACIK | {etkin}
    x = x0 + DOCK_PAY
    for ad in DOCK:
        if ad == "|":
            ax = x - DOCK_ARA / 2 + DOCK_AYIRICI / 2
            katman(img, lambda dd: dd.line([ax, y0 + 9 * S, ax, y0 + gy - 9 * S], fill=(0, 0, 0, 55), width=S))
            x += DOCK_AYIRICI
            continue
        ik = simge(ad, DOCK_IK)
        sg, pay = golge(ik, buyuk=3 * S, ofset=2 * S, guc=110)
        img.alpha_composite(sg, (x - pay, y0 + DOCK_PAY - pay))
        img.alpha_composite(ik, (x, y0 + DOCK_PAY))
        if ad in acik:
            cx, cy = x + DOCK_IK / 2, y0 + gy - 2.4 * S
            d.ellipse([cx - 1.8 * S, cy - 1.8 * S, cx + 1.8 * S, cy + 1.8 * S], fill=(30, 30, 30, 210))
        x += DOCK_IK + DOCK_ARA
    return y0


def ekran(ad, kaynak, renk, baslik, adres):
    img = duvar(renk)
    dock_ust = H - (DOCK_IK + 2 * DOCK_PAY) - DOCK_ALT
    ust, alt = MENU + 6 * S, dock_ust - 8 * S
    en_g, en_y = W - 2 * 8 * S, alt - ust
    p = pencere(kaynak, baslik, adres, en_g, en_y)
    px, py = (W - p.width) // 2, ust + (en_y - p.height) // 2
    s, pay = golge(p)
    img.alpha_composite(s, (px - pay, py - pay))
    img.alpha_composite(p, (px, py))
    katman(img, lambda d: d.rounded_rectangle([px, py, px + p.width - 1, py + p.height - 1], radius=12 * S, outline=(0, 0, 0, 40), width=1))
    menu_cubugu(img, baslik, bool(adres))
    etkin = ad.rsplit("-", 1)[0] if ad[-1].isdigit() else ad
    if adres:
        etkin = "tarayici"
    dock(img, etkin)
    hedef = os.path.join(CIKTI, f"mac-{ad}.jpg")
    gecici = os.path.join(os.environ.get("TEMP", CIKTI), f"mac-{ad}.jpg")
    img.convert("RGB").save(gecici, quality=93)
    for deneme in range(60):  # geliştirme sunucusu dosyayı okurken kısa süre kilitli kalabilir
        try:
            shutil.copyfile(gecici, hedef)
            break
        except OSError:
            if deneme == 59:
                raise
            time.sleep(0.5)
    os.remove(gecici)
    print(ad, p.size)


# vaka sayfalarındaki MacBook sahnesi: galerideki her masaüstü ekranı ayrı kare (mac-<slug>-<n>.jpg)
GALERI = {"karbon": ("#7a1f35", "Karbon"), "hidrojen": ("#2f7d32", "Hidrojen"), "oksijen": ("#2f6bea", "Oksijen"),
          "peramar": ("#178a7f", "PERAMAR"), "pera-online": ("#e8642c", "Pera Online"),
          "denetim-cebi": ("#14866a", "Denetim Cebi")}
for slug, (renk, baslik) in GALERI.items():
    klasor = os.path.join(A, "galeri", slug)
    dosyalar = sorted((f for f in os.listdir(klasor) if not f.startswith("m-") and f.lower().endswith((".png", ".jpg"))), key=lambda f: (len(f), f))
    for n, f in enumerate(dosyalar, 1):
        ISLER.append((f"{slug}-{n}", f"galeri/{slug}/{f}", renk, baslik, None))

import sys
secili = sys.argv[1:]
for is_ in ISLER:
    if not secili or is_[0] in secili:
        ekran(*is_)
