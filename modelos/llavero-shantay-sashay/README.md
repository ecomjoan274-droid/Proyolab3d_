# Llavero «Shantay You Stay» / «Sashay Away»

Llavero de dos caras a 4 colores:

- **Delante:** «Shantay You Stay», en relieve de 0,6 mm sobre el cuerpo negro.
- **Detrás:** «Sashay Away», incrustado a ras en las 3 primeras capas. Va en espejo para que se lea bien al girar el llavero.

Los dos logos están **calcados de las imágenes originales** (`referencia_delante.jpg` y `referencia_detras.jpg`), así que conservan la misma letra, la barra rosa, las banderas de cuadros blancos y negros, la corona dorada sobre cada S y los destellos.
La foto se amplía ×4 antes de calcar para que los contornos salgan finos. Los cuadros negros y el contorno negro de las letras son el propio cuerpo del llavero.

| | |
|---|---|
| Proyecto para el laminador | `salida/llavero_shantay_sashay.3mf` |
| Vistas | `salida/vista_delante.png` y `salida/vista_detras.png` (la de detrás, tal como se ve al girarlo) |
| STL por color | `salida/llavero_negro.stl`, `_rosa`, `_blanco` y `_oro` (y `llavero_completo.stl` de una pieza) |
| Medidas | 82,6 × 22 × 3,8 mm (logo de 70 mm de ancho) |
| Orificio | Ø 5 mm a la izquierda, con 3,1 mm de material alrededor |
| PLA | unos 5,5 g (relleno al 100 %, sin contar purga ni torre) |

## Capas (0,20 mm)

| Altura | Capas | Qué se imprime |
|---|---|---|
| 0 – 0,6 mm | 1-3 | Cara trasera a ras: rosa, blanco, dorado y negro |
| 0,6 – 3,2 mm | 4-16 | Solo negro |
| 3,2 – 3,8 mm | 17-19 | Cara delantera en relieve: rosa, blanco y dorado |

Se imprime plano, sin soportes. La cara trasera queda lisa contra la cama (con una placa texturizada sale con ese acabado).

## Filamentos del ACE Pro

| Hueco | Color | Partes |
|---|---|---|
| 1 | Blanco | cuadros de las banderas y destellos |
| 2 | **Rosa** (en lugar del rojo de otros proyectos) | letras y barra |
| 3 | Negro | cuerpo |
| 4 | **Dorado / amarillo** (en lugar del azul) | corona |

Si cargas los colores en otros huecos, cambia el filamento de cada parte en el laminador.

## Ajustes respecto al original para que se pueda imprimir

- **Corona:** mide solo 7 mm de ancho, así que se engorda 0,18 mm por cada lado. Así las cinco puntas y sus bolitas salen con la boquilla de 0,4. Los puntitos oscuros de la purpurina se rellenan.
- **Destellos:** en la foto son halos borrosos. Se sustituyen por estrellas de cuatro puntas limpias, en el mismo sitio.
- **Trazos y huecos:** ningún trazo de color baja de 0,6 mm y ningún hueco negro entre piezas baja de 0,4 mm. Solo se toca el borde de la pieza menor, y solo donde estaban demasiado juntas.
- Se quitan las astillas sueltas de menos de 1,5 mm² y los reflejos blancos del borde de las letras, que pasan a rosa.

## Comprobaciones (`salida/comprobaciones.txt`)

Mallas cerradas, piezas de color sin solapes, llavero de una sola pieza, orificio libre, dibujos a 1,57 mm del borde como mínimo, trazos ≥ 0,6 mm, huecos ≥ 0,4 mm y sin voladizos.

## Pendiente

- **Laminar en Anycubic Slicer Next** para ver los gramos y el tiempo reales. Con 4 colores en las capas 1-3 y 17-19 habrá bastante purga. No lo he podido laminar aquí.
- **Impresión de prueba:** sobre todo la primera capa, porque los detalles de la cara trasera se imprimen directamente sobre la cama.

## Regenerar

```
pip install trimesh shapely manifold3d pillow numpy scipy scikit-image
python3 generar.py
```

El tamaño se cambia con `ANCHO_LOGO` al principio de `generar.py`.
