/* =====================================================================
   DATOS DE LA WEB — Kiroestetika Olivia
   ---------------------------------------------------------------------
   Aquí se cambian los textos, colores, contacto y secciones de la web.

   LOS SERVICIOS Y PRECIOS NO SE CAMBIAN AQUÍ: salen de Booksy.
   Cambia el precio en Booksy y la web se actualiza sola (ver README.md).

   Reglas sencillas:
   - Los textos van entre comillas "así".
   - Cada elemento de una lista termina en coma.
   - Si un dato no se quiere mostrar, déjalo vacío: "".
   ===================================================================== */

window.NEGOCIO = {

  /* ---------- Identidad ---------- */
  nombre: "Kiroestetika Olivia",
  lema: "Estética y quiromasaje · Alcoi",
  titular: "Tu momento de calma, en el centro de Alcoi",
  descripcion:
    "Un pequeño centro de estética y quiromasaje, acogedor y tranquilo. " +
    "Nos formamos constantemente para ofrecerte los tratamientos más actuales, con el trato cercano de siempre.",

  /* ---------- Contacto ---------- */
  telefono: "+34 626 904 451",          // Se muestra tal cual
  whatsapp: "34626904451",              // Solo números, con prefijo 34. Vacío "" para ocultar WhatsApp
  mensajeWhatsapp: "Hola Olivia, me gustaría pedir cita",
  email: "",                            // Ej.: "hola@kiroestetika.es"

  direccion: "Ctra. Molinar, 20",
  ciudad: "03801 Alcoi (Alicante)",
  mapa: { lat: 38.6904317, lon: -0.4716357 },

  /* Ficha de Booksy: reservas online y origen de los precios */
  booksy: "https://booksy.com/es-es/167425_kiroestetika-olivia_otro_55690_urbanizacion-baradello-sargento",

  redes: {
    instagram: "https://www.instagram.com/kiroestetikaolivia/",
    facebook: "https://www.facebook.com/oliviakiroestetika/",
    tiktok: "",
  },

  /* ---------- Colores corporativos (del logotipo) ---------- */
  colores: {
    fondo:     "#ffffff",   // blanco
    fondoAlt:  "#f6f4f3",   // gris muy claro, como la pared del centro
    texto:     "#2e2e2e",   // texto principal
    suave:     "#6e6e6e",   // texto secundario
    verde:     "#449c73",   // verde del logotipo ("olivia" y hojas)
    verdeOsc:  "#367d5c",   // verde para botones (mejor lectura)
    rosa:      "#cf7f8c",   // rosa del logotipo (flor y "kiroestétika")
    rosaOsc:   "#b4616e",   // rosa para textos pequeños
  },

  /* ---------- Secciones visibles ----------
     true = se muestra, false = se oculta */
  secciones: {
    destacados: true,
    servicios: true,
    precios: true,      // false = se ven los tratamientos pero sin precio
    equipo: true,
    galeria: true,
    opiniones: true,
    horario: true,
    mapa: true,
  },

  /* ---------- Destacados (portada) ----------
     El nombre tiene que ser EXACTAMENTE el de Booksy. Precio y duración salen solos. */
  destacados: [
    { servicio: "Manicura semipermanente", texto: "Uñas perfectas durante semanas." },
    { servicio: "Lifting de pestañas", texto: "Mirada abierta sin máscara de pestañas." },
    { servicio: "Hydrafacial", texto: "Limpieza profunda e hidratación al instante." },
    { servicio: "Quiromasaje de espalda", texto: "Adiós a las tensiones del día a día." },
  ],

  /* ---------- Categorías ----------
     Nombre con el que se ven en la web y una frase de presentación.
     La clave (a la izquierda) es el nombre de la categoría en Booksy.
     Si en Booksy creas una categoría nueva, sale sola aunque no esté aquí. */
  categorias: {
    "UÑAS":                       { titulo: "Uñas",        intro: "Manicura clásica, semipermanente y uñas esculpidas." },
    "PEDICURA":                   { titulo: "Pedicura",    intro: "Pies cuidados y bonitos." },
    "MIRADA":                     { titulo: "Mirada",      intro: "Pestañas y cejas con efecto natural." },
    "TRATAMIENTOS FACIALES":      { titulo: "Facial",      intro: "Tratamientos para cada tipo de piel." },
    "MASAJES SPA":                { titulo: "Rituales spa", intro: "Masajes para desconectar de verdad." },
    "QUIROMASAJE Y TERAPÉUTICOS": { titulo: "Quiromasaje", intro: "Masajes terapéuticos para aliviar tensiones y dolor." },
    "TRATAMIENTOS CORPORALES":    { titulo: "Corporal",    intro: "Remodela, reafirma y activa la circulación." },
    "DEPILACIÓN":                 { titulo: "Depilación",  intro: "Depilación con cera por zonas y packs." },
    "MAQUILLAJE":                 { titulo: "Maquillaje",  intro: "Para tu evento o tu gran día." },
  },

  /* ---------- Equipo ----------
     foto: ruta a una imagen en la carpeta img/ (vacío "" = sin foto) */
  equipo: [
    { nombre: "Olivia Martínez", cargo: "Fundadora · Esteticista y quiromasajista", foto: "" },
    { nombre: "Nerea Espí",      cargo: "Esteticista · Uñas y belleza",             foto: "" },
  ],

  /* ---------- Galería ----------
     Fotos en la carpeta img/. Si una foto no existe, no se muestra. */
  galeria: [
    { foto: "img/galeria-1.jpg", texto: "Nuestro centro" },
    { foto: "img/galeria-2.jpg", texto: "Colores de esmalte" },
    { foto: "img/galeria-3.jpg", texto: "Manicura" },
    { foto: "img/galeria-4.jpg", texto: "Tratamiento facial" },
    { foto: "img/galeria-5.jpg", texto: "Semipermanente" },
  ],

  /* ---------- Opiniones ----------
     Copia aquí opiniones reales de clientas (Booksy, Google...).
     La nota y el número de reseñas se actualizan solos desde Booksy. */
  opiniones: [
    { texto: "Como siempre un 10!", autor: "Raquel", servicio: "Manicura semipermanente con refuerzo" },
  ],

  /* ---------- Horario de reserva ----------
     Solo se usa si no se puede leer de Booksy. Día cerrado: [] */
  horario: [
    ["Lunes",     [["09:00", "13:30"], ["15:30", "20:00"]]],
    ["Martes",    [["09:00", "13:30"], ["15:30", "20:00"]]],
    ["Miércoles", [["09:00", "13:30"], ["15:30", "20:00"]]],
    ["Jueves",    [["09:00", "13:30"], ["15:30", "20:00"]]],
    ["Viernes",   [["09:00", "13:30"], ["15:30", "20:00"]]],
    ["Sábado",    []],
    ["Domingo",   []],
  ],
  avisoHorario: "Trabajamos con cita previa.",
  valoracion: { nota: 5, resenas: 161 },   // respaldo si no se puede leer de Booksy
};
