/* Construye la web a partir de datos.js. Normalmente no hace falta tocar este archivo. */
(function () {
  "use strict";
  const N = window.NEGOCIO;
  if (!N) return;

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const euros = (n) => (Number.isInteger(n) ? n : n.toFixed(2).replace(".", ",")) + " €";
  const minutos = (m) => (m >= 60 ? Math.floor(m / 60) + " h" + (m % 60 ? " " + (m % 60) + " min" : "") : m + " min");
  const sinAcentos = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  const urlWhatsapp = (texto) =>
    N.whatsapp ? "https://wa.me/" + N.whatsapp + "?text=" + encodeURIComponent(texto || N.mensajeWhatsapp) : "";
  const urlReserva = N.reservas || urlWhatsapp() || (N.telefono ? "tel:" + N.telefono.replace(/\s/g, "") : "#contacto");

  /* Colores */
  const vars = { fondo: "--fondo", fondoAlt: "--fondo-alt", texto: "--texto", suave: "--suave", acento: "--acento", acentoOsc: "--acento-osc", salvia: "--salvia" };
  Object.entries(N.colores || {}).forEach(([k, v]) => vars[k] && document.documentElement.style.setProperty(vars[k], v));

  /* Textos simples */
  $$("[data-campo]").forEach((el) => {
    const v = N[el.dataset.campo];
    if (v) el.textContent = v;
    else if (el.dataset.campo !== "nombre") el.hidden = true;
  });
  $(".portada__inicial").textContent = (N.nombre.split(" ").pop() || "O")[0];

  /* Secciones activables */
  Object.entries(N.secciones || {}).forEach(([k, visible]) => {
    if (!visible) $$('[data-seccion="' + k + '"]').forEach((el) => (el.hidden = true));
  });

  /* Botones de reserva */
  $$(".js-reservar").forEach((a) => {
    a.href = urlReserva;
    if (/^https?:/.test(urlReserva)) { a.target = "_blank"; a.rel = "noopener"; }
  });

  /* Valoración */
  if (N.valoracion && N.valoracion.resenas) {
    $(".js-nota").textContent = N.valoracion.nota;
    $(".js-resenas").textContent = N.valoracion.resenas + " reseñas en " + N.valoracion.fuente;
  } else {
    $(".js-valoracion").hidden = true;
  }

  /* Abierto / cerrado (hora de España) */
  const ahora = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const parte = (t) => ahora.find((p) => p.type === t).value;
  const hoyIdx = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(parte("weekday"));
  const horaActual = parte("hour") + ":" + parte("minute");
  function estadoAhora() {
    const hoy = N.horario[hoyIdx];
    const abierto = hoy && hoy.tramos.find(([a, c]) => horaActual >= a && horaActual < c);
    if (abierto) return { abierto: true, texto: "Abierto ahora · hasta las " + abierto[1] };
    const siguienteHoy = hoy && hoy.tramos.find(([a]) => a > horaActual);
    if (siguienteHoy) return { abierto: false, texto: "Cerrado · abre a las " + siguienteHoy[0] };
    for (let i = 1; i <= 7; i++) {
      const d = N.horario[(hoyIdx + i) % 7];
      if (d && d.tramos.length) return { abierto: false, texto: "Cerrado · abre " + (i === 1 ? "mañana" : "el " + d.dia.toLowerCase()) + " a las " + d.tramos[0][0] };
    }
    return { abierto: false, texto: "Pide cita" };
  }
  const estado = estadoAhora();
  $(".js-estado").textContent = estado.texto;
  $(".js-punto").classList.toggle("abierto", estado.abierto);

  /* Horario */
  $(".js-horario").innerHTML = N.horario
    .map((d, i) => '<tr class="' + (i === hoyIdx ? "hoy" : "") + '"><td>' + esc(d.dia) + "</td><td>" +
      (d.tramos.length ? d.tramos.map((t) => t.join(" – ")).join(" · ") : "Cerrado") + "</td></tr>")
    .join("");

  /* Servicios */
  const todos = N.servicios.flatMap((c) => c.items.map((s) => ({ ...s, categoria: c.categoria })));
  const enlaceServicio = (s) => {
    const w = urlWhatsapp(N.mensajeWhatsapp + " para: " + s.nombre);
    return w ? '<a href="' + w + '" target="_blank" rel="noopener">Pedir por WhatsApp</a>' : "";
  };
  const filaServicio = (s, conCategoria) =>
    '<li class="servicio"><span class="servicio__nombre">' + esc(s.nombre) + '</span>' +
    '<span class="servicio__precio">' + euros(s.precio) + "</span>" +
    '<span class="servicio__meta">' +
    (conCategoria ? '<span class="servicio__cat">' + esc(s.categoria) + "</span>" : "") +
    "<span>" + minutos(s.duracion) + "</span>" +
    (s.nota ? "<span>" + esc(s.nota) + "</span>" : "") +
    enlaceServicio(s) + "</span></li>";

  const pestanas = $(".js-pestanas");
  pestanas.innerHTML = N.servicios
    .map((c, i) => '<button class="pestana" role="tab" aria-selected="' + (i === 0) + '" data-i="' + i + '">' + esc(c.categoria) + "</button>")
    .join("");
  let actual = 0;
  function pintarCategoria(i) {
    actual = i;
    $$(".pestana", pestanas).forEach((b) => b.setAttribute("aria-selected", b.dataset.i == i));
    const c = N.servicios[i];
    $(".js-intro").textContent = c.intro || "";
    $(".js-servicios").innerHTML = c.items.map((s) => filaServicio({ ...s, categoria: c.categoria })).join("");
    $(".js-sin-resultados").hidden = true;
  }
  pestanas.addEventListener("click", (e) => {
    const b = e.target.closest(".pestana");
    if (!b) return;
    $(".js-buscar").value = "";
    pintarCategoria(+b.dataset.i);
  });
  $(".js-buscar").addEventListener("input", (e) => {
    const q = sinAcentos(e.target.value.trim());
    if (!q) return pintarCategoria(actual);
    $$(".pestana", pestanas).forEach((b) => b.setAttribute("aria-selected", "false"));
    const r = todos.filter((s) => sinAcentos(s.nombre + " " + s.categoria + " " + (s.nota || "")).includes(q));
    $(".js-intro").textContent = r.length ? r.length + " resultado" + (r.length > 1 ? "s" : "") : "";
    $(".js-servicios").innerHTML = r.map((s) => filaServicio(s, true)).join("");
    $(".js-sin-resultados").hidden = r.length > 0;
  });
  pintarCategoria(0);

  /* Destacados */
  $(".js-destacados").innerHTML = (N.destacados || [])
    .map((d) => {
      const s = todos.find((x) => x.nombre === d.servicio);
      if (!s) return "";
      return '<article class="tarjeta"><p class="etiqueta">' + esc(s.categoria) + "</p><h3>" + esc(s.nombre) +
        "</h3><p>" + esc(d.texto) + '</p><span class="tarjeta__precio">' + euros(s.precio) + " · " + minutos(s.duracion) + "</span></article>";
    })
    .join("");

  /* Domicilio */
  if (N.domicilio) {
    $(".js-dom-titulo").textContent = N.domicilio.titulo;
    $(".js-dom-texto").textContent = N.domicilio.texto;
    const a = $(".js-whatsapp-dom");
    const w = urlWhatsapp(N.mensajeWhatsapp + " a domicilio");
    a.href = w || "tel:" + N.telefono.replace(/\s/g, "");
    if (w) { a.target = "_blank"; a.rel = "noopener"; }
  }

  /* Equipo */
  $(".js-equipo").innerHTML = (N.equipo || [])
    .map((p) => '<div class="persona"><div class="persona__foto">' +
      (p.foto ? '<img src="' + esc(p.foto) + '" alt="' + esc(p.nombre) + '">' : esc(p.nombre[0])) +
      "</div><h3>" + esc(p.nombre) + "</h3><p>" + esc(p.cargo) + "</p></div>")
    .join("");

  /* Galería: las fotos que no existen se quedan como hueco con su texto */
  $(".js-galeria").innerHTML = (N.galeria || [])
    .map((g) => '<figure><img src="' + esc(g.foto) + '" alt="' + esc(g.texto) + '" loading="lazy"><figcaption>' + esc(g.texto) + "</figcaption></figure>")
    .join("");
  $$(".js-galeria img").forEach((img) => img.addEventListener("error", () => { img.parentElement.classList.add("vacia"); img.remove(); }));
  if (N.redes && N.redes.instagram) {
    $(".js-insta-texto").innerHTML = 'Más trabajos cada semana en <a href="' + esc(N.redes.instagram) + '" target="_blank" rel="noopener">Instagram</a>.';
  }

  /* Opiniones */
  let ops = "";
  if (N.valoracion && N.valoracion.resenas) {
    ops += '<div class="opinion opinion--resumen"><span class="estrellas">★★★★★</span><strong>' + esc(N.valoracion.nota) +
      "</strong><span>" + esc(N.valoracion.resenas) + " reseñas en " + esc(N.valoracion.fuente) + "</span>" +
      (N.reservas ? '<a href="' + esc(N.reservas) + '" target="_blank" rel="noopener">Leer todas →</a>' : "") + "</div>";
  }
  ops += (N.opiniones || [])
    .map((o) => '<blockquote class="opinion"><p>“' + esc(o.texto) + '”</p><footer>' + esc(o.autor) + (o.servicio ? " · " + esc(o.servicio) : "") + "</footer></blockquote>")
    .join("");
  $(".js-opiniones").innerHTML = ops;

  /* Contacto */
  const ico = {
    tel: '<svg viewBox="0 0 24 24"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2"/></svg>',
    wa: '<svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 0 1-13.5 7.8L3 21l1.2-4.4A9 9 0 1 1 21 12z"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    ig: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/></svg>',
    fb: '<svg viewBox="0 0 24 24"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/></svg>',
    tt: '<svg viewBox="0 0 24 24"><path d="M14 3v11a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.5 2.5 4.5 5 5"/></svg>',
  };
  const ext = ' target="_blank" rel="noopener"';
  const enl = [];
  if (N.reservas) enl.push('<a href="' + esc(N.reservas) + '"' + ext + ">" + ico.cal + "Reserva online</a>");
  if (N.telefono) enl.push('<a href="tel:' + esc(N.telefono.replace(/\s/g, "")) + '">' + ico.tel + esc(N.telefono) + "</a>");
  if (N.whatsapp) enl.push('<a href="' + urlWhatsapp() + '"' + ext + ">" + ico.wa + "WhatsApp</a>");
  if (N.email) enl.push('<a href="mailto:' + esc(N.email) + '">' + ico.mail + esc(N.email) + "</a>");
  const r = N.redes || {};
  if (r.instagram) enl.push('<a href="' + esc(r.instagram) + '"' + ext + ">" + ico.ig + "Instagram</a>");
  if (r.facebook) enl.push('<a href="' + esc(r.facebook) + '"' + ext + ">" + ico.fb + "Facebook</a>");
  if (r.tiktok) enl.push('<a href="' + esc(r.tiktok) + '"' + ext + ">" + ico.tt + "TikTok</a>");
  $(".js-contacto").innerHTML = enl.join("");

  $(".js-redes-pie").innerHTML = [["Instagram", r.instagram], ["Facebook", r.facebook], ["TikTok", r.tiktok]]
    .filter(([, u]) => u).map(([n, u]) => '<a href="' + esc(u) + '"' + ext + ">" + n + "</a>").join("");
  $(".js-anio").textContent = new Date().getFullYear();

  /* Mapa (OpenStreetMap, sin cookies ni claves) */
  if (N.mapa) {
    const { lat, lon } = N.mapa, d = 0.004;
    $(".js-mapa").src = "https://www.openstreetmap.org/export/embed.html?bbox=" + (lon - d) + "," + (lat - d / 2) + "," + (lon + d) + "," + (lat + d / 2) + "&layer=mapnik&marker=" + lat + "," + lon;
    $(".js-mapa-enlace").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(N.nombre + ", " + N.direccion + ", " + N.ciudad);
  }

  /* WhatsApp flotante */
  const wa = $(".js-whatsapp");
  if (N.whatsapp) { wa.href = urlWhatsapp(); wa.target = "_blank"; wa.rel = "noopener"; } else wa.hidden = true;

  /* Menú móvil */
  const btn = $(".menu-boton"), menu = $(".menu");
  btn.addEventListener("click", () => {
    const abierto = menu.classList.toggle("abierto");
    btn.setAttribute("aria-expanded", abierto);
  });
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a")) { menu.classList.remove("abierto"); btn.setAttribute("aria-expanded", "false"); }
  });

  /* Datos estructurados para Google (ficha de negocio local) */
  const dias = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const ld = {
    "@context": "https://schema.org",
    "@type": "BeautySalon",
    name: N.nombre,
    description: N.descripcion,
    telephone: N.telefono,
    url: location.href.split("#")[0],
    address: { "@type": "PostalAddress", streetAddress: N.direccion, postalCode: (N.ciudad.match(/\d{5}/) || [""])[0], addressLocality: "Alcoi", addressRegion: "Alicante", addressCountry: "ES" },
    geo: N.mapa && { "@type": "GeoCoordinates", latitude: N.mapa.lat, longitude: N.mapa.lon },
    openingHoursSpecification: N.horario.flatMap((d, i) => d.tramos.map(([a, c]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: dias[i], opens: a, closes: c }))),
    sameAs: Object.values(r).filter(Boolean),
  };
  const s = document.createElement("script");
  s.type = "application/ld+json";
  s.textContent = JSON.stringify(ld);
  document.head.appendChild(s);
})();
