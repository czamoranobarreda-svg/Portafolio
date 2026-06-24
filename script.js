/* =========================================================
   Camilo Zamorano - Portafolio · interacción
   ========================================================= */
(function () {
  "use strict";
  var M = window.MANIFEST || {};

  /* ---- metadata de proyectos (orden = orden en la web) ---- */
  var PROJECTS = [
    { slug: "maqueta-virtual", title: "Maqueta Virtual", cat: "Visualización 3D",
      desc: "Modelado y render de una vivienda: volumetría, materialidad y luz desde el modelo digital.", w: 7, coverFile: "cover.jpg" },
    { slug: "casa-santa-marcela", title: "Casa Santa Marcela", cat: "Arquitectura",
      desc: "Vivienda unifamiliar: del render a la obra construida.", w: 5, coverFile: "cover.jpg" },
    { slug: "cafeteria-madrid", title: "Cafetería · Madrid", cat: "Interiorismo",
      desc: "Diseño de un local gastronómico: barra, mesas y atmósfera comercial.", w: 5, coverFile: "cover.jpg" },
    { slug: "visualizacion-interior", title: "Visualización Interior", cat: "Visualización 3D",
      desc: "Estudios de atmósfera interior: living, dormitorio, cocina y espacio terracota.", w: 7, coverFile: "cover.jpg" },
    { slug: "fuente-de-soda", title: "Fuente de Soda", cat: "Interiorismo",
      desc: "Local gastronómico clásico reinterpretado en quince visualizaciones.", w: 6, coverFile: "cover.jpg" },
    { slug: "cocina-puerto-varas", title: "Cocina · Puerto Varas", cat: "Interiorismo",
      desc: "Proceso completo: concepto, maqueta, propuestas y render final.", w: 6, coverFile: "cover.jpg" },
    { slug: "casa-el-maiten", title: "Casa El Maitén", cat: "Arquitectura",
      desc: "Vivienda unifamiliar: render exterior, interiores y planimetría.", w: 5 },
    { slug: "mi-parque", title: "Fundación Mi Parque", cat: "Urbanismo",
      desc: "Recuperación participativa de áreas verdes. Memoria del proyecto.", w: 7, coverFile: "cover.jpg" },
    { slug: "miniaturas-ia", title: "Exploraciones IA", cat: "Experimental",
      desc: "Imágenes generadas con herramientas de inteligencia artificial.", w: 12 }
  ];

  var FILTERS = ["Todo", "Arquitectura", "Visualización 3D", "Interiorismo", "Urbanismo"];

  function imgPath(slug, file) { return "assets/img/" + slug + "/" + file; }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  /* =================== GRID DE PROYECTOS =================== */
  var grid = document.getElementById("projectGrid");
  var built = [];

  PROJECTS.forEach(function (p, i) {
    var files = M[p.slug] || [];
    if (!files.length) return;
    var coverIdx = (p.cover ? p.cover - 1 : 0);
    var cover = p.coverFile ? imgPath(p.slug, p.coverFile) : imgPath(p.slug, files[coverIdx] || files[0]);

    var card = document.createElement("article");
    card.className = "card" + (p.w === 7 ? " card--w7" : p.w === 5 ? " card--w5" : p.w === 12 ? " card--w12" : "");
    card.setAttribute("data-cat", p.cat);
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", "Abrir galería: " + p.title);
    card.innerHTML =
      '<div class="card__frame">' +
        '<span class="card__index">' + pad(i + 1) + '</span>' +
        '<span class="card__count">' + files.length + ' imágenes →</span>' +
        '<img loading="lazy" src="' + cover + '" alt="' + p.title + '" />' +
      '</div>' +
      '<div class="card__meta">' +
        '<h3 class="card__title">' + p.title + '</h3>' +
        '<span class="card__cat">' + p.cat + '</span>' +
      '</div>' +
      '<p class="card__desc">' + p.desc + '</p>';

    var items = files.map(function (f, k) {
      return { src: imgPath(p.slug, f), caption: p.title + " · " + pad(k + 1) + "/" + files.length };
    });
    card.addEventListener("click", function () { openLightbox(items, 0); });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(items, 0); }
    });
    grid.appendChild(card);
    built.push({ el: card, cat: p.cat });
  });

  /* =================== FILTROS =================== */
  var filterBar = document.getElementById("filters");
  FILTERS.forEach(function (f, i) {
    var b = document.createElement("button");
    b.textContent = f;
    if (i === 0) b.className = "active";
    b.addEventListener("click", function () {
      filterBar.querySelectorAll("button").forEach(function (x) { x.classList.remove("active"); });
      b.classList.add("active");
      built.forEach(function (item) {
        var show = (f === "Todo" || item.cat === f);
        item.el.style.display = show ? "" : "none";
      });
    });
    filterBar.appendChild(b);
  });

  /* =================== ÁLBUMES DE FOTOGRAFÍA =================== */
  var albumGrid = document.getElementById("albumGrid");
  var foto = M.fotografia || {};
  Object.keys(foto).forEach(function (key) {
    var alb = foto[key];
    var files = alb.images || [];
    if (!files.length) return;
    var cover = "assets/img/fotografia/" + key + "/" + files[0];
    var el = document.createElement("article");
    el.className = "album";
    el.setAttribute("tabindex", "0");
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", "Abrir álbum: " + alb.label);
    el.innerHTML =
      '<img loading="lazy" src="' + cover + '" alt="' + alb.label + '" />' +
      '<div class="album__overlay">' +
        '<span class="album__label">' + alb.label + '</span>' +
        '<span class="album__count">' + files.length + ' fotografías</span>' +
      '</div>';
    var items = files.map(function (f, k) {
      return { src: "assets/img/fotografia/" + key + "/" + f, caption: alb.label + " · " + pad(k + 1) + "/" + files.length };
    });
    el.addEventListener("click", function () { openLightbox(items, 0); });
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(items, 0); }
    });
    albumGrid.appendChild(el);
  });

  /* =================== LIGHTBOX =================== */
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbCap = document.getElementById("lbCaption");
  var lbIdx = document.getElementById("lbIndex");
  var lbTot = document.getElementById("lbTotal");
  var current = [], pos = 0;

  function render() {
    var it = current[pos];
    lbImg.src = it.src;
    lbImg.alt = it.caption;
    lbCap.textContent = it.caption;
    lbIdx.textContent = pos + 1;
    lbTot.textContent = current.length;
  }
  function openLightbox(items, start) {
    current = items; pos = start || 0;
    render();
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  function step(d) { pos = (pos + d + current.length) % current.length; render(); }

  document.getElementById("lbClose").addEventListener("click", closeLightbox);
  document.getElementById("lbPrev").addEventListener("click", function () { step(-1); });
  document.getElementById("lbNext").addEventListener("click", function () { step(1); });
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb__stage")) closeLightbox(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
  });
  // swipe en móvil
  var tx = 0;
  lb.addEventListener("touchstart", function (e) { tx = e.changedTouches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    var dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  /* =================== NAV MÓVIL + SCROLL =================== */
  var nav = document.getElementById("nav");
  var toggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");
  toggle.addEventListener("click", function () {
    var open = document.body.classList.toggle("menu-open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  });
  navLinks.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () {
      document.body.classList.remove("menu-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
  window.addEventListener("scroll", function () {
    nav.classList.toggle("scrolled", window.scrollY > 40);
  }, { passive: true });

  /* =================== SCROLL REVEAL =================== */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".card, .album").forEach(function (el) { io.observe(el); });

  /* =================== TFM (presentación ampliable) =================== */
  var tfmCard = document.getElementById("tfmCard");
  var tfmFiles = M.tfm || [];
  if (tfmCard && tfmFiles.length) {
    var tfmItems = tfmFiles.map(function (f, k) {
      return { src: "assets/img/tfm/" + f, caption: "TFM · " + pad(k + 1) + "/" + tfmFiles.length };
    });
    tfmCard.addEventListener("click", function () { openLightbox(tfmItems, 0); });
    tfmCard.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(tfmItems, 0); }
    });
  }

  /* =================== INIT =================== */
  document.getElementById("year").textContent = new Date().getFullYear();
  window.addEventListener("load", function () { document.body.classList.add("loaded"); });
  // fallback por si load tarda
  setTimeout(function () { document.body.classList.add("loaded"); }, 600);
})();
