/* Construye la web a partir de datos.js (textos y estilo) y precios-booksy.js
   (servicios, precios, horario y valoración copiados de Booksy).
   Normalmente no hace falta tocar este archivo. */
(function () {
  "use strict";
  const N = window.NEGOCIO;
  if (!N) return;
  const B = window.BOOKSY || null;
  const ver = N.secciones || {};

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const euros = (n) => (Number.isInteger(n) ? n : n.toFixed(2).replace(".", ",")) + " €";
  const minutos = (m) => (!m ? "" : m >= 60 ? Math.floor(m / 60) + " h" + (m % 60 ? " " + (m % 60) + " min" : "") : m + " min");
  const sinAcentos = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const ext = ' target="_blank" rel="noopener"';
  const tel = (N.telefono || "").replace(/\s/g, "");

  const urlWhatsapp = (texto) =>
    N.whatsapp ? "https://wa.me/" + N.whatsapp + "?text=" + encodeURIComponent(texto || N.mensajeWhatsapp) : "";
  const urlReserva = N.booksy || urlWhatsapp() || (tel ? "tel:" + tel : "#contacto");

  /* Colores */
  const vars = { fondo: "--fondo", fondoAlt: "--fondo-alt", texto: "--texto", suave: "--suave", verde: "--verde", verdeOsc: "--verde-osc", rosa: "--rosa", rosaOsc: "--rosa-osc" };
  Object.entries(N.colores || {}).forEach(([k, v]) => vars[k] && document.documentElement.style.setProperty(vars[k], v));

  /* Textos simples */
  $$("[data-campo]").forEach((el) => {
    const v = N[el.dataset.campo];
    if (v) el.textContent = v;
    else el.hidden = true;
  });

  /* Secciones activables */
  Object.entries(ver).forEach(([k, visible]) => {
    if (!visible) $$('[data-seccion="' + k + '"]').forEach((el) => (el.hidden = true));
  });

  /* Botones de reserva */
  $$(".js-reservar").forEach((a) => {
    a.href = urlReserva;
    if (/^https?:/.test(urlReserva)) { a.target = "_blank"; a.rel = "noopener"; }
  });

  /* Valoración: Booksy si está, si no la de datos.js */
  const val = (B && B.valoracion && B.valoracion.resenas) ? B.valoracion : N.valoracion;
  const nota = val && val.nota != null ? Number(val.nota).toFixed(1).replace(".", ",") : "";
  if (val && val.resenas) $(".js-valoracion-texto").textContent = nota + " · " + val.resenas + " reseñas";
  else $(".js-valoracion").hidden = true;

  /* Horario: Booksy si está, si no el de datos.js */
  const nombresDias = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
  const horario = (B && Array.isArray(B.horario) && B.horario.length === 7)
    ? B.horario.map((t, i) => [nombresDias[i], t])
    : (N.horario || []);

  /* Abierto / cerrado (hora de España) */
  const partes = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const parte = (t) => partes.find((p) => p.type === t).value;
  const hoyIdx = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(parte("weekday"));
  const ahora = parte("hour") + ":" + parte("minute");
  (function () {
    const hoy = horario[hoyIdx] ? horario[hoyIdx][1] : [];
    const abierto = hoy.find(([a, c]) => ahora >= a && ahora < c);
    let texto;
    if (abierto) texto = "Abierto ahora · hasta las " + abierto[1];
    else {
      const luego = hoy.find(([a]) => a > ahora);
      if (luego) texto = "Cerrado · abre a las " + luego[0];
      else {
        for (let i = 1; i <= 7 && !texto; i++) {
          const d = horario[(hoyIdx + i) % 7];
          if (d && d[1].length) texto = "Cerrado · abre " + (i === 1 ? "mañana" : "el " + d[0].toLowerCase()) + " a las " + d[1][0][0];
        }
      }
    }
    $(".js-estado").textContent = texto || "Con cita previa";
    $(".js-punto").classList.toggle("abierto", !!abierto);
  })();
  $(".js-horario").innerHTML = horario
    .map(([dia, tramos], i) => '<tr class="' + (i === hoyIdx ? "hoy" : "") + '"><td>' + esc(dia) + "</td><td>" +
      (tramos.length ? tramos.map((t) => t.join(" – ")).join(" · ") : "Cerrado") + "</td></tr>")
    .join("");

  /* ---------- Servicios (desde Booksy) ---------- */
  const conPrecios = ver.precios !== false;
  const titulo = (cat) => (N.categorias && N.categorias[cat] && N.categorias[cat].titulo) || cat.charAt(0) + cat.slice(1).toLowerCase();
  const intro = (cat) => (N.categorias && N.categorias[cat] && N.categorias[cat].intro) || "";
  const cats = (B && Array.isArray(B.servicios)) ? B.servicios.filter((c) => c.items && c.items.length) : [];
  const todos = cats.flatMap((c) => c.items.map((s) => ({ ...s, categoria: c.categoria })));

  const textoPrecio = (s) => {
    if (s.consultar || s.precio == null) return "Consultar";
    return (s.desde ? "<small>desde</small>" : "") + euros(s.precio);
  };

  $(".js-booksy").href = N.booksy || "#";
  if (!N.booksy) $(".js-booksy").hidden = true;
  if (!conPrecios) $(".js-y-precios").hidden = true;

  if (!cats.length) {
    /* Sin datos de Booksy: se invita a ver la carta en Booksy */
    $(".js-carta").hidden = true;
    $(".js-sin-carta").hidden = false;
  } else {
    $(".js-origen-precios").textContent = conPrecios
      ? "Precios sincronizados con nuestra ficha de Booksy."
      : "Consulta precios y disponibilidad en nuestra ficha de reservas.";

    const filaServicio = (s, conCategoria) => {
      const w = urlWhatsapp(N.mensajeWhatsapp + " para: " + s.nombre);
      return '<li class="servicio"><div class="servicio__fila"><span class="servicio__nombre">' + esc(s.nombre) + "</span>" +
        (conPrecios ? '<span class="servicio__precio">' + textoPrecio(s) + "</span>" : "<span></span>") +
        '<span class="servicio__meta">' +
        (conCategoria ? '<span class="servicio__cat">' + esc(titulo(s.categoria)) + "</span>" : "") +
        (s.duracion ? "<span>" + minutos(s.duracion) + "</span>" : "") +
        (w ? '<a href="' + w + '"' + ext + ">Pedir cita por WhatsApp</a>" : "") +
        "</span></div>" +
        (s.descripcion ? "<details><summary>Más información</summary><p>" + esc(s.descripcion) + "</p></details>" : "") +
        "</li>";
    };

    const pestanas = $(".js-pestanas");
    pestanas.innerHTML = cats
      .map((c, i) => '<button class="pestana" role="tab" aria-selected="' + (i === 0) + '" data-i="' + i + '">' + esc(titulo(c.categoria)) + "</button>")
      .join("");
    let actual = 0;
    const pintarCategoria = (i) => {
      actual = i;
      $$(".pestana", pestanas).forEach((b) => b.setAttribute("aria-selected", b.dataset.i == i));
      const c = cats[i];
      $(".js-intro").textContent = intro(c.categoria);
      $(".js-servicios").innerHTML = c.items.map((s) => filaServicio({ ...s, categoria: c.categoria })).join("");
      $(".js-sin-resultados").hidden = true;
    };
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
      const r = todos.filter((s) => sinAcentos(s.nombre + " " + titulo(s.categoria) + " " + (s.descripcion || "")).includes(q));
      $(".js-intro").textContent = r.length ? r.length + " resultado" + (r.length > 1 ? "s" : "") : "";
      $(".js-servicios").innerHTML = r.map((s) => filaServicio(s, true)).join("");
      $(".js-sin-resultados").hidden = r.length > 0;
    });
    pintarCategoria(0);
  }

  /* Destacados (precio y duración salen de Booksy) */
  const htmlDestacados = (N.destacados || [])
    .map((d) => {
      const s = todos.find((x) => sinAcentos(x.nombre) === sinAcentos(d.servicio));
      if (!s) return "";
      const datos = [conPrecios ? textoPrecio(s).replace(/<\/?small>/g, "") : "", minutos(s.duracion)].filter(Boolean).join(" · ");
      return '<article class="destacado"><p class="etiqueta">' + esc(titulo(s.categoria)) + "</p><h3>" + esc(s.nombre) +
        "</h3><p>" + esc(d.texto) + '</p><span class="destacado__precio">' + datos + "</span></article>";
    })
    .join("");
  if (htmlDestacados) $(".js-destacados").innerHTML = htmlDestacados;
  else $$('[data-seccion="destacados"]').forEach((el) => (el.hidden = true));

  /* Equipo */
  $(".js-equipo").innerHTML = (N.equipo || [])
    .map((p) => '<div class="persona">' +
      (p.foto ? '<div class="persona__foto"><img src="' + esc(p.foto) + '" alt="' + esc(p.nombre) + '"></div>' : "") +
      "<h3>" + esc(p.nombre) + "</h3><p>" + esc(p.cargo) + "</p></div>")
    .join("");

  /* Galería: las fotos que no existen se quitan */
  $(".js-galeria").innerHTML = (N.galeria || [])
    .map((g) => '<figure><img src="' + esc(g.foto) + '" alt="' + esc(g.texto) + '" loading="lazy"></figure>')
    .join("");
  $$(".js-galeria img").forEach((img) => img.addEventListener("error", () => img.parentElement.remove()));
  const r = N.redes || {};
  if (r.instagram) $(".js-insta-texto").innerHTML = 'Más trabajos cada semana en <a href="' + esc(r.instagram) + '"' + ext + ">Instagram</a>.";

  /* Opiniones */
  let ops = "";
  if (val && val.resenas) {
    ops += '<div class="opinion opinion--resumen"><span class="estrellas">★★★★★</span><strong>' + esc(nota) +
      "</strong><span>" + esc(val.resenas) + " reseñas en Booksy</span>" +
      (N.booksy ? '<a href="' + esc(N.booksy) + '"' + ext + ">Leer todas →</a>" : "") + "</div>";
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
  const enl = [];
  if (N.booksy) enl.push('<a href="' + esc(N.booksy) + '"' + ext + ">" + ico.cal + "Reserva online en Booksy</a>");
  if (tel) enl.push('<a href="tel:' + esc(tel) + '">' + ico.tel + esc(N.telefono) + "</a>");
  if (N.whatsapp) enl.push('<a href="' + urlWhatsapp() + '"' + ext + ">" + ico.wa + "WhatsApp</a>");
  if (N.email) enl.push('<a href="mailto:' + esc(N.email) + '">' + ico.mail + esc(N.email) + "</a>");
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
  btn.addEventListener("click", () => btn.setAttribute("aria-expanded", menu.classList.toggle("abierto")));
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
    address: { "@type": "PostalAddress", streetAddress: N.direccion, postalCode: ((N.ciudad || "").match(/\d{5}/) || [""])[0], addressLocality: "Alcoi", addressRegion: "Alicante", addressCountry: "ES" },
    geo: N.mapa && { "@type": "GeoCoordinates", latitude: N.mapa.lat, longitude: N.mapa.lon },
    openingHoursSpecification: horario.flatMap(([, tramos], i) => tramos.map(([a, c]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: dias[i], opens: a, closes: c }))),
    sameAs: Object.values(r).filter(Boolean),
  };
  const s = document.createElement("script");
  s.type = "application/ld+json";
  s.textContent = JSON.stringify(ld);
  document.head.appendChild(s);
})();
