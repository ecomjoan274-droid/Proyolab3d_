#!/usr/bin/env python3
"""
Copia los servicios, precios, duraciones, horario y valoración de la ficha
de Booksy a la web (archivo precios-booksy.js).

Así basta con cambiar los precios en Booksy: la próxima vez que se ejecute
este script (cada día, automáticamente, con GitHub Actions) la web se pone
al día sola.

Uso:
    python3 sincronizar_booksy.py                 # descarga la ficha de Booksy
    python3 sincronizar_booksy.py --html ficha.html   # usa una copia guardada

Si algo falla (Booksy no responde o ha cambiado su página), el script NO toca
precios-booksy.js: la web sigue mostrando los últimos precios buenos.
Solo usa la biblioteca estándar de Python (no hay que instalar nada).
"""
import datetime
import json
import pathlib
import re
import sys
import urllib.request

URL_BOOKSY = "https://booksy.com/es-es/167425_kiroestetika-olivia_otro_55690_urbanizacion-baradello-sargento"
SALIDA = pathlib.Path(__file__).with_name("precios-booksy.js")
MINIMO_SERVICIOS = 10  # si salen menos, algo ha ido mal y no se guarda nada

DIAS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]


def descargar(url):
    req = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36",
        "Accept-Language": "es-ES,es;q=0.9",
    })
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def datos_nuxt(html):
    """Booksy guarda los datos de la ficha en un JSON 'aplanado' (formato de Nuxt):
    una lista en la que objetos y listas apuntan a otras posiciones de la lista."""
    m = re.search(r'<script[^>]*id="__NUXT_DATA__"[^>]*>(.*?)</script>', html, re.S)
    if not m:
        return None
    plano = json.loads(m.group(1))
    envolturas = {"Reactive", "ShallowReactive", "Ref", "ShallowRef", "EmptyRef", "EmptyShallowRef"}
    memo = {}

    def resolver(i, prof=0):
        if not isinstance(i, int) or isinstance(i, bool) or prof > 80:
            return i
        if i < 0:
            return None
        if i in memo:
            return memo[i]
        v = plano[i]
        if isinstance(v, list):
            if len(v) == 2 and isinstance(v[0], str) and v[0] in envolturas:
                out = resolver(v[1], prof + 1)
            else:
                out = [resolver(x, prof + 1) for x in v]
        elif isinstance(v, dict):
            out = {k: resolver(x, prof + 1) for k, x in v.items()}
        else:
            out = v
        memo[i] = out
        return out

    categorias = []
    for i, v in enumerate(plano):
        if isinstance(v, dict) and {"services", "name", "order"} <= set(v):
            c = resolver(i)
            servicios = c.get("services")
            if isinstance(servicios, list) and servicios and isinstance(servicios[0], dict) and "variants" in servicios[0]:
                categorias.append(c)
    return categorias


def ld_json(html):
    for m in re.finditer(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', html, re.S):
        try:
            d = json.loads(m.group(1))
        except ValueError:
            continue
        if isinstance(d, dict) and "makesOffer" in d:
            return d
    return {}


def texto_limpio(t):
    t = re.sub(r"<[^>]+>", " ", t or "")
    return re.sub(r"\s+", " ", t).strip()


def servicio(s):
    variantes = [v for v in (s.get("variants") or []) if isinstance(v, dict)]
    if not variantes:
        return None
    precios = [v.get("price") for v in variantes if isinstance(v.get("price"), (int, float))]
    duraciones = [v.get("duration") for v in variantes if isinstance(v.get("duration"), int)]
    tipo = variantes[0].get("type")  # X fijo, S "desde", V varía, F gratis, D no se muestra
    desde = tipo == "S" or len(set(precios)) > 1
    return {
        "nombre": (s.get("name") or "").strip(),
        "precio": min(precios) if precios else None,
        "desde": desde,
        "consultar": tipo in ("V", "D") or not precios,
        "duracion": min(duraciones) if duraciones else None,
        "descripcion": texto_limpio(s.get("description")),
    }


def horario(ld):
    dias = {d: [] for d in DIAS}
    for h in ld.get("openingHoursSpecification") or []:
        lista = h.get("dayOfWeek") or []
        lista = [lista] if isinstance(lista, str) else lista
        for d in lista:
            d = d.rsplit("/", 1)[-1]
            if d in dias and h.get("opens") and h.get("closes"):
                dias[d].append([h["opens"][:5], h["closes"][:5]])
    if not any(dias.values()):
        return None
    return [sorted(dias[d]) for d in DIAS]


def extraer(html):
    ld = ld_json(html)
    categorias = []
    for c in sorted(datos_nuxt(html) or [], key=lambda c: c.get("order") or 0):
        items = [x for x in (servicio(s) for s in sorted(c["services"], key=lambda s: s.get("order") or 0)) if x and x["nombre"]]
        if items:
            categorias.append({"categoria": (c.get("name") or "Otros").strip(), "items": items})

    total = sum(len(c["items"]) for c in categorias)
    if total < MINIMO_SERVICIOS:
        raise SystemExit(f"Solo se han encontrado {total} servicios en Booksy: no se cambia nada.")

    # Comprobación cruzada con los datos públicos (schema.org) de la misma página
    oferta = {o.get("name", "").strip(): o.get("price") for o in ld.get("makesOffer") or []}
    distintos = [s["nombre"] for c in categorias for s in c["items"]
                 if s["nombre"] in oferta and isinstance(oferta[s["nombre"]], (int, float))
                 and s["precio"] is not None and abs(oferta[s["nombre"]] - s["precio"]) > 0.001]
    if distintos:
        print("Aviso: precios distintos entre las dos fuentes de Booksy:", ", ".join(distintos))

    nota = ld.get("aggregateRating") or {}
    return {
        "valoracion": {"nota": nota.get("ratingValue"), "resenas": nota.get("reviewCount")} if nota else None,
        "horario": horario(ld),
        "servicios": categorias,
    }


def guardar(datos):
    anterior = None
    if SALIDA.exists():
        m = re.search(r"window\.BOOKSY = (\{.*\});", SALIDA.read_text(encoding="utf-8"), re.S)
        if m:
            anterior = json.loads(m.group(1))
            anterior.pop("actualizado", None)
    if anterior == datos:
        print("Sin cambios en Booksy.")
        return False
    datos = {"actualizado": datetime.date.today().isoformat(), **datos}
    SALIDA.write_text(
        "/* Generado automáticamente por sincronizar_booksy.py a partir de Booksy.\n"
        "   No lo edites a mano: cambia los precios en Booksy. */\n"
        "window.BOOKSY = " + json.dumps(datos, ensure_ascii=False, indent=1) + ";\n",
        encoding="utf-8",
    )
    n = sum(len(c["items"]) for c in datos["servicios"])
    print(f"Actualizado {SALIDA.name}: {len(datos['servicios'])} categorías, {n} servicios.")
    return True


def main():
    if "--html" in sys.argv:
        html = pathlib.Path(sys.argv[sys.argv.index("--html") + 1]).read_text(encoding="utf-8")
    else:
        html = descargar(URL_BOOKSY)
    guardar(extraer(html))


if __name__ == "__main__":
    main()
