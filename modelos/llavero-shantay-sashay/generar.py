"""Llavero de dos caras «Shantay You Stay» / «Sashay Away».

Calca los dos logos de las fotos de referencia (mismas letras, corona, banderas
y barra), los convierte en piezas de color y genera:

  salida/llavero_shantay_sashay.3mf   proyecto para Anycubic Slicer Next (Kobra 3 V2 + ACE Pro)
  salida/llavero_<color>.stl          cada color por separado
  salida/vista_delante.png / vista_detras.png
  salida/comprobaciones.txt

    pip install trimesh shapely manifold3d pillow numpy scipy scikit-image
    python3 generar.py

Cara delantera («Shantay You Stay»): relieve de 0,6 mm encima del cuerpo negro.
Cara trasera («Sashay Away»): incrustada a ras en las 3 primeras capas, en espejo,
de modo que se lee bien al dar la vuelta al llavero. Se imprime plano, sin soportes.
"""
import os
import sys

import manifold3d as m3
import numpy as np
import shapely
import trimesh
from PIL import Image, ImageDraw
from scipy import ndimage
from shapely import affinity
from shapely.geometry import Point, Polygon
from skimage import measure

AQUI = os.path.dirname(os.path.abspath(__file__))
SALIDA = os.path.join(AQUI, "salida")
sys.path.append(os.path.join(AQUI, "..", "bolas-navidad-personaje"))
sys.path.append(os.path.join(AQUI, "..", "perfiles-anycubic"))
from proyecto_3mf import escribir_3mf  # noqa: E402
from kobra3v2 import ajustes_proyecto  # noqa: E402

# ---------------------------------------------------------------- medidas (mm)
ANCHO_LOGO = 70.0          # ancho del logo delantero; el trasero usa la misma escala (misma letra)
CAPA = 0.2
GROSOR = 3.2               # cuerpo negro (16 capas)
INCRUSTADO = 0.6           # cara trasera a ras: capas 1-3
RELIEVE = 0.6              # cara delantera en relieve: capas 17-19
MARGEN = 1.6               # cuerpo negro alrededor de los dibujos
D_AGUJERO, PARED_MIN = 5.0, 2.5
R_CANTO, CHAFLAN = 0.8, 0.4
SEPARACION = 0.4           # hueco negro mínimo entre piezas de color (una línea)
TRAZO = 0.6                # trazo mínimo de color (Arachne lo imprime con boquilla de 0,4)
DENSIDAD_PLA = 1.24

# Huecos del ACE Pro: 1 blanco, 2 ROSA (en lugar del rojo), 3 negro, 4 DORADO (en lugar del azul)
COLORES_ACE = ["#FFFFFF", "#FF2E9A", "#1A1A1A", "#D9A520"]
FIL = {"blanco": 1, "rosa": 2, "negro": 3, "oro": 4}
RGB = {"blanco": (250, 238, 245), "rosa": (255, 46, 154), "negro": (26, 26, 26), "oro": (217, 165, 32)}

REFERENCIAS = {
    "delante": dict(img="referencia_delante.jpg", destellos=[(241, 933), (878, 969)]),
    "detras": dict(img="referencia_detras.jpg", destellos=[(180, 951), (1057, 943)]),
}

PROCESO = {
    "layer_height": "0.2",
    "initial_layer_print_height": "0.2",
    "sparse_infill_density": "100%",
    "sparse_infill_pattern": "zig-zag",
    "top_surface_pattern": "monotonicline",
    "bottom_surface_pattern": "monotonicline",
    "brim_type": "no_brim",
    "enable_support": "0",
    "enable_prime_tower": "1",
    "outer_wall_speed": "60",
    "initial_layer_speed": "40",
    "top_surface_speed": "80",
    "seam_position": "back",
    "elefant_foot_compensation": "0.1",
}


# ---------------------------------------------------------------- calco de la imagen
AMPLIA = 4   # la foto se amplía ×4 (bicúbico) antes de calcar: contornos con precisión de subpíxel


