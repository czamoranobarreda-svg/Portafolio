#!/usr/bin/env python3
"""Refresca galerias desde Webportafolio/Originales (el usuario agrego imagenes).
Preserva hero.png (recortado) y los cover.jpg elegidos. Excluye croquis.
Anade TFM (PDF -> imagenes) y regenera cover de Casa Santa Marcela con Render-05."""
from PIL import Image, ImageOps
import fitz, os, glob, json, shutil

SRC = "/Users/camilo/Desktop/CAMILO/Webportafolio/Originales"
OUT = "assets/img"
PAPER = (246, 245, 241); MAXED = 2000; Q = 90

def save_opt(im, base, keep_alpha=False, maxe=MAXED):
    im = ImageOps.exif_transpose(im); w, h = im.size; s = min(1.0, maxe / max(w, h))
    if s < 1.0: im = im.resize((round(w * s), round(h * s)), Image.LANCZOS)
    ha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
    if keep_alpha and ha:
        im = im.convert("RGBA"); d = base + ".png"; im.save(d, "PNG", optimize=True)
    else:
        if ha:
            im = im.convert("RGBA"); bg = Image.new("RGB", im.size, PAPER); bg.paste(im, mask=im.split()[-1]); im = bg
        else: im = im.convert("RGB")
        d = base + ".jpg"; im.save(d, "JPEG", quality=Q, optimize=True, progressive=True)
    return os.path.basename(d)

def proc(path, ddir, name):
    os.makedirs(ddir, exist_ok=True); ext = os.path.splitext(path)[1].lower(); base = os.path.join(ddir, name)
    if ext == ".gif":
        im = Image.open(path)
        if getattr(im, "is_animated", False):
            shutil.copy2(path, base + ".gif"); return os.path.basename(base + ".gif")
        return save_opt(im.convert("RGBA"), base)
    return save_opt(Image.open(path), base)

def pdf_imgs(pdf, ddir, prefix, dpi=150):
    os.makedirs(ddir, exist_ok=True); doc = fitz.open(pdf); out = []; mat = fitz.Matrix(dpi / 72, dpi / 72)
    for i, pg in enumerate(doc, 1):
        px = pg.get_pixmap(matrix=mat, alpha=False)
        im = Image.frombytes("RGB", (px.width, px.height), px.samples)
        out.append(save_opt(im, os.path.join(ddir, f"{prefix}-{i:02d}")))
    doc.close(); return out

def imgs_in(folder):
    e = (".png", ".jpg", ".jpeg", ".gif")
    return [f for f in sorted(os.listdir(folder)) if not f.startswith(".") and f.lower().endswith(e)]

def clear(ddir):
    for f in glob.glob(os.path.join(ddir, "img-*.*")) + glob.glob(os.path.join(ddir, "pag-*.*")):
        os.remove(f)

manifest = {}

# maqueta-virtual (subcarpetas 1-4)
slug = "maqueta-virtual"; dd = os.path.join(OUT, slug); clear(dd); order = []
for sub in ["1", "2", "3", "4"]:
    p = os.path.join(SRC, "04-maqueta-virtual", sub)
    if os.path.isdir(p):
        for f in imgs_in(p): order.append(os.path.join(p, f))
manifest[slug] = [proc(s, dd, f"img-{i:02d}") for i, s in enumerate(order, 1)]

flat = {"casa-el-maiten": "02-casa-el-maiten", "cocina-puerto-varas": "03-cocina-puerto-varas",
        "cafeteria-madrid": "07-cafeteria-madrid", "casa-santa-marcela": "08-casa-santa-marcela",
        "fuente-de-soda": "12-fuente-de-soda", "miniaturas-ia": "13-miniaturas-ia"}
for slug, folder in flat.items():
    p = os.path.join(SRC, folder); dd = os.path.join(OUT, slug); clear(dd)
    manifest[slug] = [proc(os.path.join(p, f), dd, f"img-{i:02d}") for i, f in enumerate(imgs_in(p), 1)]

slug = "visualizacion-interior"; dd = os.path.join(OUT, slug); clear(dd); imgs = []; i = 1
for sub in ["espacio-terracota", "living", "dormitorio", "cocina-floral"]:
    p = os.path.join(SRC, "06-visualizacion-interior", sub)
    if os.path.isdir(p):
        for f in imgs_in(p): imgs.append(proc(os.path.join(p, f), dd, f"img-{i:02d}")); i += 1
manifest[slug] = imgs

slug = "mi-parque"; dd = os.path.join(OUT, slug); clear(dd)
pdfs = sorted([f for f in os.listdir(os.path.join(SRC, "01-mi-parque")) if f.lower().endswith(".pdf")])
imgs = []
for idx, pf in enumerate(pdfs, 1):
    imgs += pdf_imgs(os.path.join(SRC, "01-mi-parque", pf), dd, f"pag-{idx:02d}")
manifest[slug] = imgs

labels = {"patagonia-chile": "Patagonia, Chile", "catedral-marmol-chile": "Catedral de Marmol, Chile",
          "san-sebastian": "San Sebastian", "santander": "Santander", "alicante": "Alicante",
          "malaga": "Malaga", "segovia-espana": "Segovia", "museo-geominero-madrid": "Museo Geominero, Madrid"}
photo = {}
for sub in labels:
    p = os.path.join(SRC, "11-fotografia", sub)
    if os.path.isdir(p):
        dd = os.path.join(OUT, "fotografia", sub); clear(dd)
        photo[sub] = {"label": labels[sub], "images": [proc(os.path.join(p, f), dd, f"img-{i:02d}") for i, f in enumerate(imgs_in(p), 1)]}
manifest["fotografia"] = photo

# TFM (presentacion -> imagenes)
tfm_pdf = "/Users/camilo/Desktop/CAMILO/Webportafolio/Presentación_TFM_Camilo.pdf"
dd = os.path.join(OUT, "tfm"); clear(dd)
manifest["tfm"] = pdf_imgs(tfm_pdf, dd, "img", dpi=140)
shutil.copy2(tfm_pdf, "assets/cv/Presentacion-TFM-Camilo.pdf")

# Cover Casa Santa Marcela -> Render-05.png
save_opt(Image.open(os.path.join(SRC, "08-casa-santa-marcela/Render-05.png")),
         os.path.join(OUT, "casa-santa-marcela", "cover"))

with open("assets/manifest.js", "w") as fh:
    fh.write("window.MANIFEST = " + json.dumps(manifest, ensure_ascii=False, indent=2) + ";\n")

for k in manifest:
    if k == "fotografia": print("fotografia:", {s: len(manifest[k][s]["images"]) for s in manifest[k]})
    else: print(k, len(manifest[k]))
