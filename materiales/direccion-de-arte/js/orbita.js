/* =========================================================
   AZAVI · Dirección de arte «Órbita» · movimiento
   GSAP 3.13.0 (ScrollTrigger, SplitText) + Lenis 1.3.11
   Firma: «Del plano a tu empaque» — el plano de la caja se
   dibuja con luz, un haz lo escanea y aparece la caja real;
   los productos entran en órbita y una estela lleva al botón.
   ========================================================= */
(function () {
  'use strict';

  var html = document.documentElement;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var safe = function (nombre, fn) { try { return fn(); } catch (e) { console.warn('[orbita] ' + nombre, e); } };

  /* Valores de movimiento de esta marca */
  var M = { ease: 'expo.out', easeIO: 'power4.inOut', pop: 'back.out(1.7)', dur: 1.1, stagger: 0.07, dist: 44, lerp: 0.085, flota: 4.6 };

  /* ---------- Interfaz que funciona aunque no cargue la animación ---------- */
  var toastTimer;
  function aviso(texto) {
    var t = $('#toast'); if (!t) return;
    t.textContent = texto; t.classList.add('visible');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('visible'); }, 2600);
  }
  var soles = function (n) { return 'S/ ' + n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };

  safe('menú', function () {
    var nav = $('[data-nav]');
    var marcar = function () { nav.classList.toggle('con-fondo', window.scrollY > 40); };
    marcar(); window.addEventListener('scroll', marcar, { passive: true });
  });

  /* WhatsApp flotante: visible después del botón principal, oculto donde ya hay un botón de WhatsApp */
  safe('whatsapp', function () {
    var wa = $('[data-wa-flota]'), cta = $('[data-cta]'); if (!wa || !cta) return;
    var tapado = 0, pasado = false;
    var pintar = function () { wa.classList.toggle('visible', pasado && tapado === 0); };
    var revisar = function () { pasado = cta.getBoundingClientRect().bottom < 0; pintar(); };
    revisar(); window.addEventListener('scroll', revisar, { passive: true });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { e.target._visto = e.isIntersecting; });
        tapado = $$('.cotizador, .pie').filter(function (el) { return el._visto; }).length; pintar();
      });
      $$('.cotizador, .pie').forEach(function (el) { io.observe(el); });
    }
  });

  /* Catálogo: chips, filtros, orden y búsqueda */
  var catalogo = safe('catálogo', function () {
    var rejilla = $('[data-rejilla]'); if (!rejilla) return null;
    var tarjetas = $$('.tarjeta', rejilla);
    var chips = $$('[data-chips] .chip');
    var rango = $('[data-precio]'), rangoTxt = $('[data-precio-txt]');
    var barras = $$('.histo span');
    var conteo = $('[data-conteo]'), vacio = $('[data-vacio]');
    var estado = { cat: 'todos', max: 3.5, q: '' };

    function aplicar(animar) {
      var provs = $$('[data-prov]:checked').map(function (i) { return i.value; });
      var mats = $$('[data-mat]:checked').map(function (i) { return i.value; });
      var pers = $('[data-pers]').checked;
      var visibles = [];
      tarjetas.forEach(function (t) {
        var d = t.dataset;
        var texto = t.textContent.toLowerCase();
        var ok = (estado.cat === 'todos' || d.cat === estado.cat) &&
          parseFloat(d.precio) <= estado.max + 0.001 &&
          provs.indexOf(d.prov) > -1 && mats.indexOf(d.mat) > -1 &&
          (!pers || d.pers === '1') &&
          (!estado.q || texto.indexOf(estado.q) > -1);
        t.hidden = !ok; if (ok) visibles.push(t);
      });
      conteo.textContent = visibles.length;
      vacio.hidden = visibles.length > 0;
      barras.forEach(function (b, i) { b.classList.toggle('fuera', 0.8 + i * 0.27 > estado.max); });
      if (animar && window.gsap && !RM) {
        gsap.fromTo(visibles, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.035, ease: 'power3.out', overwrite: true });
      }
    }
    function ordenar(modo) {
      var lista = tarjetas.slice().sort(function (a, b) {
        if (modo === 'asc') return a.dataset.precio - b.dataset.precio;
        if (modo === 'desc') return b.dataset.precio - a.dataset.precio;
        return a.dataset.ordenRel - b.dataset.ordenRel;
      });
      lista.forEach(function (t) { rejilla.appendChild(t); });
    }
    function elegirCat(cat, animar) {
      estado.cat = cat;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.cat === cat)); });
      aplicar(animar);
    }
    chips.forEach(function (c) { c.addEventListener('click', function () { elegirCat(c.dataset.cat, true); }); });
    rango.addEventListener('input', function () { estado.max = parseFloat(rango.value); rangoTxt.textContent = soles(estado.max); aplicar(false); });
    $$('[data-prov],[data-mat],[data-pers]').forEach(function (i) { i.addEventListener('change', function () { aplicar(true); }); });
    $('[data-orden]').addEventListener('change', function (e) { ordenar(e.target.value); aplicar(true); });
    $('[data-limpiar]').addEventListener('click', function () {
      $$('[data-prov],[data-mat]').forEach(function (i) { i.checked = true; });
      $('[data-pers]').checked = false; rango.value = 3.5; estado.max = 3.5; rangoTxt.textContent = soles(3.5);
      estado.q = ''; var b = $('[data-buscar]'); if (b) b.value = '';
      elegirCat('todos', true);
    });
    var buscar = $('[data-buscar]');
    if (buscar) {
      buscar.addEventListener('input', function () { estado.q = buscar.value.trim().toLowerCase(); aplicar(false); });
      buscar.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ir('#catalogo'); } });
    }
    $$('[data-ir-cat]').forEach(function (a) { a.addEventListener('click', function () { elegirCat(a.dataset.irCat, true); }); });

    /* Favoritos y agregar a la cotización */
    var contador = $('[data-contador]'), total = 0;
    $$('.fav').forEach(function (b) {
      b.addEventListener('click', function () { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); });
    });
    $$('[data-agregar]').forEach(function (b) {
      b.addEventListener('click', function () {
        var nombre = b.closest('.tarjeta').querySelector('.tarjeta__nombre').textContent;
        total += 1; contador.textContent = total;
        contador.classList.remove('salta'); void contador.offsetWidth; contador.classList.add('salta');
        var uso = b.querySelector('use'); b.classList.add('listo-ok'); uso.setAttribute('href', '#i-check');
        setTimeout(function () { b.classList.remove('listo-ok'); uso.setAttribute('href', '#i-mas'); }, 1400);
        aviso('Agregaste «' + nombre + '» a tu cotización');
      });
    });

    if (window.innerWidth < 1000) { var f = $('[data-filtros]'); if (f) f.removeAttribute('open'); }
    return { aplicar: aplicar };
  });

  /* Cotizador */
  safe('cotizador', function () {
    var form = $('[data-cotizador]'); if (!form) return;
    var PRECIO = 3.2;
    var totalEl = $('[data-cot-total]'), detalle = $('[data-cot-detalle]'), wa = $('[data-cot-wa]'), img = $('[data-cot-img]');
    var mostrado = 320;
    form.dataset.color = 'Personalizado';
    function actualizar(e) {
      var color = form.querySelector('input[name="color"]:checked').value;
      var cant = form.querySelector('input[name="cantidad"]:checked').value;
      form.dataset.color = color;
      if (cant === 'mas') {
        totalEl.textContent = 'A medida';
        detalle.textContent = 'Más de 1000 u. · el proveedor te cotiza';
      } else {
        var n = parseInt(cant, 10), meta = n * PRECIO;
        detalle.textContent = n + ' u. × ' + soles(PRECIO) + ' · precio de ejemplo';
        if (window.gsap && !RM) {
          var o = { v: mostrado };
          gsap.to(o, { v: meta, duration: 0.7, ease: 'power3.out', onUpdate: function () { totalEl.textContent = soles(o.v); } });
        } else { totalEl.textContent = soles(meta); }
        mostrado = meta;
      }
      var msg = 'Hola AZAVI, quiero cotizar: Caja de envío personalizada · Color: ' + color + ' · Cantidad: ' + (cant === 'mas' ? 'más de 1000' : cant) + ' u. (vengo del cotizador de la web)';
      wa.href = 'https://wa.me/51922276264?text=' + encodeURIComponent(msg);
      if (e && e.target.name === 'color' && window.gsap && !RM) gsap.fromTo(img, { scale: 0.9, rotate: -3 }, { scale: 1, rotate: 0, duration: 0.8, ease: M.pop });
    }
    form.addEventListener('change', function (e) {
      if (e.target.matches('[data-cot-archivo]')) {
        var f = e.target.files && e.target.files[0];
        $('[data-cot-archivo-txt]').textContent = f ? f.name : 'Sube una foto referencial';
        return;
      }
      actualizar(e);
    });
  });

  /* Desplazamiento a anclas (con Lenis si está activo) */
  var lenis = null;
  function ir(sel) {
    var t = $(sel); if (!t) return;
    if (lenis) lenis.scrollTo(t, { offset: -88 }); else t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  }

  /* ---------- Si no cargó GSAP: todo visible y quieto ---------- */
  if (!window.gsap || !window.ScrollTrigger) {
    html.classList.remove('js'); html.classList.add('no-js');
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);

  /* ---------- Lenis conectado a ScrollTrigger ---------- */
  if (!RM && window.Lenis) safe('lenis', function () {
    lenis = new Lenis({ lerp: M.lerp, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href'); if (id.length < 2 || !$(id)) return;
        e.preventDefault(); lenis.scrollTo($(id), { offset: -88 });
      });
    });
  });

  /* ---------- Utilidades de trazo ---------- */
  function preparar(el) {
    var L = el.getTotalLength() + 2;
    el.style.strokeDasharray = L + ' ' + L; el.style.strokeDashoffset = L;
    return L;
  }

  /* =========================================================
     Portada: animación firma
     ========================================================= */
  var portada = $('[data-portada]');
  var P = {
    f: $$('[data-f]', portada),
    lineas: $$('.titular .linea-in', portada),
    banda: $('.titular .banda', portada),
    bandaTxt: $('.titular .banda-txt', portada),
    nucleo: $('.escena__nucleo'), orbitas: $('.escena__orbitas'), suelo: $('.escena__suelo'),
    troquel: $('.escena__troquel'), cortes: $$('.escena__troquel .troquel__corte'), mascara: $('.escena__troquel .troquel__mascara'),
    extras: $$('.escena__troquel .troquel__logo, .escena__troquel .troquel__area'),
    haz: $('.escena__haz'), estrella: $('.escena__estrella'), sats: $$('.satelite'), chips: $$('.chip-flota'),
    cta: $('[data-cta]'), estela: $('.estela'), guia: $('.estela__guia'), mascaraE: $('.estela__mascara'),
    cometa: $('.estela__cometa'), halo: $('.estela__halo')
  };
  var largoEstela = 0;

  function trazarEstela() {
    var pr = portada.getBoundingClientRect();
    var nr = P.nucleo.getBoundingClientRect(), br = P.cta.getBoundingClientRect();
    P.estela.setAttribute('viewBox', '0 0 ' + pr.width + ' ' + pr.height);
    var d;
    if (window.innerWidth >= 1000) {
      var sx = nr.left - pr.left + nr.width * 0.1, sy = nr.top - pr.top + nr.height * 0.7;
      var ex = br.right - pr.left + 16, ey = br.top - pr.top + br.height / 2;
      var dx = sx - ex;
      d = 'M' + sx + ' ' + sy + 'C' + (sx - dx * 0.5) + ' ' + (sy + 30) + ',' + (ex + dx * 0.3) + ' ' + ey + ',' + ex + ' ' + ey;
    } else {
      var gx = pr.width + 14;
      var sx2 = nr.right - pr.left - nr.width * 0.12, sy2 = nr.bottom - pr.top - nr.height * 0.18;
      var ex2 = br.right - pr.left - 30, ey2 = br.top - pr.top - 3;
      d = 'M' + sx2 + ' ' + sy2 + 'C' + gx + ' ' + (sy2 + 40) + ',' + gx + ' ' + (ey2 - 70) + ',' + ex2 + ' ' + ey2;
    }
    [P.guia, P.mascaraE, P.cometa, P.halo].forEach(function (p) { p.setAttribute('d', d); });
    largoEstela = P.cometa.getTotalLength();
    return largoEstela;
  }

  function ajustarEstela() {
    if (tlFirma && tlFirma.isActive()) return;
    trazarEstela();
    if (RM || tlFirma) gsap.set(P.mascaraE, { strokeDasharray: 'none', strokeDashoffset: 0 });
  }

  function encender() { P.cta.classList.remove('encendido'); void P.cta.offsetWidth; P.cta.classList.add('encendido'); }

  /* Estado final, quieto (menos movimiento o al saltar) */
  function estadoFinal() {
    gsap.set([P.f, P.nucleo, P.orbitas, P.estrella, P.sats, P.chips], { opacity: 1, clearProps: 'transform,clipPath' });
    gsap.set(P.suelo, { opacity: 0.6 });
    gsap.set(P.lineas, { y: 0, yPercent: 0 });
    gsap.set(P.banda, { scaleX: 1 });
    gsap.set(P.bandaTxt, { color: '#0E0906' });
    gsap.set([P.troquel, P.haz, P.cometa, P.halo], { opacity: 0 });
    if (P.mascaraE.getAttribute('d')) gsap.set(P.mascaraE, { strokeDasharray: 'none', strokeDashoffset: 0 });
  }

  function firmaCompleta() {
    var L = trazarEstela(), seg = Math.min(140, L * 0.25);
    var largos = P.cortes.map(preparar);
    var Lm = preparar(P.mascara);
    preparar(P.mascaraE);
    gsap.set(P.f, { opacity: 0, y: 18 });
    gsap.set(P.lineas, { y: 0, yPercent: 108 });
    gsap.set(P.banda, { scaleX: 0 });
    gsap.set(P.bandaTxt, { color: '#FEE0B0' });
    gsap.set(P.nucleo, { opacity: 0, scale: 0.35 });
    gsap.set(P.orbitas, { opacity: 0, scale: 0.72, rotate: -10, transformOrigin: '50% 50%' });
    gsap.set(P.suelo, { opacity: 0 });
    gsap.set(P.troquel, { opacity: 1 });
    gsap.set(P.cortes, { fillOpacity: 0 });
    gsap.set(P.extras, { opacity: 0 });
    gsap.set(P.estrella, { opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' });
    gsap.set(P.haz, { opacity: 0, y: 0 });
    gsap.set(P.sats, { opacity: 0, scale: 0.4, rotate: function (i) { return [-14, 10, -8][i] || 0; } });
    gsap.set(P.chips, { opacity: 0, y: 16, scale: 0.94 });
    gsap.set([P.cometa, P.halo], { opacity: 0, strokeDasharray: seg + ' ' + (L + seg), strokeDashoffset: seg });
    html.classList.add('listo');

    var tl = gsap.timeline({ defaults: { ease: M.ease } });
    tl.to(P.nucleo, { opacity: 1, scale: 1, duration: 1.5 }, 0)
      .to(P.suelo, { opacity: 0.6, duration: 1.2, ease: 'power2.out' }, 0.1)
      .to(P.orbitas, { opacity: 1, scale: 1, rotate: 0, duration: 1.8 }, 0.15)
      .to(P.cortes, { strokeDashoffset: 0, duration: 1.05, ease: 'power2.inOut', stagger: 0.1 }, 0.25)
      .to(P.mascara, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut' }, 0.7)
      .to(P.cortes, { fillOpacity: 1, duration: 0.4 }, 1.0)
      .to(P.extras, { opacity: 1, duration: 0.35 }, 1.0)
      /* el haz escanea y aparece la caja real */
      .set(P.haz, { opacity: 1 }, 1.35)
      .set(P.estrella, { opacity: 1 }, 1.35)
      .to(P.haz, { y: function () { return P.estrella.offsetHeight; }, duration: 0.95, ease: 'power2.inOut' }, 1.35)
      .to(P.estrella, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.95, ease: 'power2.inOut' }, 1.35)
      .to(P.troquel, { opacity: 0, duration: 0.7, ease: 'power1.in' }, 1.5)
      .to(P.haz, { opacity: 0, duration: 0.25 }, 2.2)
      .set(P.estrella, { clearProps: 'clipPath' }, 2.35)
      /* entran los productos en órbita */
      .to(P.sats, { opacity: 1, scale: 1, rotate: 0, duration: 1.1, ease: M.pop, stagger: 0.12 }, 1.95)
      .to(P.chips, { opacity: 1, y: 0, scale: 1, duration: 0.9, stagger: 0.1 }, 2.25)
      /* el texto, en paralelo */
      .to(P.f[0], { opacity: 1, y: 0, duration: 0.8 }, 0.2)
      .to(P.lineas, { yPercent: 0, duration: 1.1, stagger: 0.09 }, 0.35)
      .to(P.banda, { scaleX: 1, duration: 0.75, ease: M.easeIO }, 1.0)
      .to(P.bandaTxt, { color: '#0E0906', duration: 0.3, ease: 'none' }, 1.3)
      .to(P.f.slice(1), { opacity: 1, y: 0, duration: 0.9, stagger: 0.1 }, 1.05)
      /* la estela lleva la mirada al botón */
      .to(P.mascaraE, { strokeDashoffset: 0, duration: 1.0, ease: 'power2.inOut' }, 2.55)
      .set(P.cometa, { opacity: 1 }, 2.55)
      .set(P.halo, { opacity: 0.55 }, 2.55)
      .to([P.cometa, P.halo], { strokeDashoffset: -L, duration: 1.0, ease: 'power2.inOut' }, 2.55)
      .set([P.cometa, P.halo], { opacity: 0 }, 3.56)
      .add(encender, 3.4)
      .add(function () { reposo(true); }, 3.0);
    return tl;
  }

  /* Versión sin desplazamientos para «Reducir movimiento» */
  function firmaSuave() {
    estadoFinal();
    var todo = [P.nucleo, P.orbitas, P.estrella].concat(P.sats, P.chips, P.f, $$('.titular .linea'));
    gsap.set(todo, { opacity: 0 });
    return gsap.timeline().to(todo, { opacity: 1, duration: 0.6, stagger: 0.05, ease: 'none' });
  }

  /* Reposo: flotan suave y siguen al mouse (solo con mouse) */
  var flotes = [];
  function reposo(activar) {
    if (RM) return;
    if (!flotes.length) {
      flotes.push(gsap.to(P.estrella, { y: -10, rotate: -1.2, duration: M.flota, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true }));
      P.sats.forEach(function (s, i) {
        flotes.push(gsap.to(s, { y: [-12, 10, -9][i], rotate: [3, -2.5, 2][i], duration: M.flota * [0.85, 1.1, 0.95][i], ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.4, paused: true }));
      });
      P.chips.forEach(function (c, i) {
        flotes.push(gsap.to(c, { y: [-6, 5, -5][i], duration: M.flota * [1.2, 0.9, 1.05][i], ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 0.3 + i * 0.5, paused: true }));
      });
      flotes.push(gsap.to(P.nucleo, { scale: 1.035, duration: M.flota * 0.8, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true }));
    }
    flotes.forEach(function (t) { activar ? t.play() : t.pause(); });
  }

  var tlFirma = null;
  function correrFirma() {
    if (tlFirma) tlFirma.kill();
    reposo(false);
    flotes.forEach(function (t) { t.pause(0); });
    tlFirma = RM ? firmaSuave() : firmaCompleta();
  }

  safe('firma', function () {
    if (RM) {
      $('[data-aviso-rm]').hidden = false;
      trazarEstela(); estadoFinal(); html.classList.add('listo');
    } else {
      /* fuentes listas o 1,2 s, lo que pase primero */
      var arrancado = false;
      var arrancar = function () { if (arrancado) return; arrancado = true; correrFirma(); };
      Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(function (r) { setTimeout(r, 1200); })]).then(arrancar);
      /* el intro se salta con un toque o una tecla */
      var saltar = function (e) {
        if (e && e.target && e.target.closest && e.target.closest('[data-repetir]')) return;
        if (tlFirma && tlFirma.isActive()) { tlFirma.progress(1); }
      };
      ['pointerdown', 'keydown', 'wheel'].forEach(function (ev) { window.addEventListener(ev, saltar, { passive: true }); });
    }
    $('[data-repetir]').addEventListener('click', function () {
      if (lenis) lenis.scrollTo(0, { immediate: true }); else window.scrollTo(0, 0);
      correrFirma();
    });
    var ancho = window.innerWidth;
    window.addEventListener('resize', function () {
      if (Math.abs(window.innerWidth - ancho) < 2) return; ancho = window.innerWidth;
      ajustarEstela();
    });
    window.addEventListener('load', ajustarEstela);
    if (document.fonts) document.fonts.ready.then(ajustarEstela);
    /* fuera de pantalla, la portada descansa */
    ScrollTrigger.create({
      trigger: portada, start: 'top top', end: 'bottom top',
      onLeave: function () { portada.classList.add('quieta'); reposo(false); },
      onEnterBack: function () { portada.classList.remove('quieta'); if (!tlFirma || !tlFirma.isActive()) reposo(true); }
    });
  });

  /* Paralaje con el mouse: cada capa se mueve según su profundidad */
  if (FINE && !RM) safe('paralaje', function () {
    var capas = $$('[data-capa]', portada).map(function (el) { return { el: el, d: parseFloat(el.dataset.capa), x: 0, y: 0 }; });
    var tx = 0, ty = 0, activo = true;
    portada.addEventListener('pointermove', function (e) {
      tx = (e.clientX / window.innerWidth) * 2 - 1; ty = (e.clientY / window.innerHeight) * 2 - 1;
    });
    portada.addEventListener('pointerleave', function () { tx = 0; ty = 0; });
    ScrollTrigger.create({ trigger: portada, start: 'top top', end: 'bottom top', onToggle: function (s) { activo = s.isActive; } });
    gsap.ticker.add(function () {
      if (!activo) return;
      capas.forEach(function (c) {
        c.x += (tx * c.d - c.x) * 0.06; c.y += (ty * c.d * 0.6 - c.y) * 0.06;
        c.el.style.translate = c.x.toFixed(2) + 'px ' + c.y.toFixed(2) + 'px';
      });
    });
  });

  /* =========================================================
     Secciones: un gesto protagonista por sección
     ========================================================= */
  if (!RM) {
    /* Titulares: líneas que suben desde una máscara */
    if (window.SplitText) safe('titulares', function () {
      $$('[data-dividir]').forEach(function (el) {
        SplitText.create(el, {
          type: 'lines', mask: 'lines', linesClass: 'linea-split', autoSplit: true,
          onSplit: function (self) {
            return gsap.from(self.lines, { yPercent: 115, duration: M.dur, stagger: 0.09, ease: M.ease, scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
          }
        });
      });
    });

    /* Categorías: las piezas se elevan en cascada */
    safe('categorías', function () {
      var cats = $$('.cat');
      gsap.set(cats, { opacity: 0, y: M.dist, scale: 0.96 });
      ScrollTrigger.batch(cats, { start: 'top 90%', once: true, onEnter: function (b) { gsap.to(b, { opacity: 1, y: 0, scale: 1, duration: M.dur, stagger: 0.07, ease: M.ease }); } });
    });

    /* Catálogo: tarjetas que entran por tandas */
    safe('tarjetas', function () {
      var cards = $$('.tarjeta');
      gsap.set(cards, { opacity: 0, y: M.dist });
      ScrollTrigger.batch(cards, { start: 'top 92%', once: true, onEnter: function (b) { gsap.to(b, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: M.ease }); } });
    });

    /* Beneficios: se encienden los íconos uno tras otro */
    safe('beneficios', function () {
      var items = $$('.beneficio');
      gsap.set(items, { opacity: 0, y: 30 });
      gsap.set($$('.beneficio__ico'), { scale: 0.4, opacity: 0 });
      ScrollTrigger.batch(items, {
        start: 'top 88%', once: true, onEnter: function (b) {
          gsap.to(b, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: M.ease });
          gsap.to(b.map(function (x) { return x.querySelector('.beneficio__ico'); }), { scale: 1, opacity: 1, duration: 0.8, stagger: 0.1, delay: 0.2, ease: M.pop });
        }
      });
      var bolsa = $('[data-flota]');
      if (bolsa) gsap.to(bolsa, { y: -14, rotate: 2, duration: M.flota, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    });

    /* Cotizador: el panel se arma por partes */
    safe('cotizador-entrada', function () {
      var panel = $('.cotizador');
      var partes = $$('.cotizador__cabeza, .cotizador__producto, .cot-grupo, .cot-subir, .cot-total, .cotizador .cta', panel);
      gsap.set(panel, { opacity: 0, y: 50, rotateX: 8, transformPerspective: 1000 });
      gsap.set(partes, { opacity: 0, y: 18 });
      ScrollTrigger.create({
        trigger: panel, start: 'top 82%', once: true, onEnter: function () {
          gsap.timeline()
            .to(panel, { opacity: 1, y: 0, rotateX: 0, duration: 1.1, ease: M.ease })
            .to(partes, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: M.ease }, 0.25);
        }
      });
    });

    /* Proveedores: los hilos de luz se trazan */
    safe('proveedores', function () {
      var hilos = $$('[data-trazo]');
      hilos.forEach(preparar);
      ScrollTrigger.create({
        trigger: '.proveedores__marco', start: 'top 75%', once: true,
        onEnter: function () { gsap.to(hilos, { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut', stagger: 0.2 }); }
      });
    });

    /* Pie: un brillo recorre el logo grande */
    safe('pie', function () {
      var stop = $('.pie__brillo');
      var brillo = gsap.fromTo(stop, { attr: { offset: 0.05 } }, { attr: { offset: 0.95 }, duration: 3.6, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true });
      ScrollTrigger.create({ trigger: '.pie', start: 'top bottom', end: 'bottom top', onToggle: function (s) { s.isActive ? brillo.play() : brillo.pause(); } });
    });
  }

  /* Cómo funciona: la línea de luz avanza con el scroll y enciende cada paso */
  safe('pasos', function () {
    var pista = $('[data-pista]'), svg = $('.pasos__linea', pista);
    var base = $('.pasos__base', pista), luz = $('.pasos__luz', pista);
    var pasos = $$('.paso', pista), nodos = $$('.paso__nodo', pista);
    var Lp = 0;
    function trazar() {
      var r = pista.getBoundingClientRect();
      svg.setAttribute('viewBox', '0 0 ' + r.width + ' ' + r.height);
      var c = nodos.map(function (n) { var b = n.getBoundingClientRect(); return [b.left - r.left + b.width / 2, b.top - r.top + b.height / 2]; });
      var a = c[0], z = c[c.length - 1];
      var d = 'M' + a[0] + ' ' + a[1] + 'L' + z[0] + ' ' + z[1];
      base.setAttribute('d', d); luz.setAttribute('d', d);
      Lp = luz.getTotalLength() + 2;
      luz.style.strokeDasharray = Lp + ' ' + Lp;
    }
    trazar();
    if (RM) { luz.style.strokeDashoffset = 0; pasos.forEach(function (p) { p.classList.add('activo'); }); return; }
    luz.style.strokeDashoffset = Lp;
    ScrollTrigger.create({
      trigger: pista, start: 'top 72%', end: 'bottom 62%', scrub: 0.6,
      onUpdate: function (s) {
        luz.style.strokeDashoffset = Lp * (1 - s.progress);
        pasos.forEach(function (p, i) { p.classList.toggle('activo', s.progress >= i / (pasos.length - 1) - 0.02); });
      },
      onRefresh: trazar
    });
  });

  /* =========================================================
     Hoja: demos de cada elemento
     ========================================================= */
  safe('demos', function () {
    var demos = {
      orbita: function (r) {
        var c = $('.cometa', r), sol = $('.pieza__sol', r);
        gsap.set(c, { strokeDasharray: '120 880' });
        return gsap.timeline()
          .fromTo(sol, { scale: 0.4, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 0.9, ease: M.pop })
          .fromTo(c, { strokeDashoffset: 0 }, { strokeDashoffset: -1000, duration: 2.6, ease: 'power1.inOut' }, 0.2);
      },
      banda: function (r) {
        var b = $('.banda', r), t = $('.banda-txt', r);
        return gsap.timeline()
          .fromTo(b, { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: M.easeIO })
          .fromTo(t, { color: '#FEE0B0' }, { color: '#0E0906', duration: 0.3, ease: 'none' }, 0.35);
      },
      troquel: function (r) {
        var corte = $('.troquel__corte', r), pl = $('.troquel__pliegue-demo', r);
        preparar(corte);
        return gsap.timeline()
          .to(corte, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' })
          .fromTo(pl, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1);
      },
      estela: function (r) {
        var g = $('.pieza__guia', r), c = $('.pieza__cometa', r), p = $('.pieza__punto', r), btn = $('.pieza__btn rect', r);
        var L = c.getTotalLength();
        var Lg = preparar(g);
        gsap.set(c, { strokeDasharray: '40 ' + (L + 40) });
        return gsap.timeline()
          .fromTo(p, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, ease: M.pop })
          .fromTo(g, { strokeDashoffset: Lg }, { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut' }, 0.2)
          .fromTo(c, { opacity: 1, strokeDashoffset: 40 }, { strokeDashoffset: -L, duration: 1, ease: 'power2.inOut' }, 0.2)
          .set(c, { opacity: 0 })
          .fromTo(btn, { fill: '#FFE6CC' }, { fill: '#F4812A', duration: 0.6 });
      },
      pico: function (r) {
        return gsap.timeline().fromTo($$('svg', r), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.12, ease: M.pop });
      }
    };
    var suave = function (r) { return gsap.timeline().fromTo($('.pieza__lienzo', r), { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'none' }); };
    $$('.pieza[data-demo]').forEach(function (r) {
      var crear = RM ? suave : demos[r.dataset.demo];
      if (!crear) return;
      var tl = crear(r);
      if (RM) { tl.progress(1); } else {
        tl.pause(0);
        ScrollTrigger.create({ trigger: r, start: 'top 85%', once: true, onEnter: function () { tl.play(0); } });
      }
      $('.btn-demo', r).addEventListener('click', function () { tl.restart(); });
    });
  });

  /* Recalcular todo cuando terminan de cargar fuentes e imágenes */
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
