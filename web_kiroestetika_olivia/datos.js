/* =====================================================================
   DATOS DE LA WEB — Kiroestetika Olivia
   ---------------------------------------------------------------------
   Todo lo que se ve en la web sale de este archivo. Para cambiar un
   precio, un horario, un color o quitar una sección, edita aquí y
   guarda. No hace falta tocar nada más.

   Reglas sencillas:
   - Los textos van entre comillas "así".
   - Cada elemento de una lista termina en coma.
   - Si un dato no se quiere mostrar, déjalo vacío: "".
   ===================================================================== */

window.NEGOCIO = {

  /* ---------- Identidad ---------- */
  nombre: "Kiroestetika Olivia",
  lema: "Estética y quiromasaje en Alcoi",
  descripcion:
    "Un pequeño centro de estética y quiromasaje, acogedor y tranquilo, en pleno centro de Alcoi. " +
    "Nos formamos constantemente para ofrecerte los tratamientos más actuales, con el trato cercano de siempre.",

  /* ---------- Contacto ---------- */
  telefono: "+34 626 904 451",          // Se muestra tal cual
  whatsapp: "34626904451",              // Solo números, con prefijo 34. Vacío "" para ocultar WhatsApp
  mensajeWhatsapp: "Hola Olivia, me gustaría pedir cita",
  email: "",                            // Ej.: "hola@kiroestetika.es"

  direccion: "Ctra. Molinar, 20",
  ciudad: "03801 Alcoi (Alicante)",
  mapa: { lat: 38.6904317, lon: -0.4716357 },

  /* Enlace de reservas online (Booksy). Vacío "" para usar solo WhatsApp/teléfono */
  reservas: "https://booksy.com/es-es/167425_kiroestetika-olivia_otro_55690_urbanizacion-baradello-sargento",

  redes: {
    instagram: "https://www.instagram.com/kiroestetikaolivia/",
    facebook: "https://www.facebook.com/oliviakiroestetika/",
    tiktok: "",
  },

  /* ---------- Valoración (se actualiza a mano) ---------- */
  valoracion: { nota: "5,0", resenas: 161, fuente: "Booksy" },

  /* ---------- Horario ----------
     Cada día lleva una lista de tramos ["apertura", "cierre"].
     Día cerrado: tramos: []                                         */
  horario: [
    { dia: "Lunes",     tramos: [["09:00", "13:30"], ["15:30", "20:00"]] },
    { dia: "Martes",    tramos: [["09:00", "13:30"], ["15:30", "20:00"]] },
    { dia: "Miércoles", tramos: [["09:00", "13:30"], ["15:30", "20:00"]] },
    { dia: "Jueves",    tramos: [["09:00", "13:30"], ["15:30", "20:00"]] },
    { dia: "Viernes",   tramos: [["09:00", "13:30"], ["15:30", "20:00"]] },
    { dia: "Sábado",    tramos: [] },
    { dia: "Domingo",   tramos: [] },
  ],
  avisoHorario: "Trabajamos con cita previa.",

  /* ---------- Colores y estilo ----------
     Cambia estos valores para adaptar la web a los colores del centro. */
  colores: {
    fondo:     "#faf6f1",   // fondo general (crema)
    fondoAlt:  "#f1e9e0",   // fondo de secciones alternas
    texto:     "#2f2a26",   // texto principal
    suave:     "#6f655d",   // texto secundario
    acento:    "#a8705a",   // botones y detalles (terracota rosado)
    acentoOsc: "#8a5845",   // botones al pasar el ratón
    salvia:    "#8b9a85",   // detalles verdes
  },

  /* ---------- Secciones visibles ----------
     true = se muestra, false = se oculta */
  secciones: {
    destacados: true,
    servicios: true,
    domicilio: true,
    equipo: true,
    galeria: true,
    opiniones: true,
    horario: true,
    mapa: true,
  },

  /* ---------- Destacados (portada) ----------
     Escribe el nombre exacto de un servicio de la lista de abajo. */
  destacados: [
    { servicio: "Manicura semipermanente", texto: "Uñas perfectas durante semanas." },
    { servicio: "Lifting de pestañas", texto: "Mirada abierta sin máscara de pestañas." },
    { servicio: "Hydrafacial", texto: "Limpieza profunda e hidratación al instante." },
    { servicio: "Quiromasaje de espalda", texto: "Adiós a las tensiones del día a día." },
  ],

  /* ---------- Servicio a domicilio ---------- */
  domicilio: {
    titulo: "Vamos a tu casa",
    texto:
      "Servicio a domicilio de manicura y pedicura para personas mayores. " +
      "Llámanos o escríbenos y organizamos la visita.",
  },

  /* ---------- Equipo ----------
     foto: ruta a una imagen en la carpeta img/ (vacío "" muestra la inicial) */
  equipo: [
    {
      nombre: "Olivia Martínez",
      cargo: "Fundadora · Esteticista y quiromasajista",
      foto: "",
    },
    {
      nombre: "Nerea Espí",
      cargo: "Esteticista · Uñas y belleza",
      foto: "",
    },
  ],

  /* ---------- Galería ----------
     Copia tus fotos a la carpeta img/ y pon aquí su nombre.
     Si la foto no existe, se ve un hueco con el texto.            */
  galeria: [
    { foto: "img/galeria-1.jpg", texto: "Nuestro centro" },
    { foto: "img/galeria-2.jpg", texto: "Manicura" },
    { foto: "img/galeria-3.jpg", texto: "Lifting de pestañas" },
    { foto: "img/galeria-4.jpg", texto: "Tratamiento facial" },
    { foto: "img/galeria-5.jpg", texto: "Masaje" },
    { foto: "img/galeria-6.jpg", texto: "Cabina" },
  ],

  /* ---------- Opiniones ----------
     Copia aquí opiniones reales de clientas (Booksy, Google...). */
  opiniones: [
    { texto: "Como siempre un 10!", autor: "Raquel", servicio: "Manicura semipermanente con refuerzo" },
  ],

  /* ---------- Servicios y precios ----------
     precio: número (usa punto para decimales: 22.5)
     duracion: en minutos
     nota: texto opcional que aparece debajo del nombre            */
  servicios: [
    {
      categoria: "Uñas",
      intro: "Manicura clásica, semipermanente y uñas esculpidas.",
      items: [
        { nombre: "Manicura básica", precio: 12, duracion: 45 },
        { nombre: "Manicura con finalizador", precio: 14, duracion: 45 },
        { nombre: "Manicura semipermanente", precio: 22, duracion: 60 },
        { nombre: "Manicura semipermanente con refuerzo", precio: 25, duracion: 75 },
        { nombre: "Acrygel / Soft Gel – primera puesta (talla S)", precio: 30, duracion: 90, nota: "Tallas mayores con suplemento" },
        { nombre: "Manicura combinada", precio: 15, duracion: 30 },
        { nombre: "Solo esmaltado semipermanente", precio: 10, duracion: 15 },
        { nombre: "Retirada semipermanente", precio: 8, duracion: 20 },
        { nombre: "Retirada acrygel / soft gel", precio: 10, duracion: 25 },
        { nombre: "Arreglo de uña rota", precio: 3, duracion: 10 },
      ],
    },
    {
      categoria: "Pedicura",
      intro: "Pies cuidados y bonitos.",
      items: [
        { nombre: "Pedicura básica", precio: 18, duracion: 45 },
        { nombre: "Pedicura esmaltada", precio: 22, duracion: 60 },
        { nombre: "Pedicura semipermanente", precio: 26, duracion: 60 },
      ],
    },
    {
      categoria: "Mirada",
      intro: "Pestañas y cejas con efecto natural.",
      items: [
        { nombre: "Lifting de pestañas", precio: 40, duracion: 60 },
        { nombre: "Lifting coreano", precio: 45, duracion: 70 },
        { nombre: "Laminado de cejas", precio: 40, duracion: 50 },
        { nombre: "Combo lifting + laminado", precio: 68, duracion: 110 },
        { nombre: "Hidratación + tinte de pestañas", precio: 15, duracion: 15 },
        { nombre: "Hidratación + tinte de cejas", precio: 15, duracion: 15 },
      ],
    },
    {
      categoria: "Facial",
      intro: "Tratamientos para cada tipo de piel.",
      items: [
        { nombre: "Higiene facial", precio: 40, duracion: 55 },
        { nombre: "Hydrafacial", precio: 55, duracion: 60 },
        { nombre: "Dermapen", precio: 55, duracion: 60 },
        { nombre: "Electropen", precio: 60, duracion: 60 },
        { nombre: "Tratamiento Flash", precio: 60, duracion: 60 },
        { nombre: "Tratamiento K33P", precio: 65, duracion: 60 },
        { nombre: "Radiofrecuencia facial", precio: 45, duracion: 60 },
        { nombre: "Mesotech Pro", precio: 75, duracion: 60 },
        { nombre: "Programa Melano Whitening – sesión", precio: 100, duracion: 60, nota: "Precio orientativo por sesión; el tratamiento se hace con bono" },
        { nombre: "Programa Melano Out – sesión", precio: 150, duracion: 60, nota: "Precio orientativo por sesión; el tratamiento se hace con bono" },
      ],
    },
    {
      categoria: "Rituales spa",
      intro: "Masajes para desconectar de verdad.",
      items: [
        { nombre: "Ritual de Armonía Natural", precio: 45, duracion: 60 },
        { nombre: "Ritual de Cacao Sagrado", precio: 55, duracion: 60, nota: "Con chocolate" },
        { nombre: "Ritual de Calor Ancestral", precio: 60, duracion: 90, nota: "Con piedras calientes" },
        { nombre: "Masaje de espalda con piedras calientes", precio: 35, duracion: 50 },
        { nombre: "Gran Ritual Cuerpo Completo", precio: 60, duracion: 120 },
      ],
    },
    {
      categoria: "Quiromasaje",
      intro: "Masajes terapéuticos para aliviar tensiones y dolor.",
      items: [
        { nombre: "Quiromasaje de espalda", precio: 27, duracion: 40 },
        { nombre: "Masaje terapéutico", precio: 30, duracion: 60, nota: "Puede incluir ventosas u otras técnicas" },
        { nombre: "Masaje de piernas y espalda", precio: 35, duracion: 50 },
        { nombre: "Masaje circulatorio de piernas", precio: 35, duracion: 60 },
        { nombre: "Drenaje linfático", precio: 40, duracion: 70 },
        { nombre: "Reflexología", precio: 25, duracion: 30 },
        { nombre: "Tratamiento para migrañas", precio: 25, duracion: 30 },
      ],
    },
    {
      categoria: "Corporal",
      intro: "Remodela, reafirma y activa la circulación.",
      items: [
        { nombre: "Masaje anticelulítico", precio: 35, duracion: 50 },
        { nombre: "Masaje reductor por zonas", precio: 22, duracion: 35 },
        { nombre: "Masaje con cañas de bambú", precio: 45, duracion: 60 },
        { nombre: "Masaje brasileño", precio: 50, duracion: 70 },
        { nombre: "Presoterapia", precio: 18, duracion: 30 },
        { nombre: "Slimming Express (vendas)", precio: 45, duracion: 60 },
        { nombre: "Radiofrecuencia corporal", precio: 50, duracion: 60 },
      ],
    },
    {
      categoria: "Depilación",
      intro: "Depilación con cera por zonas y packs.",
      items: [
        { nombre: "Cejas", precio: 7, duracion: 10 },
        { nombre: "Labio superior", precio: 3, duracion: 5 },
        { nombre: "Depilación facial", precio: 8, duracion: 15, nota: "Cejas y labio" },
        { nombre: "Axilas", precio: 7, duracion: 10 },
        { nombre: "Brazos", precio: 12, duracion: 20 },
        { nombre: "Ingles", precio: 8, duracion: 15 },
        { nombre: "Pubis", precio: 12, duracion: 20 },
        { nombre: "Medias piernas", precio: 14, duracion: 10 },
        { nombre: "Piernas enteras", precio: 18, duracion: 30 },
        { nombre: "Abdomen", precio: 12, duracion: 10 },
        { nombre: "Nalgas", precio: 10, duracion: 20 },
        { nombre: "Espalda", precio: 18, duracion: 20 },
        { nombre: "Pecho", precio: 18, duracion: 15 },
        { nombre: "Pack completo medias piernas", precio: 30, duracion: 50, nota: "Cejas, labio, axilas, ingles y medias piernas" },
        { nombre: "Pack completo piernas enteras", precio: 38, duracion: 70, nota: "Cejas, labio, axilas, ingles y piernas enteras" },
        { nombre: "Depilación integral", precio: 55, duracion: 60 },
      ],
    },
    {
      categoria: "Maquillaje",
      intro: "Para tu evento o tu gran día.",
      items: [
        { nombre: "Maquillaje social", precio: 40, duracion: 60 },
        { nombre: "Maquillaje de novia", precio: 45, duracion: 90 },
        { nombre: "Prueba de maquillaje", precio: 25, duracion: 30 },
      ],
    },
  ],
};
