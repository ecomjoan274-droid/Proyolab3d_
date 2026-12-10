# Web de Kiroestetika Olivia

Web de una sola página para el centro de estética y quiromasaje **Kiroestetika Olivia** (Ctra. Molinar, 20 · 03801 Alcoi).
Funciona sin instalar nada: abre `index.html` en el navegador.

![Vista previa](captura.png)

## Qué incluye

- **Portada** con botón de reserva (Booksy), valoración 5,0 y aviso de *abierto / cerrado* según la hora de España.
- **Favoritos**: 4 servicios destacados.
- **Carta de servicios** completa (9 categorías, 67 tratamientos) con pestañas, buscador y botón *Pedir por WhatsApp* que ya lleva escrito el nombre del tratamiento.
- **Servicio a domicilio** para personas mayores.
- **Equipo**, **galería**, **opiniones**, **horario** (resalta el día de hoy), **mapa** y **contacto**.
- Botón flotante de WhatsApp, menú para móvil y datos para Google (ficha de negocio local).

## Cómo adaptarla

Todo se cambia en **`datos.js`**. No hace falta tocar `index.html`, `estilos.css` ni `app.js`.

| Quiero…                         | Apartado de `datos.js`             |
|---------------------------------|------------------------------------|
| Cambiar un precio o una duración | `servicios` → `precio`, `duracion` (minutos) |
| Añadir o quitar un tratamiento  | `servicios` → copia o borra una línea `{ nombre: …, precio: …, duracion: … },` |
| Crear una categoría nueva       | `servicios` → copia un bloque `{ categoria: …, intro: …, items: [ … ] },` |
| Cambiar el horario              | `horario` (día cerrado: `tramos: []`) |
| Cambiar los colores             | `colores` |
| Ocultar una sección             | `secciones` → pon `false` |
| Cambiar teléfono, WhatsApp o redes | `telefono`, `whatsapp`, `redes` |
| Cambiar los destacados          | `destacados` (nombre exacto del servicio) |
| Añadir opiniones                | `opiniones` |

### Fotos

Copia las fotos a la carpeta `img/` con estos nombres:

- `img/portada.jpg`: foto grande de la portada (vertical).
- `img/galeria-1.jpg` … `img/galeria-6.jpg`: galería. Los textos se cambian en `galeria`.
- Fotos del equipo: ponlas en `img/` y escribe la ruta en `equipo` → `foto` (ej. `"img/olivia.jpg"`).

Si una foto no existe, la web muestra un hueco elegante con su texto, sin romperse.

## Datos que conviene confirmar con Olivia

Se tomaron de Booksy y Fresha en diciembre de 2026:

- **Teléfono / WhatsApp** `626 904 451`: viene de Fresha, que no está asociado al centro.
- **Horario**: Booksy indica jornada partida (9:00–13:30 y 15:30–20:00); Fresha, 9:00–20:00 seguido.
- **Valoración**: 161 reseñas de 5 estrellas en Booksy. Hay que actualizar la cifra a mano.
- **Cargos del equipo** (Olivia Martínez y Nerea Espí) y textos de los destacados: son propuestas.
- **Email** y **TikTok**: no se encontraron. Están vacíos y ocultos.

## Publicarla

Es una web estática: se puede subir tal cual a Netlify, GitHub Pages, Hostinger o a cualquier hosting, junto con un dominio (p. ej. `kiroestetikaolivia.es`).
