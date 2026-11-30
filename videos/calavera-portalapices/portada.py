#!/usr/bin/env python3
"""Portada 9:16 del Reel de la calavera portalápices, con el estilo de las portadas de Tirisiti.

Uso: portada.py fotograma.jpg salida.jpg "LÍNEA BLANCA" "LÍNEA ROJA" [escala] [subir] [fuente.ttf]
- escala: tamaño de la foto respecto a la portada (por defecto 0.80), para que el texto no tape la pieza.
- subir: píxeles que sube la foto respecto al centro (por defecto 110).
La fuente por defecto es Anton (Google Fonts, licencia OFL).
Cada línea usa el mayor tamaño que cabe en 960 px de ancho, con un máximo de 260.
"""
import sys
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

W, H = 1080, 1920
BLANCO, ROJO = (255, 255, 255), (255, 59, 48)


def degradado(base, y0, y1, alfa_max, hacia_abajo=True):
    capa = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(capa)
    for y in range(y0, y1):
        t = (y - y0) / max(1, y1 - y0)
        a = t if hacia_abajo else 1 - t
        d.line([(0, y), (W, y)], fill=int(alfa_max * min(1, a * 1.4)))
    negro = Image.new("RGB", (W, H), (0, 0, 0))
    return Image.composite(negro, base, capa)


def main():
    foto, salida, l1, l2 = sys.argv[1:5]
    ESCALA = float(sys.argv[5]) if len(sys.argv) > 5 else 0.80
    SUBIR = int(sys.argv[6]) if len(sys.argv) > 6 else 110
    fuente = sys.argv[7] if len(sys.argv) > 7 else "Anton-Regular.ttf"
    lineas = [(l1, BLANCO), (l2, ROJO)]
    orig = Image.open(foto).convert("RGB").resize((W, H), Image.LANCZOS)
    orig = ImageEnhance.Brightness(orig).enhance(1.35)
    orig = ImageEnhance.Contrast(orig).enhance(1.12)

    # Fondo: la misma foto ampliada y desenfocada; encima, la foto reducida con bordes fundidos
    fondo = ImageEnhance.Brightness(orig.filter(ImageFilter.GaussianBlur(30))).enhance(0.6)
    w, h = round(W * ESCALA), round(H * ESCALA)
    peq = orig.resize((w, h), Image.LANCZOS)
    mascara = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mascara).rectangle([60, 60, w - 60, h - 60], fill=255)
    mascara = mascara.filter(ImageFilter.GaussianBlur(45))
    img = fondo.copy()
    img.paste(peq, ((W - w) // 2, (H - h) // 2 - SUBIR), mascara)

    img = degradado(img, 1180, H, 250)                    # fondo oscuro para el texto de abajo
    img = degradado(img, 0, 330, 170, hacia_abajo=False)  # sombra suave para la marca de arriba
    d = ImageDraw.Draw(img)

    marca = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Bold.otf", 46)
    texto = "PROTOLAB"
    esp = 22
    anchos = [d.textlength(c, font=marca) for c in texto]
    x = (W - (sum(anchos) + esp * (len(texto) - 1))) / 2
    for c, a in zip(texto, anchos):
        d.text((x, 110), c, font=marca, fill=BLANCO)
        x += a + esp

    fuentes = []
    for t, _ in lineas:
        size = 260
        while ImageDraw.Draw(img).textlength(t, font=ImageFont.truetype(fuente, size)) > 960:
            size -= 4
        fuentes.append(ImageFont.truetype(fuente, size))
    altos = [f.getbbox("ÁG")[3] - f.getbbox("ÁG")[1] for f in fuentes]
    y = H - 140 - sum(altos) - 40
    for (t, color), f, alto in zip(lineas, fuentes, altos):
        sombra = Image.new("L", (W, H), 0)
        ImageDraw.Draw(sombra).text(((W - d.textlength(t, font=f)) / 2, y + 6), t, font=f, fill=150)
        img.paste((0, 0, 0), mask=sombra.filter(ImageFilter.GaussianBlur(8)))
        d = ImageDraw.Draw(img)
        d.text(((W - d.textlength(t, font=f)) / 2, y), t, font=f, fill=color)
        y += alto + 40
    img.save(salida, quality=92)
    print(salida, [f.size for f in fuentes])


if __name__ == "__main__":
    main()
