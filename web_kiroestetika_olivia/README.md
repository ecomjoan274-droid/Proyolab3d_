# Web de Kiroestetika Olivia

Web de una sola página para el centro de estética y quiromasaje **Kiroestetika Olivia** (Ctra. Molinar, 20 · 03801 Alcoi).
Usa los colores corporativos del logotipo, con un diseño minimalista. Funciona sin instalar nada: abre `index.html` en el navegador.

![Vista previa](captura.png)

## Los precios salen de Booksy

**No hay que tocar la web para cambiar precios.** Se cambian en Booksy y la web se pone al día sola.

```
Booksy  ──(cada día, automático)──►  precios-booksy.js  ──►  la web
```

- `sincronizar_booksy.py` lee la ficha pública de Booksy: categorías, servicios, precios, duraciones, descripciones, horario y valoración. Con eso genera `precios-booksy.js`.
- GitHub lo ejecuta **cada mañana** (`.github/workflows/precios-booksy.yml`). Si algo ha cambiado, guarda el archivo nuevo y la web publicada se actualiza.
- Para actualizar al momento: en GitHub → pestaña **Actions** → *Precios desde Booksy* → **Run workflow**.
- También se puede ejecutar a mano en cualquier ordenador con Python: `python3 sincronizar_booksy.py`.

También se actualizan solos:
- los servicios nuevos o borrados en Booksy;
- las categorías nuevas;
- los precios «desde»;
- el horario;
- el número de reseñas.

**Si Booksy falla o cambia su página**, el script no toca nada. La web sigue mostrando los últimos precios buenos y GitHub avisa del fallo en *Actions*. No hay ninguna API oficial de Booksy para esto: el script lee la misma página que ven las clientas. Si un día Booksy la rediseña, habrá que adaptar el script.

> GitHub pausa las tareas programadas de un repositorio que lleva 60 días sin ningún cambio. Si eso pasa, basta con pulsar *Enable workflow* en la pestaña *Actions*.

## Cómo adaptar el resto

Todo lo demás se cambia en **`datos.js`**. No hace falta tocar `index.html`, `estilos.css` ni `app.js`.

| Quiero…                                    | Apartado de `datos.js` |
|--------------------------------------------|------------------------|
| Cambiar colores                            | `colores` (ahora: verde `#449c73` y rosa `#cf7f8c` del logo) |
| Ocultar una sección                        | `secciones` → `false` |
| Ver los tratamientos **sin** precios       | `secciones` → `precios: false` |
| Cambiar teléfono, WhatsApp o redes         | `telefono`, `whatsapp`, `redes` |
| Cambiar los favoritos de la portada        | `destacados` (nombre **exacto** de Booksy; el precio sale solo) |
| Cambiar el nombre o la frase de una categoría | `categorias` |
| Añadir opiniones                           | `opiniones` |
| Cambiar textos de portada                  | `lema`, `titular`, `descripcion` |

### Fotos (carpeta `img/`)

- `logo.png`, `loto.png` y `favicon.png` salen del logotipo de Booksy, con el fondo transparente.
- `portada.jpg` y `galeria-1.jpg` … `galeria-5.jpg` son las fotos que el centro tiene publicadas en Booksy. Para cambiarlas, sustituye el archivo por otro con el mismo nombre, o añade más en `galeria` dentro de `datos.js`.
- Fotos del equipo: ponlas en `img/` y escribe la ruta en `equipo` → `foto` (ej. `"img/olivia.jpg"`).

## Datos que conviene confirmar con Olivia

- **Teléfono / WhatsApp** `626 904 451`: viene de Fresha, porque Booksy no lo muestra.
- **Cargos del equipo** y textos de portada y favoritos: son propuestas.
- **Email** y **TikTok**: no se encontraron. Están vacíos y ocultos.
- **Booksy** todavía dice que hay servicio a domicilio. Conviene quitarlo de la descripción de la ficha.

## Publicarla

Es una web estática. La forma más cómoda de que los precios se actualicen solos es conectar este repositorio a **Netlify** (gratis): cada vez que GitHub guarda precios nuevos, Netlify vuelve a publicar la web. Se configura así:
- carpeta a publicar: `web_kiroestetika_olivia`;
- sin comando de compilación.

Después se le puede poner un dominio propio, p. ej. `kiroestetikaolivia.es`.
