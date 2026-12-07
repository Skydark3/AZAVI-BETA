/* AZAVI · Dirección de arte "Pliegue" · muestra
   Mismos cimientos, tokens y firma que usará el sitio. */
(() => {
  'use strict';

  // 1. Ayudantes, banderas y tokens de movimiento
  const d = document;
  const html = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const safe = (fn) => { try { return fn(); } catch (e) { console.warn('[azavi]', e); return null; } };

  // Cálido y con oficio: entradas firmes sin rebote en textos, pliegues de papel en lo que se abre
  const M = { ease: 'power3.out', easeIO: 'power3.inOut', pop: 'back.out(1.25)', dur: 0.95, stagger: 0.08, dist: 26, lerp: 0.1 };

  if (!hasGSAP) html.classList.remove('js');
  else {
    gsap.registerPlugin(ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(SplitText);
    ScrollTrigger.config({ ignoreMobileResize: true });
  }

  // 2. Lenis
  let lenis = null;
  if (hasGSAP && !RM && window.Lenis && M.lerp) {
    lenis = new Lenis({ lerp: M.lerp, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // 3. Lo que corre siempre: el camino de troquel que lleva de la caja al botón
  const trazarCamino = () => {
    const port = $('[data-portada]');
    const svg = port && $('.camino', port);
    const troq = port && $('.caja__troquel', port);
    const cta = port && $('[data-camino-hasta]', port);
    if (!svg || !troq || !cta) return null;
    const h = svg.getBoundingClientRect();
    const t = troq.getBoundingClientRect();
    const b = cta.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${h.width} ${h.height}`);
    const X = (x) => +(x - h.left).toFixed(1);
    const Y = (y) => +(y - h.top).toFixed(1);
    const cx = X(b.left + b.width / 2);
    let path;
    let end;
    let giro = 0;
    if (t.left > b.right) {
      // Escritorio: la caja está a la derecha. Sale del borde izquierdo del troquel
      // y llega de frente al botón; el pico apunta hacia él.
      const cy = b.top + b.height / 2;
      const sx = X(t.left + 1.25);
      const ex = X(b.right + 14);
      if (cy > t.top + 40 && cy < t.bottom - 40) {
        path = `M${sx},${Y(cy)} H${ex}`;
      } else {
        const syc = Y(Math.min(Math.max(cy, t.top + 40), t.bottom - 40));
        const mx = +((sx + ex) / 2).toFixed(1);
        path = `M${sx},${syc} C${mx},${syc} ${mx},${Y(cy)} ${ex},${Y(cy)}`;
      }
      end = [ex, Y(cy)];
      giro = -90;
    } else {
      // Celular: la caja está debajo. Sale del borde de arriba del troquel y sube al botón.
      const sx = X(Math.min(Math.max(b.left + b.width / 2, t.left + 48), t.right - 48));
      const sy = Y(t.top + 1.25);
      const ey = Y(b.bottom + 12);
      const my = +((sy + ey) / 2).toFixed(1);
      path = sx === cx ? `M${sx},${sy} V${ey}` : `M${sx},${sy} C${sx},${my} ${cx},${my} ${cx},${ey}`;
      end = [cx, ey];
    }
    $$('.camino__linea, .camino__mascara', svg).forEach((p) => p.setAttribute('d', path));
    $('.camino__pico-pos', svg).setAttribute('transform', `translate(${end[0]},${end[1]}) rotate(${giro})`);
    return $('.camino__mascara', svg);
  };
  safe(trazarCamino);
  let anchoCamino = window.innerWidth;
  let rCamino;
  window.addEventListener('resize', () => {
    if (window.innerWidth === anchoCamino) return;
    anchoCamino = window.innerWidth;
    clearTimeout(rCamino);
    rCamino = setTimeout(() => safe(() => {
      const m = trazarCamino();
      if (m && hasGSAP) gsap.set(m, { strokeDasharray: 'none', strokeDashoffset: 0 });
      const tm = $('.troq-mascara');
      if (tm && hasGSAP) gsap.set(tm, { strokeDasharray: 'none', strokeDashoffset: 0 });
    }), 200);
  });

  // Chips de la muestra: se puede elegir uno
  $$('.chip').forEach((c) => c.addEventListener('click', () => {
    $$('.chip').forEach((o) => o.setAttribute('aria-pressed', String(o === c)));
  }));

  const repetir = $('[data-ver-de-nuevo]');
  const aviso = $('[data-aviso-rm]');
  if (!hasGSAP) { if (repetir) repetir.hidden = true; $$('[data-ver-mover]').forEach((b) => { b.hidden = true; }); return; }

  // Menos movimiento: nada corre solo; "Ver de nuevo" y los demos solo funden
  if (RM) {
    if (aviso) aviso.hidden = false;
    if (repetir) repetir.addEventListener('click', () => {
      gsap.fromTo('[data-portada] [data-pieza]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, stagger: 0.12, ease: 'none' });
    });
    $$('[data-ver-mover]').forEach((b) => b.addEventListener('click', () => {
      const dib = $('.elemento__dibujo', b.closest('[data-elemento]'));
      gsap.fromTo(dib.children, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: 'none' });
    }));
    return;
  }

  // 5. Estados iniciales: GSAP toma el control de lo que escondió el CSS
  gsap.set('.linea-in', { yPercent: 130, y: 0 });
  html.classList.add('listo');

  // ---------- La firma: la caja se abre dentro de la portada ----------
  const dibujar = (el, dur, ease) => {
    const L = el.getTotalLength();
    return gsap.fromTo(el, { strokeDasharray: `${L} ${L + 40}`, strokeDashoffset: L }, { strokeDashoffset: 0, duration: dur, ease });
  };

  function firmaPortada() {
    const camino = trazarCamino();                 // medir antes de mover piezas
    const troq = $('.troq-mascara');
    const tl = gsap.timeline({ defaults: { ease: M.ease } });
    tl.fromTo('.nav', { autoAlpha: 0, y: -14 }, { autoAlpha: 1, y: 0, duration: M.dur }, 0)
      .fromTo('.linea-in', { yPercent: 130 }, { yPercent: 0, duration: M.dur * 1.2, stagger: M.stagger * 1.3 }, 0.05)
      .add(dibujar(troq, 1.25, 'power2.inOut'), 0.1)
      .fromTo('[data-portada] [data-hero-in]', { autoAlpha: 0, y: M.dist }, { autoAlpha: 1, y: 0, duration: M.dur, stagger: M.stagger }, 0.3)
      // la cinta se corta por el centro
      .fromTo('.caja__solapas', { autoAlpha: 1 }, { autoAlpha: 1, duration: 0.01 }, 0)
      .fromTo('.caja__corte', { scaleY: 0, autoAlpha: 1 }, { scaleY: 1, duration: 0.42, ease: 'power2.inOut' }, 0.5)
      .to('.caja__corte', { autoAlpha: 0, duration: 0.2, ease: 'none' }, 0.95)
      // se abren las solapas largas y luego las cortas, como una caja de envío
      .fromTo('.solapa--izq', { rotateY: 0, autoAlpha: 1 }, { rotateY: -150, duration: 0.95, ease: M.easeIO }, 0.88)
      .fromTo('.solapa--der', { rotateY: 0, autoAlpha: 1 }, { rotateY: 150, duration: 0.95, ease: M.easeIO }, 0.94)
      .to(['.solapa--izq', '.solapa--der'], { autoAlpha: 0, duration: 0.38, ease: 'power1.in' }, 1.36)
      .fromTo('.solapa--arriba', { rotateX: 0, autoAlpha: 1 }, { rotateX: 150, duration: 0.85, ease: M.easeIO }, 1.08)
      .fromTo('.solapa--abajo', { rotateX: 0, autoAlpha: 1 }, { rotateX: -150, duration: 0.85, ease: M.easeIO }, 1.14)
      .to(['.solapa--arriba', '.solapa--abajo'], { autoAlpha: 0, duration: 0.32, ease: 'power1.in' }, 1.5)
      .fromTo('[data-hero-img]', { scale: 1.1 }, { scale: 1, duration: 1.5 }, 0.88)
      .fromTo('.etiqueta', { autoAlpha: 0, scale: 0.86, rotate: -7 }, { autoAlpha: 1, scale: 1, rotate: -2, duration: 0.7, ease: M.pop }, 1.72);
    if (camino) {
      tl.add(dibujar(camino, 0.6, 'power2.out'), 1.62)
        .fromTo('.camino__pico', { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: M.pop, transformOrigin: '50% 60%' }, 2.12);
    }
    // se salta con un toque o una tecla
    const saltar = (e) => {
      if (e.target.closest && e.target.closest('[data-ver-de-nuevo]')) return;
      if (tl.isActive()) tl.progress(1);
    };
    d.addEventListener('pointerdown', saltar);
    d.addEventListener('keydown', saltar);
    return tl;
  }

  // ---------- Títulos por líneas ----------
  const splitReveals = () => safe(() => {
    if (!window.SplitText) return;
    $$('[data-split]').forEach((el) => {
      SplitText.create(el, {
        type: 'lines', mask: 'lines', linesClass: 'linea', autoSplit: true,
        onSplit: (self) => gsap.from(self.lines, {
          yPercent: 130, duration: M.dur, stagger: M.stagger, ease: M.ease,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        }),
      });
    });
  });

  // ---------- Revelados ----------
  const reveals = () => safe(() => {
    gsap.set('[data-reveal]', { y: M.dist, autoAlpha: 0 });
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 90%', once: true,
      onEnter: (lote) => gsap.to(lote, { y: 0, autoAlpha: 1, duration: M.dur, ease: M.ease, stagger: Math.min(M.stagger, 0.6 / lote.length), overwrite: true }),
    });
  });

  // ---------- Elementos de marca: un solo comportamiento cada uno ----------
  const demos = {
    troquel: (root) => gsap.timeline()
      .add(dibujar($('.dl-corte', root), 1.3, 'power2.inOut'))
      .fromTo($$('.dl-pliegue', root), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45, ease: 'none' }, '-=0.35'),
    pico: (root) => gsap.timeline()
      .fromTo($$('.pv', root), { scale: 0.4, autoAlpha: 0, y: 8 }, { scale: 1, autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.14, ease: M.pop, transformOrigin: '50% 100%' }),
    acordeon: (root) => gsap.timeline()
      .add(dibujar($('.zz', root), 1.1, 'power2.inOut'))
      .fromTo($$('.zz-punto', root), { scale: 0 }, { scale: 1, duration: 0.4, stagger: 0.18, ease: M.pop, transformOrigin: '50% 50%' }, 0.25),
    cinta: (root) => gsap.timeline()
      .fromTo($('.cinta-demo', root), { scaleX: 0, rotate: -9 }, { scaleX: 1, rotate: -3, duration: 0.85, ease: M.ease, transformOrigin: '0% 50%' }),
  };
  const montarDemos = () => safe(() => {
    $$('[data-elemento]').forEach((root) => {
      const key = root.dataset.elemento;
      if (!demos[key]) return;
      const tlDemo = demos[key](root).pause(0);   // estado inicial puesto por GSAP, sin destellos
      ScrollTrigger.create({ trigger: root, start: 'top 80%', once: true, onEnter: () => tlDemo.play() });
      const btn = $('[data-ver-mover]', root);
      if (btn) btn.addEventListener('click', () => tlDemo.restart());
    });
  });

  // 7. Arranque, cuando estén las fuentes (con tope de tiempo)
  let tl = null;
  if (repetir) repetir.addEventListener('click', () => { if (tl) tl.restart(); });
  Promise.race([d.fonts ? d.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1200))])
    .then(() => {
      tl = safe(firmaPortada);
      splitReveals();
      reveals();
      montarDemos();
      ScrollTrigger.refresh();
    });
})();