def clasificar(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    oro = (r > 110) & (g > 70) & (r - b > 60) & (g - b > 25)
    oro |= (r > 120) & (g > 95) & (r - b > 25) & (g - b > 12) & (r - g < 75) & (b < 200)  # bolitas pálidas de la corona
    blanco = (g > 140) & (b > 140) & (r > 170) & ~oro
    rosa = (r > 120) & (r - g > 80) & (b > 45) & ~oro & ~blanco
    return {"rosa": rosa, "blanco": blanco, "oro": oro}


def cargar(ruta):
    """Recorta el logo de la foto, lo amplía y devuelve (rgb ampliado, desplazamiento original)."""
    im = Image.open(ruta).convert("RGB")
    a = np.asarray(im).astype(int)
    hay = (a.max(-1) > 70)
    ys, xs = np.nonzero(hay[600:1400])
    y0, y1 = ys.min() + 600 - 20, ys.max() + 600 + 20
    x0, x1 = max(xs.min() - 20, 0), min(xs.max() + 20, im.width)
    rec = im.crop((x0, y0, x1, y1)).resize(((x1 - x0) * AMPLIA, (y1 - y0) * AMPLIA), Image.BICUBIC)
    return np.asarray(rec).astype(int), (x0, y0)


def mascara_a_poligono(mask, escala, origen):
    """Máscara de píxeles (ampliada) -> (Multi)Polygon en mm."""
    suave = np.pad(ndimage.gaussian_filter(mask.astype(float), 1.2), 2)
    area = Polygon()
    for c in measure.find_contours(suave, 0.5):
        if len(c) < 8:
            continue
        x = (c[:, 1] - 2 - origen[0]) / escala
        y = -(c[:, 0] - 2 - origen[1]) / escala
        area = area.symmetric_difference(Polygon(np.c_[x, y]).buffer(0))
    return area.buffer(0).simplify(0.01)


def _sin_hilos(p, area_min=0.15):
    """Quita los salientes de menos de TRAZO de ancho, pero conserva las esquinas vivas de las letras."""
    abierto = p.buffer(-TRAZO / 2).buffer(TRAZO / 2)
    resto = p.difference(abierto).buffer(-0.01).buffer(0.01)
    finos = [q for q in shapely.get_parts(resto) if q.area > area_min]
    return p.difference(shapely.union_all(finos).buffer(0.01)) if finos else p


def separar(p, otros=None):
    """Abre a SEPARACION los huecos entre piezas: la pieza menor cede material solo donde
    está demasiado cerca de una mayor (o de `otros`)."""
    piezas = sorted((q for q in shapely.get_parts(p) if q.geom_type == "Polygon"), key=lambda q: -q.area)
    hechas = []
    for q in piezas:
        cerca = [h for h in hechas if h.distance(q) < SEPARACION]
        if otros is not None and not otros.is_empty and otros.distance(q) < SEPARACION:
            cerca.append(otros)
        if cerca:
            q = q.difference(shapely.union_all(cerca).buffer(SEPARACION + 0.01, quad_segs=16))
        hechas += [r for r in shapely.get_parts(q) if r.geom_type == "Polygon" and not r.is_empty]
    return shapely.union_all(hechas) if hechas else Polygon()


def limpiar(p, min_area=0.4, otros=None):
    p = _sin_hilos(p)
    p = separar(p, otros)
    p = _sin_hilos(p)
    partes = [q for q in shapely.get_parts(p) if q.geom_type == "Polygon" and q.area >= min_area]
    return shapely.union_all(partes) if partes else Polygon()


def tapar_poros(mask, cierre, hueco_max):
    if cierre:
        mask = ndimage.binary_closing(mask, iterations=cierre)
    huecos = ndimage.binary_fill_holes(mask) & ~mask
    et = measure.label(huecos)
    tam = np.bincount(et.ravel())
    return mask | (np.isin(et, np.nonzero(tam < hueco_max)[0]) & (et > 0))


def estrella(c, R=2.3, r=0.75):
    """Destello de cuatro puntas, como los de la imagen."""
    pts = []
    for i in range(8):
        a = np.pi / 2 + i * np.pi / 4
        rr = R if i % 2 == 0 else r
        pts.append((c[0] + rr * np.cos(a), c[1] + rr * np.sin(a)))
    return _sin_hilos(Polygon(pts).buffer(-0.2).buffer(0.2), 0.05)


def calcar():
    """Devuelve {cara: {color: polígono}} centrados en el origen (vistos de frente)."""
    A = AMPLIA
    datos = {k: cargar(os.path.join(AQUI, v["img"])) for k, v in REFERENCIAS.items()}
    # escala común: el logo delantero mide ANCHO_LOGO; el trasero usa la misma (mismo tamaño de letra)
    m0 = clasificar(datos["delante"][0])
    todo = m0["rosa"] | m0["blanco"] | m0["oro"]
    xs = np.nonzero(todo.any(0))[0]
    escala = (xs.max() - xs.min()) / ANCHO_LOGO   # píxeles ampliados por mm
    caras = {}
    for cara, ref in REFERENCIAS.items():
        rgb, (ox, oy) = datos[cara]
        ms = clasificar(rgb)
        yy, xx = np.mgrid[:rgb.shape[0], :rgb.shape[1]]
        # los destellos de la foto son halos borrosos: se borran y se dibuja la estrella limpia
        for (dx, dy) in ref["destellos"]:
            zona = (xx - (dx - ox) * A) ** 2 + (yy - (dy - oy) * A) ** 2 < (30 * A) ** 2
            for color in ("rosa", "blanco"):
                ms[color] &= ~(zona & ~ndimage.binary_opening(ms[color], iterations=6 * A))
        # brillos blancos finos en el borde de las letras: pasan a rosa
        et = measure.label(ms["blanco"])
        tam = np.bincount(et.ravel())
        pequenos = np.isin(et, np.nonzero(tam < 350 * A * A)[0]) & (et > 0)
        ms["blanco"] &= ~pequenos
        ms["rosa"] |= pequenos & ndimage.binary_dilation(ms["rosa"], iterations=3 * A)
        ms["oro"] = tapar_poros(ms["oro"], 3 * A, 400 * A * A)   # la purpurina de la corona deja poros
        ms["rosa"] = tapar_poros(ms["rosa"], 0, 60 * A * A)
        ms["blanco"] = tapar_poros(ms["blanco"], 0, 60 * A * A)
        union = ms["rosa"] | ms["blanco"] | ms["oro"]
        ys, xs = np.nonzero(union)
        origen = ((xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2)
        crudo = {c: mascara_a_poligono(ms[c], escala, origen) for c in ("rosa", "blanco", "oro")}
        polis = {"rosa": limpiar(crudo["rosa"], 1.5)}   # fuera las astillas de la barra entre letras
        # la corona mide 7 mm: se engorda 0,18 mm por lado para que puntas y bolitas se puedan imprimir
        polis["oro"] = limpiar(crudo["oro"].buffer(0.18), 0.3, otros=polis["rosa"])
        estrellas = [estrella((((dx - ox) * A - origen[0]) / escala, -((dy - oy) * A - origen[1]) / escala))
                     for dx, dy in ref["destellos"]]
        blanco = limpiar(crudo["blanco"], 0.3, otros=shapely.union_all([polis["rosa"], polis["oro"]]))
        otros = shapely.union_all([polis["rosa"], polis["oro"], blanco]).buffer(SEPARACION)
        estrellas = [_sin_hilos(e.difference(otros), 0.05) for e in estrellas]
        polis["blanco"] = shapely.union_all([blanco] + estrellas)
        caras[cara] = polis
    return caras, escala / A


# ---------------------------------------------------------------- geometría 3D
def seccion_cs(p):
    contornos = []
    for q in shapely.get_parts(p):
        q = shapely.geometry.polygon.orient(q, 1.0)
        contornos.append(np.asarray(q.exterior.coords[:-1]))
        contornos += [np.asarray(i.coords[:-1]) for i in q.interiors]
    return m3.CrossSection(contornos, m3.FillRule.EvenOdd)


def extruir(p, z0, z1):
    return m3.Manifold.extrude(seccion_cs(p), z1 - z0).translate((0, 0, z0))


def a_trimesh(mf):
    mesh = mf.to_mesh()
    return trimesh.Trimesh(np.asarray(mesh.vert_properties)[:, :3], np.asarray(mesh.tri_verts), process=True)


def contorno_cuerpo(caras, agujero):
    delante = shapely.union_all(list(caras["delante"].values()))
    detras = affinity.scale(shapely.union_all(list(caras["detras"].values())), -1, 1, origin=(0, 0))
    s = shapely.union_all([delante, detras]).buffer(MARGEN + 20.0, quad_segs=32).buffer(-20.0, quad_segs=32)
    s = shapely.union_all([s, Point(agujero).buffer(D_AGUJERO / 2 + PARED_MIN + 0.6, quad_segs=32)])
    s = s.buffer(2.0).buffer(-2.0)        # transición suave hacia la anilla
    s = Polygon(max(shapely.get_parts(s), key=lambda q: q.area).exterior)
    return s.simplify(0.02)


def cuerpo(silueta, agujero):
    """Cuerpo negro con chaflán abajo y canto redondeado arriba, en escalones de capa."""
    trozos = []
    z = 0.0
    while z < GROSOR - 1e-6:
        zc = z + CAPA / 2
        if zc < CHAFLAN:
            d = CHAFLAN - zc
        elif zc > GROSOR - R_CANTO:
            h = zc - (GROSOR - R_CANTO)
            d = R_CANTO - np.sqrt(max(R_CANTO ** 2 - h ** 2, 0))
        else:
            d = 0.0
        trozos.append((z, z + CAPA, d))
        z += CAPA
    mf = None
    for z0, z1, d in trozos:
        sec = silueta.buffer(-d, quad_segs=32) if d > 0 else silueta
        e = extruir(sec, z0 - (0.01 if z0 > 0 else 0), z1 + (0.01 if z1 < GROSOR - 1e-6 else 0))
        mf = e if mf is None else mf + e
    # orificio con chaflán de una capa en cada boca
    ag = Point(agujero)
    mf -= extruir(ag.buffer(D_AGUJERO / 2, quad_segs=48), -1, GROSOR + 1)
    mf -= extruir(ag.buffer(D_AGUJERO / 2 + 0.3, quad_segs=48), -1, CAPA)
    mf -= extruir(ag.buffer(D_AGUJERO / 2 + 0.3, quad_segs=48), GROSOR - CAPA, GROSOR + 1)
    return mf


def construir(caras, silueta, agujero):
    piezas = {}
    negro = cuerpo(silueta, agujero)
    # cara trasera en espejo (al girar el llavero se lee bien), incrustada a ras abajo
    inc = {c: affinity.scale(p, -1, 1, origin=(0, 0)) for c, p in caras["detras"].items()}
    for c, p in inc.items():
        if p.is_empty:
            continue
        hueco = extruir(p, -1, INCRUSTADO)
        negro -= hueco
        piezas[f"detras_{c}"] = (extruir(p, 0, INCRUSTADO), c)
    piezas["cuerpo_negro"] = (negro, "negro")
    for c, p in caras["delante"].items():
        if not p.is_empty:
            piezas[f"delante_{c}"] = (extruir(p, GROSOR, GROSOR + RELIEVE), c)
    return piezas


# ---------------------------------------------------------------- comprobaciones
def comprobar(piezas, silueta, caras, agujero):
    r, ok = [], True

    def linea(bien, texto):
        nonlocal ok
        ok &= bien
        r.append(f"  [{'OK' if bien else 'FALLO'}] {texto}")

    total = None
    for nombre, (mf, color) in piezas.items():
        t = a_trimesh(mf)
        linea(t.is_watertight and t.is_winding_consistent and t.is_volume and str(mf.status()).endswith("NoError"),
              f"{nombre} ({color}): malla cerrada, {len(t.faces)} triángulos, {t.volume / 1000 * DENSIDAD_PLA:.2f} g")
        total = mf if total is None else total + mf
    tt = a_trimesh(total)
    (x0, y0, z0), (x1, y1, z1) = tt.bounds
    linea(abs(z0) < 1e-6 and abs(z1 - GROSOR - RELIEVE) < 1e-3,
          f"Medidas: {x1 - x0:.1f} × {y1 - y0:.1f} × {z1 - z0:.1f} mm")
    vol_suma = sum(a_trimesh(mf).volume for mf, _ in piezas.values())
    linea(abs(vol_suma - tt.volume) < 0.5, f"Las piezas no se solapan (suma {vol_suma:.1f} mm³, unión {tt.volume:.1f} mm³)")
    linea(len(tt.split(only_watertight=False)) == 1, "El llavero entero es una sola pieza")
    ag = Point(agujero).buffer(D_AGUJERO / 2 - 0.01)
    linea(all(not ag.intersects(p) for cara in caras.values() for p in cara.values()),
          f"Orificio Ø{D_AGUJERO:g} mm libre")
    pared = silueta.exterior.distance(Point(agujero)) - D_AGUJERO / 2
    linea(pared >= PARED_MIN, f"Material alrededor del orificio: {pared:.2f} mm (mínimo {PARED_MIN:g})")
    for cara, polis in caras.items():
        borde = min(silueta.exterior.distance(p if cara == "delante" else affinity.scale(p, -1, 1, origin=(0, 0)))
                    for p in polis.values() if not p.is_empty)
        linea(borde >= 1.0, f"{cara}: los dibujos quedan a {borde:.2f} mm del borde (mínimo 1,0)")
        todos = [q for p in polis.values() for q in shapely.get_parts(p)]
        fino = sum(1 for q in todos for f in shapely.get_parts(q.difference(q.buffer(-TRAZO / 2 + 0.01).buffer(TRAZO / 2)))
                   if f.area > 0.15)
        linea(fino == 0, f"{cara}: trazos de color de al menos {TRAZO:g} mm ({fino} zonas finas)")
        cerca = 0
        for i, a in enumerate(todos):
            for b in todos[i + 1:]:
                if a.distance(b) < SEPARACION - 0.02:
                    cerca += 1
        linea(cerca == 0, f"{cara}: piezas de color separadas al menos {SEPARACION:g} mm ({cerca} demasiado juntas)")
    n = tt.face_normals
    # los escalones del chaflán inferior (0,2 mm por capa, 45°) quedan por debajo de z = CHAFLAN
    colgado = (n[:, 2] < -0.75) & (tt.triangles_center[:, 2] > CHAFLAN + 0.01) & (tt.area_faces > 1e-4)
    linea(not colgado.any(), f"Sin voladizos ni techos sueltos por encima del chaflán: sin soportes ({int(colgado.sum())} caras)")
    return ok, r, (x1 - x0, y1 - y0)


# ---------------------------------------------------------------- vistas
def vista(silueta, polis, ruta, agujero, espejo=False, px=24):
    """Dibujo a color de una cara tal como se ve (la trasera, con el llavero girado)."""
    sil = silueta.difference(Point(agujero).buffer(D_AGUJERO / 2, quad_segs=48))   # el orificio, a la vista
    sil = affinity.scale(sil, -1, 1, origin=(0, 0)) if espejo else sil
    x0, y0, x1, y1 = sil.bounds
    m = 4
    W, H = int((x1 - x0 + 2 * m) * px), int((y1 - y0 + 2 * m) * px)
    fondo = (232, 232, 236)
    img = Image.new("RGB", (W, H), fondo)
    d = ImageDraw.Draw(img)

    def pts(coords):
        return [((x - x0 + m) * px, (y1 - y + m) * px) for x, y in coords]

    def pintar(p, color, hueco):
        for q in shapely.get_parts(p):
            if q.is_empty or q.geom_type != "Polygon":
                continue
            d.polygon(pts(q.exterior.coords), fill=color)
            for i in q.interiors:
                d.polygon(pts(i.coords), fill=hueco)

    pintar(sil, RGB["negro"], fondo)
    for c in ("rosa", "blanco", "oro"):
        pintar(polis[c], RGB[c], RGB["negro"])
    img.save(ruta)


# ---------------------------------------------------------------- principal
def main():
    os.makedirs(SALIDA, exist_ok=True)
    caras, escala = calcar()
    # anilla a la izquierda (vista de frente), a media altura de la bandera
    izq = shapely.union_all([shapely.union_all(list(caras["delante"].values())),
                             affinity.scale(shapely.union_all(list(caras["detras"].values())), -1, 1, origin=(0, 0))])
    bx0, by0, bx1, by1 = izq.bounds
    agujero = (bx0 - MARGEN - D_AGUJERO / 2 - 0.4, -0.5)
    silueta = contorno_cuerpo(caras, agujero)
    piezas = construir(caras, silueta, agujero)

    ok, lineas, (ax, ay) = comprobar(piezas, silueta, caras, agujero)
    informe = ["Comprobaciones del llavero Shantay You Stay / Sashay Away (generado por generar.py)", "",
               f"Escala del calco: {escala:.1f} px/mm (logo delantero de {ANCHO_LOGO:g} mm)"] + lineas

    # centra en el origen para el 3MF y los STL
    total = None
    for mf, _ in piezas.values():
        total = mf if total is None else total + mf
    (cx0, cy0, _), (cx1, cy1, _) = a_trimesh(total).bounds
    centro = ((cx0 + cx1) / 2, (cy0 + cy1) / 2, 0)

    por_color = {}
    for nombre, (mf, color) in piezas.items():
        t = a_trimesh(mf).apply_translation([-c for c in centro])
        por_color.setdefault(color, []).append((nombre, t))
    partes = []
    for color, lista in por_color.items():
        trimesh.util.concatenate([t for _, t in lista]).export(os.path.join(SALIDA, f"llavero_{color}.stl"))
        partes += [(nombre, t, FIL[color]) for nombre, t in lista]
    a_trimesh(total).apply_translation([-c for c in centro]).export(os.path.join(SALIDA, "llavero_completo.stl"))

    escribir_3mf(os.path.join(SALIDA, "llavero_shantay_sashay.3mf"),
                 [dict(nombre="Llavero Shantay You Stay - Sashay Away", posicion=(110.0, 127.5), piezas=partes)],
                 ajustes=ajustes_proyecto(COLORES_ACE, PROCESO, torre=(185.0, 160.0)))

    vista(silueta, caras["delante"], os.path.join(SALIDA, "vista_delante.png"), agujero)
    vista(silueta, caras["detras"], os.path.join(SALIDA, "vista_detras.png"), agujero, espejo=True)

    gramos = {c: sum(t.volume for _, t in l) / 1000 * DENSIDAD_PLA for c, l in por_color.items()}
    informe.append("  [INFO] PLA por color (relleno 100 %, sin purga ni torre): " +
                   ", ".join(f"{c} {g:.2f} g" for c, g in gramos.items()) + f"; total {sum(gramos.values()):.1f} g")
    informe.append("")
    informe.append("Resultado: " + ("todas las comprobaciones correctas." if ok else "HAY FALLOS."))
    with open(os.path.join(SALIDA, "comprobaciones.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(informe) + "\n")
    print("\n".join(informe))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
