# Reels: calavera portalápices

Dos Reels del portalápices de calavera (PLA negro seda). Los vídeos vienen ya montados (1080x1920, 30 fps).

| Reel | Vídeo | Duración | Portada |
|---|---|---|---|
| "Nadie toca mis bolis" | `Protolab3D_Calavera_Nadie_toca_mis_bolis.mp4` | 18,5 s | fotograma de 2,2 s |
| "¿Muerde?" | `Protolab3D_Calavera_Muerde.mp4` | 17,5 s | fotograma de 13,0 s |

Las descripciones están en `descripcion_nadie_toca_mis_bolis.md` y `descripcion_muerde.md`.

## Portadas

`portada.py` crea la portada 9:16 con el mismo estilo que las de Tirisiti: "PROTOLAB" arriba y dos líneas abajo, la primera en blanco y la segunda en rojo. La foto se aclara, se reduce y se coloca sobre una copia desenfocada de sí misma para que el texto no tape la calavera. La fuente es Anton, de Google Fonts.

```bash
ffmpeg -ss 2.2 -i Protolab3D_Calavera_Nadie_toca_mis_bolis.mp4 -frames:v 1 -q:v 2 f_bolis.jpg
python3 portada.py f_bolis.jpg portada_bolis.jpg "NADIE TOCA" "MIS BOLIS" 0.80 110 Anton-Regular.ttf
ffmpeg -ss 13.0 -i Protolab3D_Calavera_Muerde.mp4 -frames:v 1 -q:v 2 f_muerde.jpg
python3 portada.py f_muerde.jpg portada_muerde.jpg "¿MUERDE?" "SOLO GUARDA BOLIS" 0.85 230 Anton-Regular.ttf
```
